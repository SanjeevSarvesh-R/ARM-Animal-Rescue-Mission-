import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { subscribeToReports } from '../services/firebase/reportService';
import { claimRescueCase, advanceRescueStatus } from '../services/rescue/rescueWorkflowService';
import { getCurrentDeviceLocation } from '../services/location/geoService';
import { calculateDistance, formatDistance } from '../utils/distance';
import StatusBadge from '../components/common/StatusBadge';
import SeverityBadge from '../components/common/SeverityBadge';
import SafetyBanner from '../components/common/SafetyBanner';
import { timeAgo } from '../utils/formatters';
import {
  HeartHandshake,
  MapPin,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Truck,
  CheckCircle2,
  Sliders,
  Radio,
  Eye,
  AlertTriangle,
  Loader2,
  Crosshair,
  Sparkles,
  Phone,
} from 'lucide-react';

export default function VolunteerDashboardPage() {
  const { currentUser, isVerified, updateProfile } = useAuth();
  const [reports, setReports] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);

  // Volunteer settings & Live GPS state
  const [isAvailable, setIsAvailable] = useState(currentUser?.availability ?? true);
  const [serviceRadius, setServiceRadius] = useState(currentUser?.serviceRadius ?? 15);
  const [showAllCases, setShowAllCases] = useState(false);
  const [volLocation, setVolLocation] = useState({
    latitude: currentUser?.location?.latitude || 12.9716,
    longitude: currentUser?.location?.longitude || 77.5946,
    address: currentUser?.location?.address || 'Bangalore Urban',
    accuracy: null,
    isLiveGps: false,
  });
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsStatusText, setGpsStatusText] = useState(null);

  const fetchLiveGps = async (silent = false) => {
    if (!silent) setGpsLoading(true);
    try {
      const loc = await getCurrentDeviceLocation();
      const updated = {
        latitude: loc.latitude,
        longitude: loc.longitude,
        accuracy: loc.accuracy,
        address: loc.address || `${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}`,
        isLiveGps: true,
      };
      setVolLocation(updated);
      setGpsStatusText(`Live GPS locked (±${loc.accuracy}m accuracy)`);
      // Persist to user profile in background
      updateProfile({
        location: {
          latitude: loc.latitude,
          longitude: loc.longitude,
          address: loc.address,
        },
      }).catch(() => {});
    } catch (err) {
      console.warn('[ARM] Could not acquire device GPS:', err.message);
      if (!silent) {
        setGpsStatusText('Could not acquire GPS. Using base profile area.');
      }
    } finally {
      if (!silent) setGpsLoading(false);
    }
  };

  useEffect(() => {
    // Automatically detect volunteer live location on mount
    fetchLiveGps(true);

    const unsub = subscribeToReports((data) => {
      setReports(data);
    });
    return () => unsub();
  }, []);

  const handleToggleAvailability = async () => {
    const next = !isAvailable;
    setIsAvailable(next);
    await updateProfile({ availability: next });
  };

  const handleUpdateRadius = async (val) => {
    setServiceRadius(val);
    await updateProfile({ serviceRadius: Number(val) });
  };

  // Active missions assigned to this volunteer
  const activeMissions = reports.filter(
    (r) =>
      r.assignedVolunteerId === currentUser?.id &&
      ['VOLUNTEER_ACCEPTED', 'EN_ROUTE'].includes(r.status)
  );

  // Completed missions by this volunteer
  const completedMissions = reports.filter(
    (r) =>
      r.assignedVolunteerId === currentUser?.id &&
      ['RESCUED', 'VET_OR_NGO_HANDOVER', 'RECOVERY', 'CLOSED'].includes(r.status)
  );

  // All open unassigned cases with calculated distances from Volunteer's location
  const allOpenCases = reports
    .filter((r) => {
      const status = (r.status || '').toUpperCase();
      const isUnassigned = !r.assignedVolunteerId || r.assignedVolunteerId === '';
      const isOpen = ['REPORTED', 'PENDING', 'OPEN', 'NEW'].includes(status);
      return isOpen && isUnassigned;
    })
    .map((r) => {
      const dist = calculateDistance(
        volLocation.latitude,
        volLocation.longitude,
        r.latitude,
        r.longitude
      );
      return { ...r, distanceKm: dist };
    })
    .sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0));

  // Filter nearby cases based on selected radius or show-all toggle
  const nearbyCases = allOpenCases.filter(
    (r) => showAllCases || (r.distanceKm !== null && r.distanceKm <= Number(serviceRadius))
  );

  const handleClaim = async (report) => {
    setActionLoading(true);
    setActionError(null);
    try {
      await claimRescueCase(report, currentUser);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAdvance = async (reportId, currentStatus, nextStatus) => {
    setActionLoading(true);
    setActionError(null);
    try {
      await advanceRescueStatus(reportId, currentStatus, nextStatus, currentUser);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Verification Notice if pending */}
      {!isVerified && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-amber-900">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <span className="font-bold text-sm">Volunteer Profile Under Review</span>
            <p>
              Your credentials are being reviewed by administrators. Once verified, you will be able to accept active emergency dispatches. You can switch to the Admin profile above to approve your account instantly.
            </p>
          </div>
        </div>
      )}

      {/* Header & Status Toggle */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-card flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Volunteer Dispatch Center
            </h1>
            {isVerified ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Responder
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                Pending Verification
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <div className="inline-flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-xl">
              <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <span>
                Your Location:{' '}
                <strong className="text-slate-800 font-semibold">{volLocation.address}</strong>
              </span>
            </div>

            {volLocation.isLiveGps ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 text-[11px]">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping mr-0.5" />
                Live GPS Active {volLocation.accuracy ? `(±${volLocation.accuracy}m)` : ''}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 text-slate-600 text-[11px]">
                Profile Base Area
              </span>
            )}

            <button
              type="button"
              onClick={() => fetchLiveGps(false)}
              disabled={gpsLoading}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold border border-brand-200 text-[11px] transition-colors disabled:opacity-50"
            >
              {gpsLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-600" />
              ) : (
                <Crosshair className="w-3.5 h-3.5 text-brand-600" />
              )}
              <span>{gpsLoading ? 'Locating...' : 'Update Live GPS'}</span>
            </button>
          </div>

          {gpsStatusText && (
            <p className="text-[11px] text-emerald-600 font-medium">
              ✓ {gpsStatusText}
            </p>
          )}
        </div>

        {/* Availability & Radius Controls */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
          {/* Online Toggle */}
          <button
            onClick={handleToggleAvailability}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all ${
              isAvailable
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-slate-300 text-slate-700 hover:bg-slate-400'
            }`}
          >
            <Radio className="w-4 h-4 animate-pulse" />
            <span>{isAvailable ? 'Status: AVAILABLE' : 'Status: OFFLINE'}</span>
          </button>

          {/* Radius Selector */}
          <div className="flex items-center gap-2 text-xs">
            <Sliders className="w-4 h-4 text-slate-500" />
            <span className="font-semibold text-slate-700">Radius:</span>
            <select
              value={serviceRadius}
              onChange={(e) => handleUpdateRadius(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-2 py-1 font-semibold text-slate-800 focus:ring-2 focus:ring-brand-500"
            >
              <option value="5">5 km</option>
              <option value="10">10 km</option>
              <option value="15">15 km</option>
              <option value="25">25 km</option>
              <option value="50">50 km</option>
            </select>
          </div>
        </div>
      </div>

      {actionError && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Active Rescue Missions in Progress */}
      {activeMissions.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-purple-700 flex items-center gap-2">
            <Truck className="w-4 h-4" />
            <span>Active Rescue Missions In Progress ({activeMissions.length})</span>
          </h2>

          <div className="grid grid-cols-1 gap-4">
            {activeMissions.map((mission) => (
              <div
                key={mission.id}
                className="bg-purple-50/50 border-2 border-purple-200 rounded-3xl p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={mission.imageURL}
                      alt={mission.animalType}
                      className="w-16 h-16 rounded-xl object-cover border border-purple-200"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-900 text-base">
                          {mission.animalType} ({mission.condition})
                        </span>
                        <SeverityBadge severity={mission.severity} />
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        📍 {mission.address}
                      </p>
                    </div>
                  </div>

                  <StatusBadge status={mission.status} />
                </div>

                {/* Mission Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-purple-200/60">
                  <Link
                    to={`/cases/${mission.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Case Details & Map</span>
                  </Link>

                  <div className="flex items-center gap-2 flex-wrap">
                    {mission.reporterPhone && (
                      <a
                        href={`tel:${mission.reporterPhone}`}
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Reporter: {mission.reporterPhone}</span>
                      </a>
                    )}

                    {mission.status === 'VOLUNTEER_ACCEPTED' && (
                      <button
                        onClick={() => handleAdvance(mission.id, mission.status, 'EN_ROUTE')}
                        disabled={actionLoading}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-sm"
                      >
                        <Truck className="w-4 h-4" />
                        <span>I Am En Route</span>
                      </button>
                    )}

                    {mission.status === 'EN_ROUTE' && (
                      <button
                        onClick={() => handleAdvance(mission.id, mission.status, 'RESCUED')}
                        disabled={actionLoading}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Animal Rescued & Secured</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Nearby Rescue Calls Queue */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-brand-600" />
              <span>
                {showAllCases
                  ? `All Available City Cases (${allOpenCases.length})`
                  : `Nearby Emergency Cases (Within ${serviceRadius} km)`}
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Distances calculated live from your location: <strong className="text-slate-700">{volLocation.address}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2">
            {allOpenCases.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAllCases(!showAllCases)}
                className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors ${
                  showAllCases
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {showAllCases ? 'Show Within Radius Only' : `Show All City Cases (${allOpenCases.length})`}
              </button>
            )}

            <span className="text-xs font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full">
              {nearbyCases.length} Available
            </span>
          </div>
        </div>

        {nearbyCases.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nearbyCases.map((report) => (
              <div
                key={report.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-card flex flex-col justify-between space-y-4"
              >
                <div className="flex gap-3.5">
                  <img
                    src={report.imageURL}
                    alt={report.animalType}
                    className="w-24 h-24 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">
                        {report.animalType} ({report.condition})
                      </span>
                      <span className="text-xs font-extrabold text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                        {formatDistance(report.distanceKm)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <SeverityBadge severity={report.severity} />
                      <StatusBadge status={report.status} />
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                      {report.description || report.address}
                    </p>

                    {report.reporterPhone && (
                      <div className="pt-1 flex items-center gap-1.5 text-[11px] text-slate-600 font-medium">
                        <Phone className="w-3 h-3 text-emerald-600" />
                        <span>Reporter: </span>
                        <a href={`tel:${report.reporterPhone}`} className="text-emerald-700 font-bold hover:underline">
                          {report.reporterPhone}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400">
                    Reported {timeAgo(report.createdAt)}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/cases/${report.id}`}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                    >
                      Inspect
                    </Link>

                    <button
                      onClick={() => handleClaim(report)}
                      disabled={actionLoading || !isVerified || !isAvailable}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm disabled:opacity-50"
                    >
                      <HeartHandshake className="w-3.5 h-3.5" />
                      <span>Accept Case</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : allOpenCases.length > 0 ? (
          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-6 text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto" />
            <h3 className="font-bold text-slate-900 text-sm">
              No Cases Within Your {serviceRadius} km Radius
            </h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              There are <strong className="text-amber-800">{allOpenCases.length} open rescue report(s)</strong> available in the broader city area.
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAllCases(true)}
                className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-sm"
              >
                View All {allOpenCases.length} City Cases
              </button>
              <button
                type="button"
                onClick={() => handleUpdateRadius(50)}
                className="px-4 py-2 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold rounded-xl"
              >
                Expand Radius to 50 km
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h3 className="font-bold text-slate-800">All Cases Covered!</h3>
            <p className="text-xs text-slate-500">
              No unclaimed emergency rescue cases currently reported in the city.
            </p>
          </div>
        )}
      </div>

      {/* Rescue History Stats */}
      <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-slate-800 text-sm">Rescue Mission Record</h3>
          <p className="text-xs text-slate-500">
            Total successful interventions completed by your profile.
          </p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-center">
            <div className="text-2xl font-extrabold text-brand-700">
              {completedMissions.length + (currentUser?.completedRescuesCount || 0)}
            </div>
            <div className="text-[11px] uppercase font-bold text-slate-400">Rescued Animals</div>
          </div>
        </div>
      </div>
    </div>
  );
}
