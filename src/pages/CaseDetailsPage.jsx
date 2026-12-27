import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRescueReport, updateReportStatus, deleteRescueReport } from '../services/firebase/reportService';
import { claimRescueCase, advanceRescueStatus } from '../services/rescue/rescueWorkflowService';
import StatusBadge from '../components/common/StatusBadge';
import SeverityBadge from '../components/common/SeverityBadge';
import RescueTimeline from '../components/rescue/RescueTimeline';
import SafetyBanner from '../components/common/SafetyBanner';
import { formatDateTime, timeAgo } from '../utils/formatters';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { ROLES, NGO_SERVICES } from '../constants';
import {
  ArrowLeft,
  MapPin,
  Clock,
  User,
  ShieldAlert,
  HeartHandshake,
  CheckCircle2,
  Truck,
  Activity,
  PlusCircle,
  FileCheck,
  AlertOctagon,
  Share2,
  Trash2,
  Loader2,
  Phone,
  Mail,
} from 'lucide-react';

const caseMarkerIcon = L.divIcon({
  className: 'custom-case-marker',
  html: `
    <div style="background-color: #e11d48; width: 32px; height: 32px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.35); border: 2px solid white;">
      <div style="transform: rotate(45deg); width: 8px; height: 8px; background-color: white; border-radius: 50%;"></div>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

export default function CaseDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, role, isVerified, isAdmin, isVolunteer, isVetOrNgo } = useAuth();
  
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [actionError, setActionError] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedNextStatus, setSelectedNextStatus] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadReport();
  }, [id]);

  const loadReport = async () => {
    setLoading(true);
    try {
      const data = await getRescueReport(id);
      setReport(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVolunteerClaim = async () => {
    setActionLoading(true);
    setActionError(null);
    try {
      const updated = await claimRescueCase(report, currentUser);
      setReport(updated);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAdvanceStatus = async (targetStatus) => {
    setActionLoading(true);
    setActionError(null);
    try {
      const updated = await advanceRescueStatus(
        report.id,
        report.status,
        targetStatus,
        currentUser,
        statusNote
      );
      setReport(updated);
      setShowStatusModal(false);
      setStatusNote('');
    } catch (err) {
      setActionError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500 font-medium">Loading rescue case data...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-slate-400 mx-auto" />
        <h2 className="text-xl font-bold text-slate-800">Case Not Found</h2>
        <p className="text-xs text-slate-500">The requested rescue case report could not be found.</p>
        <Link to="/map" className="inline-block px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-semibold">
          Return to Rescue Map
        </Link>
      </div>
    );
  }

  const isAssignedToCurrentVolunteer =
    isVolunteer && report.assignedVolunteerId === currentUser?.id;

  const isAuthorOrAdmin =
    (currentUser && (currentUser.id === report.reporterId || currentUser.name === report.reporterName)) ||
    isAdmin;

  const handleDeleteReport = async () => {
    setIsDeleting(true);
    try {
      await deleteRescueReport(report.id);
      navigate('/my-reports');
    } catch (err) {
      setActionError(err.message || 'Failed to delete report');
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Safety Notice */}
      <SafetyBanner compact={true} />

      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-3">
          <div className="text-xs text-slate-400 font-mono">
            Case ID: #{report.id}
          </div>
          {isAuthorOrAdmin && (
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors shadow-sm"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Report</span>
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl flex items-center gap-2">
          <AlertOctagon className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Main Grid: Details + Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Media & Primary Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-card">
            {/* Animal Photo */}
            <div className="relative h-72 sm:h-96 bg-slate-900">
              <img
                src={report.imageURL}
                alt={report.animalType}
                className="w-full h-full object-contain"
              />
              <div className="absolute top-4 right-4 flex items-center gap-2">
                <SeverityBadge severity={report.severity} />
              </div>
              <div className="absolute bottom-4 left-4">
                <StatusBadge status={report.status} />
              </div>
            </div>

            {/* Case Details Body */}
            <div className="p-6 space-y-5">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h1 className="text-2xl font-extrabold text-slate-900">
                    {report.animalType} ({report.condition})
                  </h1>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    Reported {timeAgo(report.createdAt)}
                  </span>
                  <span>•</span>
                  <span>{formatDateTime(report.createdAt)}</span>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Incident Description & Symptoms
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  {report.description || 'No additional description provided.'}
                </p>
              </div>

              {/* Triage Data & Assigned Team */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider block">
                      Citizen Reporter
                    </span>
                    <span className="text-[10px] bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full font-bold">
                      Report Author
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                      <User className="w-4 h-4 text-brand-600" />
                      <span>{report.reporterName || 'Citizen Reporter'}</span>
                    </div>

                    {report.reporterPhone ? (
                      <div className="flex items-center gap-2 pt-1.5">
                        <a
                          href={`tel:${report.reporterPhone}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>Call {report.reporterPhone}</span>
                        </a>
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic block pt-1">
                        No direct phone provided
                      </span>
                    )}

                    {report.reporterEmail && (
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 pt-1">
                        <Mail className="w-3 h-3 text-slate-400" />
                        <a href={`mailto:${report.reporterEmail}`} className="hover:underline">
                          {report.reporterEmail}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider block">
                      Assigned Rescuer
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${report.assignedVolunteerId ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-600'}`}>
                      {report.assignedVolunteerId ? 'Dispatched' : 'Pending'}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                      <HeartHandshake className="w-4 h-4 text-brand-600" />
                      <span>{report.assignedVolunteerName || (report.assignedVolunteerId ? 'Assigned Volunteer' : 'Awaiting Dispatch')}</span>
                    </div>
                    <span className="text-xs text-slate-500 block">
                      {report.assignedVolunteerId ? 'Active responder on mission' : 'Volunteers in area notified'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Role Action Controls */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Action Dispatch Controls
                </h3>

                {/* Volunteer Claim Button */}
                {isVolunteer && !report.assignedVolunteerId && report.status === 'REPORTED' && (
                  <button
                    onClick={handleVolunteerClaim}
                    disabled={actionLoading || !isVerified}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-md transition-all active:scale-95 disabled:opacity-50"
                  >
                    <HeartHandshake className="w-5 h-5" />
                    <span>{isVerified ? 'Accept Rescue Mission' : 'Account Pending Admin Verification'}</span>
                  </button>
                )}

                {/* Active Volunteer Transitions */}
                {isAssignedToCurrentVolunteer && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {report.status === 'VOLUNTEER_ACCEPTED' && (
                      <button
                        onClick={() => handleAdvanceStatus('EN_ROUTE')}
                        disabled={actionLoading}
                        className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs"
                      >
                        <Truck className="w-4 h-4" />
                        <span>Mark En Route</span>
                      </button>
                    )}
                    {(report.status === 'VOLUNTEER_ACCEPTED' || report.status === 'EN_ROUTE') && (
                      <button
                        onClick={() => handleAdvanceStatus('RESCUED')}
                        disabled={actionLoading}
                        className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Mark Animal Rescued & Secured</span>
                      </button>
                    )}
                    {report.status === 'RESCUED' && (
                      <button
                        onClick={() => handleAdvanceStatus('VET_OR_NGO_HANDOVER')}
                        disabled={actionLoading}
                        className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs"
                      >
                        <HeartHandshake className="w-4 h-4" />
                        <span>Handover to Vet / Clinic</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Vet / NGO Transitions */}
                {isVetOrNgo && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {report.status === 'VET_OR_NGO_HANDOVER' && (
                      <button
                        onClick={() => handleAdvanceStatus('RECOVERY')}
                        disabled={actionLoading}
                        className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs"
                      >
                        <Activity className="w-4 h-4" />
                        <span>Admit Patient into Medical Recovery</span>
                      </button>
                    )}
                    {report.status === 'RECOVERY' && (
                      <button
                        onClick={() => handleAdvanceStatus('ADOPTION')}
                        disabled={actionLoading}
                        className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs"
                      >
                        <PlusCircle className="w-4 h-4" />
                        <span>Publish to Adoption Directory</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Admin Force Control Button */}
                {isAdmin && (
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedNextStatus}
                      onChange={(e) => setSelectedNextStatus(e.target.value)}
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                    >
                      <option value="">Admin Override Status...</option>
                      <option value="ASSIGNED">ASSIGNED</option>
                      <option value="VOLUNTEER_ACCEPTED">VOLUNTEER_ACCEPTED</option>
                      <option value="EN_ROUTE">EN_ROUTE</option>
                      <option value="RESCUED">RESCUED</option>
                      <option value="VET_OR_NGO_HANDOVER">VET_OR_NGO_HANDOVER</option>
                      <option value="RECOVERY">RECOVERY</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                    <button
                      onClick={() => selectedNextStatus && handleAdvanceStatus(selectedNextStatus)}
                      disabled={!selectedNextStatus || actionLoading}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold disabled:opacity-50"
                    >
                      Update
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Location Map & Rescue Timeline */}
        <div className="lg:col-span-5 space-y-6">
          {/* Incident Location Pin */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <MapPin className="w-4 h-4 text-rose-600" />
                <span>Incident Spot</span>
              </h3>
              <span className="text-[11px] text-slate-400 font-mono">
                {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}
              </span>
            </div>

            <div className="h-56 rounded-2xl overflow-hidden border border-slate-200">
              <MapContainer
                center={[report.latitude, report.longitude]}
                zoom={14}
                scrollWheelZoom={false}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker
                  position={[report.latitude, report.longitude]}
                  icon={caseMarkerIcon}
                >
                  <Popup>
                    <div className="p-1 text-xs font-bold">{report.animalType}</div>
                  </Popup>
                </Marker>
              </MapContainer>
            </div>

            <p className="text-xs text-slate-600 font-medium">
              📍 {report.address}
            </p>
          </div>

          {/* Rescue Timeline */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-card space-y-4">
            <h3 className="font-bold text-slate-800 text-sm">
              Live Rescue Status Progression
            </h3>

            <RescueTimeline
              currentStatus={report.status}
              timeline={report.timeline}
            />
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-slate-900">Delete Rescue Report?</h3>
              <p className="text-xs text-slate-600">
                Are you sure you want to permanently delete this report for the{' '}
                <strong className="text-slate-900">{report.animalType} ({report.condition})</strong>? This action cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteReport}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-sm disabled:opacity-50"
              >
                {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                <span>{isDeleting ? 'Deleting...' : 'Yes, Delete Report'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
