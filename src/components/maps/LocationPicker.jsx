import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Crosshair, MapPin, AlertCircle, Loader2 } from 'lucide-react';
import { getCurrentDeviceLocation } from '../../services/location/geoService';

// Custom Pin Icon
const pinIcon = L.divIcon({
  className: 'custom-map-pin',
  html: `
    <div style="background-color: #e11d48; width: 34px; height: 34px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.3); border: 2px solid white;">
      <div style="transform: rotate(45deg); width: 10px; height: 10px; background-color: white; border-radius: 50%;"></div>
    </div>
  `,
  iconSize: [34, 34],
  iconAnchor: [17, 34],
  popupAnchor: [0, -34],
});

// Component to handle map clicks & center updates
function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function MapCenterController({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.flyTo(center, 15, { duration: 1.2 });
    }
  }, [center, map]);
  return null;
}

export default function LocationPicker({
  latitude,
  longitude,
  accuracy,
  onLocationChange,
  address,
}) {
  const [gpsLoading, setGpsLoading] = useState(false);
  const [geoError, setGeoError] = useState(null);

  // Default coordinate: Bangalore center if empty
  const defaultLat = latitude || 12.9716;
  const defaultLng = longitude || 77.5946;

  const handleUseCurrentLocation = async () => {
    setGpsLoading(true);
    setGeoError(null);
    try {
      const loc = await getCurrentDeviceLocation();
      onLocationChange({
        latitude: loc.latitude,
        longitude: loc.longitude,
        accuracy: loc.accuracy,
        address: loc.address,
      });
    } catch (err) {
      setGeoError(err.message);
    } finally {
      setGpsLoading(false);
    }
  };

  const handleMarkerDragEnd = (event) => {
    const marker = event.target;
    const position = marker.getLatLng();
    onLocationChange({
      latitude: position.lat,
      longitude: position.lng,
      accuracy: accuracy || 10,
      address: address || '',
    });
  };

  const handleMapClick = (lat, lng) => {
    onLocationChange({
      latitude: lat,
      longitude: lng,
      accuracy: accuracy || 10,
      address: address || '',
    });
  };

  return (
    <div className="space-y-3">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={gpsLoading}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-800 border border-brand-200 text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
        >
          {gpsLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-brand-600" />
          ) : (
            <Crosshair className="w-4 h-4 text-brand-600" />
          )}
          <span>{gpsLoading ? 'Acquiring GPS...' : 'Use My Current GPS Location'}</span>
        </button>

        {accuracy && (
          <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
            Accuracy: ±{accuracy}m
          </span>
        )}
      </div>

      {geoError && (
        <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <span>{geoError}</span>
        </div>
      )}

      {/* Map View */}
      <div className="h-64 sm:h-72 w-full rounded-2xl overflow-hidden border border-slate-200 shadow-inner relative z-0">
        <MapContainer
          center={[defaultLat, defaultLng]}
          zoom={14}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapCenterController center={[defaultLat, defaultLng]} />
          <MapClickHandler onLocationSelect={handleMapClick} />
          <Marker
            position={[defaultLat, defaultLng]}
            icon={pinIcon}
            draggable={true}
            eventHandlers={{
              dragend: handleMarkerDragEnd,
            }}
          />
        </MapContainer>

        {/* Tip floating badge */}
        <div className="absolute bottom-2 left-2 right-2 sm:right-auto z-[1000] bg-white/95 backdrop-blur-sm border border-slate-200 px-3 py-1.5 rounded-lg text-[11px] text-slate-600 shadow-sm flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
          <span>Tap or drag pin to fine-tune exact incident spot.</span>
        </div>
      </div>

      {/* Selected Coordinates Readout */}
      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-semibold text-slate-700">Coordinates: </span>
          <span className="font-mono">{defaultLat.toFixed(5)}, {defaultLng.toFixed(5)}</span>
        </div>
        {address && (
          <div className="text-slate-500 truncate max-w-xs">
            📍 {address}
          </div>
        )}
      </div>
    </div>
  );
}
