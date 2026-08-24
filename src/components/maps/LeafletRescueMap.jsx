import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  Filter,
  Eye,
  MapPin,
  Flame,
  Shield,
  Layers,
  Crosshair,
} from 'lucide-react';
import SeverityBadge from '../common/SeverityBadge';
import StatusBadge from '../common/StatusBadge';
import { timeAgo } from '../../utils/formatters';
import { ANIMAL_TYPES } from '../../constants';

// Helper to create dynamic colored markers
function createCustomPin(color, isCritical = false) {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        background-color: ${color}; 
        width: 32px; 
        height: 32px; 
        border-radius: 50% 50% 50% 0; 
        transform: rotate(-45deg); 
        display: flex; 
        align-items: center; 
        justify-content: center; 
        box-shadow: 0 4px 10px rgba(0,0,0,0.35); 
        border: 2px solid #ffffff;
        ${isCritical ? 'animation: pulse 1.5s infinite;' : ''}
      ">
        <div style="transform: rotate(45deg); width: 8px; height: 8px; background-color: #ffffff; border-radius: 50%;"></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
}

const PIN_ICONS = {
  CRITICAL: createCustomPin('#ef4444', true),
  HIGH: createCustomPin('#f97316'),
  MEDIUM: createCustomPin('#f59e0b'),
  LOW: createCustomPin('#3b82f6'),
  RESCUED: createCustomPin('#10b981'),
};

const userLocationIcon = L.divIcon({
  className: 'user-location-pin',
  html: `
    <div style="width: 20px; height: 20px; background-color: #3b82f6; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 0 6px rgba(59, 130, 246, 0.35);"></div>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

function MapRecenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.flyTo(center, zoom || 13, { duration: 1 });
    }
  }, [center, zoom, map]);
  return null;
}

export default function LeafletRescueMap({
  reports = [],
  userLocation = null,
  initialCenter = [12.9716, 77.5946],
  selectedReportId = null,
}) {
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [mapCenter, setMapCenter] = useState(initialCenter);
  const [mapZoom, setMapZoom] = useState(13);

  // Filter reports
  const filteredReports = reports.filter((report) => {
    if (!report.latitude || !report.longitude) return false;
    if (selectedType !== 'ALL' && report.animalType !== selectedType) return false;
    if (selectedSeverity !== 'ALL' && report.severity !== selectedSeverity) return false;
    if (selectedStatus === 'ACTIVE' && ['CLOSED', 'RESCUED', 'ADOPTION'].includes(report.status)) return false;
    if (selectedStatus === 'RESCUED' && !['RESCUED', 'VET_OR_NGO_HANDOVER', 'RECOVERY', 'CLOSED'].includes(report.status)) return false;
    return true;
  });

  const handleCenterOnUser = () => {
    if (userLocation && userLocation.latitude && userLocation.longitude) {
      setMapCenter([userLocation.latitude, userLocation.longitude]);
      setMapZoom(14);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-card">
      {/* Map Filter Toolbar */}
      <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 font-bold text-slate-700">
            <Filter className="w-3.5 h-3.5 text-brand-600" />
            <span>Filters:</span>
          </div>

          {/* Animal Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium focus:ring-2 focus:ring-brand-500"
          >
            <option value="ALL">All Species</option>
            {ANIMAL_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          {/* Severity Filter */}
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium focus:ring-2 focus:ring-brand-500"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">🔴 Critical</option>
            <option value="HIGH">🟠 High</option>
            <option value="MEDIUM">🟡 Medium</option>
            <option value="LOW">🔵 Low</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium focus:ring-2 focus:ring-brand-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Rescues Only</option>
            <option value="RESCUED">Rescued & Recovering</option>
          </select>
        </div>

        {/* Action button & Legend */}
        <div className="flex items-center gap-2">
          {userLocation && (
            <button
              onClick={handleCenterOnUser}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200 rounded-lg font-semibold transition-colors"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>Center on Me</span>
            </button>
          )}

          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 bg-white rounded-lg border border-slate-200 text-[11px] text-slate-500">
            <span className="font-semibold text-slate-700">{filteredReports.length}</span> cases visible
          </div>
        </div>
      </div>

      {/* Map View */}
      <div className="relative flex-1 min-h-[480px] w-full z-0">
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapRecenter center={mapCenter} zoom={mapZoom} />

          {/* User Location Marker */}
          {userLocation && userLocation.latitude && userLocation.longitude && (
            <>
              <Marker
                position={[userLocation.latitude, userLocation.longitude]}
                icon={userLocationIcon}
              >
                <Popup>
                  <div className="p-1 text-xs font-semibold text-slate-800">
                    📍 Your Current Location
                  </div>
                </Popup>
              </Marker>
              <Circle
                center={[userLocation.latitude, userLocation.longitude]}
                radius={userLocation.accuracy || 100}
                pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.1 }}
              />
            </>
          )}

          {/* Case Markers */}
          {filteredReports.map((report) => {
            const isRescued = ['RESCUED', 'VET_OR_NGO_HANDOVER', 'RECOVERY', 'CLOSED'].includes(report.status);
            const icon = isRescued ? PIN_ICONS.RESCUED : PIN_ICONS[report.severity] || PIN_ICONS.MEDIUM;

            return (
              <Marker
                key={report.id}
                position={[report.latitude, report.longitude]}
                icon={icon}
              >
                <Popup className="custom-rescue-popup" minWidth={240}>
                  <div className="p-1 space-y-2.5 max-w-xs">
                    {/* Animal Image */}
                    {report.imageURL && (
                      <img
                        src={report.imageURL}
                        alt={report.animalType}
                        className="w-full h-28 rounded-lg object-cover border border-slate-100"
                      />
                    )}

                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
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

                      <div className="text-[10px] text-slate-400 font-medium">
                        Reported {timeAgo(report.createdAt)}
                      </div>
                    </div>

                    <Link
                      to={`/cases/${report.id}`}
                      className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 px-3 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-medium text-xs text-center transition-colors shadow-sm"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Case Details</span>
                    </Link>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {/* Floating Severity Legend */}
        <div className="absolute bottom-4 left-4 z-[1000] bg-white/95 backdrop-blur-sm border border-slate-200 rounded-xl p-2.5 shadow-md hidden sm:block text-[11px]">
          <div className="font-bold text-slate-800 mb-1.5 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-brand-600" />
            <span>Map Legend</span>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-slate-600">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
              <span>Critical Emergency</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
              <span>High Severity</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              <span>Medium Urgency</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span>Rescued / Recovery</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
