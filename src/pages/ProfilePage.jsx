import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../constants';
import {
  User,
  ShieldCheck,
  ShieldAlert,
  MapPin,
  Phone,
  Mail,
  Sliders,
  Check,
  Building2,
  Award,
} from 'lucide-react';

export default function ProfilePage() {
  const { currentUser, role, isVerified, updateProfile } = useAuth();
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [address, setAddress] = useState(currentUser?.location?.address || 'MG Road, Bangalore');
  const [serviceRadius, setServiceRadius] = useState(currentUser?.serviceRadius || 15);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    await updateProfile({
      name,
      phone,
      location: {
        ...(currentUser?.location || { latitude: 12.9716, longitude: 77.5946 }),
        address,
      },
      serviceRadius: Number(serviceRadius),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Account Profile & Permissions
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Manage your role credentials, notification details, and dispatch parameters.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-card space-y-6">
        {/* Profile Card Header */}
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          {currentUser?.profileImage ? (
            <img
              src={currentUser.profileImage}
              alt=""
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-xl">
              {currentUser?.name ? currentUser.name[0] : 'U'}
            </div>
          )}

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{currentUser?.name}</h2>
              {isVerified ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                  Pending Verification
                </span>
              )}
            </div>
            <div className="text-xs text-slate-500 font-mono">
              Role: <strong className="text-brand-700 uppercase">{role}</strong>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={currentUser?.email || ''}
                className="w-full px-3.5 py-2.5 bg-slate-100 border text-slate-500 rounded-xl cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Contact Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Primary Base Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl"
              />
            </div>
          </div>

          {role === ROLES.VOLUNTEER && (
            <div className="p-4 bg-slate-50 rounded-2xl border space-y-3">
              <h3 className="font-bold text-slate-800">Volunteer Dispatch Settings</h3>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Active Service Radius: {serviceRadius} km
                </label>
                <input
                  type="range"
                  min="2"
                  max="40"
                  value={serviceRadius}
                  onChange={(e) => setServiceRadius(e.target.value)}
                  className="w-full accent-brand-600"
                />
              </div>
            </div>
          )}

          <div className="pt-2 flex items-center justify-between">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md transition-colors"
            >
              Save Profile Updates
            </button>

            {saved && (
              <span className="text-emerald-600 font-semibold flex items-center gap-1">
                <Check className="w-4 h-4" />
                Updated successfully!
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
