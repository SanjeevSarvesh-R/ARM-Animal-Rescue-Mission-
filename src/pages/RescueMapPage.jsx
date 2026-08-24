import React, { useState, useEffect } from 'react';
import { subscribeToReports } from '../services/firebase/reportService';
import { getCurrentDeviceLocation } from '../services/location/geoService';
import LeafletRescueMap from '../components/maps/LeafletRescueMap';
import SafetyBanner from '../components/common/SafetyBanner';
import StatusBadge from '../components/common/StatusBadge';
import SeverityBadge from '../components/common/SeverityBadge';
import { Link } from 'react-router-dom';
import { timeAgo } from '../utils/formatters';
import { Map, List, Eye, MapPin, AlertCircle } from 'lucide-react';

export default function RescueMapPage() {
  const [reports, setReports] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [viewMode, setViewMode] = useState('map'); // 'map' or 'list'

  useEffect(() => {
    const unsubscribe = subscribeToReports((data) => {
      setReports(data);
    });

    // Attempt user geolocation passively
    getCurrentDeviceLocation()
      .then((loc) => setUserLocation(loc))
      .catch(() => {
        // user denied or unavailable, handled gracefully
      });

    return () => unsubscribe();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      {/* Safety Notice */}
      <SafetyBanner compact={true} />

      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Map className="w-6 h-6 text-brand-600" />
            <span>Interactive Rescue Map</span>
          </h1>
          <p className="text-xs text-slate-500">
            Real-time geospatial overview of reported animal distress cases across the community.
          </p>
        </div>

        {/* View Switcher on Mobile/Tablet */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 self-stretch sm:self-auto">
          <button
            onClick={() => setViewMode('map')}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'map'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Map View</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'list'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>List View ({reports.length})</span>
          </button>
        </div>
      </div>

      {/* Main View Area */}
      {viewMode === 'map' ? (
        <div className="h-[650px] w-full">
          <LeafletRescueMap
            reports={reports}
            userLocation={userLocation}
            initialCenter={[12.9716, 77.5946]}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((report) => (
            <div
              key={report.id}
              className="bg-white rounded-2xl p-4 border border-slate-200 shadow-card space-y-3 flex flex-col justify-between"
            >
              <div className="flex gap-3.5">
                {report.imageURL ? (
                  <img
                    src={report.imageURL}
                    alt={report.animalType}
                    className="w-24 h-24 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-xl bg-slate-100 flex items-center justify-center text-xs text-slate-400 shrink-0">
                    No photo
                  </div>
                )}

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">
                      {report.animalType} ({report.condition})
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <SeverityBadge severity={report.severity} />
                    <StatusBadge status={report.status} />
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                    {report.description || report.address}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">{timeAgo(report.createdAt)}</span>
                <Link
                  to={`/cases/${report.id}`}
                  className="inline-flex items-center gap-1 font-bold text-brand-600 hover:text-brand-700"
                >
                  <span>View Details</span>
                  <Eye className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
