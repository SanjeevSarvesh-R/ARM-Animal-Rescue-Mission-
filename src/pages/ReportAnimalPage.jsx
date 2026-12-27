import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createRescueReport, subscribeToReports } from '../services/firebase/reportService';
import { findPotentialDuplicate } from '../services/rescue/duplicateService';
import { ANIMAL_TYPES, CONDITIONS, SEVERITIES } from '../constants';
import LocationPicker from '../components/maps/LocationPicker';
import CameraCaptureModal from '../components/common/CameraCaptureModal';
import DuplicateAlertModal from '../components/rescue/DuplicateAlertModal';
import SafetyBanner from '../components/common/SafetyBanner';
import {
  Camera,
  Upload,
  Trash2,
  AlertTriangle,
  Send,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  Info,
  Phone,
  User,
  Mail,
} from 'lucide-react';

export default function ReportAnimalPage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Form State
  const [animalType, setAnimalType] = useState('Dog');
  const [condition, setCondition] = useState('Injured');
  const [severity, setSeverity] = useState('HIGH');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState(12.9716);
  const [longitude, setLongitude] = useState(77.5946);
  const [accuracy, setAccuracy] = useState(10);
  const [address, setAddress] = useState('MG Road, Bangalore');

  // Reporter Contact Information State
  const [reporterName, setReporterName] = useState(currentUser?.name || '');
  const [reporterPhone, setReporterPhone] = useState(currentUser?.phone || '');
  const [reporterEmail, setReporterEmail] = useState(currentUser?.email || '');

  useEffect(() => {
    if (currentUser) {
      if (!reporterName && currentUser.name) setReporterName(currentUser.name);
      if (!reporterPhone && currentUser.phone) setReporterPhone(currentUser.phone);
      if (!reporterEmail && currentUser.email) setReporterEmail(currentUser.email);
    }
  }, [currentUser]);

  // Photo State
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  // Duplicate Check & Submission State
  const [existingReports, setExistingReports] = useState([]);
  const [duplicateMatch, setDuplicateMatch] = useState(null);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [bypassDuplicate, setBypassDuplicate] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToReports((reports) => {
      setExistingReports(reports);
    });
    return () => unsubscribe();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setErrorMessage('File size exceeds 10MB limit. Please choose a smaller photo.');
        return;
      }
      setImageFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
      setErrorMessage(null);
    }
  };

  const handleCameraCapture = (file, dataUrl) => {
    setImageFile(file);
    setImagePreview(dataUrl);
    setErrorMessage(null);
  };

  const handleRemovePhoto = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleLocationChange = (loc) => {
    setLatitude(loc.latitude);
    setLongitude(loc.longitude);
    if (loc.accuracy) setAccuracy(loc.accuracy);
    if (loc.address) setAddress(loc.address);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage(null);

    if (!latitude || !longitude) {
      setErrorMessage('Please specify the location coordinates of the animal.');
      return;
    }

    if (!reporterPhone.trim()) {
      setErrorMessage('Please provide your contact phone number so rescue volunteers can reach you to locate the animal.');
      return;
    }

    // Duplicate Check
    if (!bypassDuplicate) {
      const duplicate = findPotentialDuplicate(
        {
          animalType,
          condition,
          latitude,
          longitude,
        },
        existingReports
      );

      if (duplicate) {
        setDuplicateMatch(duplicate);
        setShowDuplicateModal(true);
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const reportPayload = {
        animalType,
        condition,
        severity,
        description,
        latitude,
        longitude,
        locationAccuracy: accuracy,
        address,
        reporterName: reporterName.trim() || (currentUser?.name || 'Citizen Reporter'),
        reporterPhone: reporterPhone.trim(),
        reporterEmail: reporterEmail.trim(),
      };

      const created = await createRescueReport(reportPayload, imageFile, currentUser);
      navigate(`/cases/${created.id}`);
    } catch (err) {
      console.error('Submission error:', err);
      setErrorMessage(err.message || 'Failed to submit report. Please check your network connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContinueAfterDuplicate = () => {
    setShowDuplicateModal(false);
    setBypassDuplicate(true);
    handleSubmit();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Safety Notice Banner */}
      <SafetyBanner />

      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Report Animal in Distress
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Provide as much detail as possible to help rescuers locate and treat the animal swiftly.
        </p>
      </div>

      {errorMessage && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 sm:p-7 space-y-6">
        {/* Photo Section */}
        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            Animal Photo <span className="text-slate-400 font-normal">(Crucial for triage)</span>
          </label>

          {imagePreview ? (
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 max-h-80 bg-slate-900 flex items-center justify-center">
              <img
                src={imagePreview}
                alt="Animal Preview"
                className="w-full h-72 object-contain"
              />
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="absolute top-3 right-3 p-2 bg-rose-600 hover:bg-rose-700 text-white rounded-full shadow-lg transition-transform active:scale-95"
                title="Remove photo"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Take Photo Button */}
              <button
                type="button"
                onClick={() => setIsCameraOpen(true)}
                className="flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50/50 hover:bg-brand-50 text-brand-700 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center">
                  <Camera className="w-5 h-5 text-brand-600" />
                </div>
                <span className="font-bold text-xs sm:text-sm">Open Camera</span>
                <span className="text-[11px] text-brand-600/80">Take live photo with device</span>
              </button>

              {/* Upload File Label */}
              <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer transition-colors">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
                  <Upload className="w-5 h-5 text-slate-600" />
                </div>
                <span className="font-bold text-xs sm:text-sm">Choose From Gallery</span>
                <span className="text-[11px] text-slate-400">JPG, PNG, WEBP up to 10MB</span>
              </label>
            </div>
          )}
        </div>

        {/* Animal Details: Type & Condition */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Animal Type <span className="text-rose-500">*</span>
            </label>
            <select
              value={animalType}
              onChange={(e) => setAnimalType(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-800 focus:ring-2 focus:ring-brand-500 focus:bg-white"
            >
              {ANIMAL_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Condition <span className="text-rose-500">*</span>
            </label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-800 focus:ring-2 focus:ring-brand-500 focus:bg-white"
            >
              {CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Severity Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700">
            Emergency Severity Level <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {Object.entries(SEVERITIES).map(([sevKey, config]) => {
              const isSelected = severity === sevKey;
              return (
                <button
                  key={sevKey}
                  type="button"
                  onClick={() => setSeverity(sevKey)}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    isSelected
                      ? `${config.color} ring-2 ring-brand-500 shadow-sm`
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="font-bold text-xs">{config.label}</span>
                  <span className="text-[10px] opacity-80 mt-1 line-clamp-2">
                    {config.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Location Section */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            Rescue Location Pin <span className="text-rose-500">*</span>
          </label>
          <LocationPicker
            latitude={latitude}
            longitude={longitude}
            accuracy={accuracy}
            address={address}
            onLocationChange={handleLocationChange}
          />
        </div>

        {/* Description Field */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700">
            Observations & Landmarks <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe visible injuries, behavioral signs, or landmarks (e.g. under the bridge, behind supermarket)..."
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-brand-500 focus:bg-white resize-none"
          />
        </div>

        {/* Reporter Contact Information Section */}
        <div className="space-y-3 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-brand-600" />
              <span>Reporter Contact Details</span>
              <span className="text-rose-500">*</span>
            </label>
            <span className="text-[11px] text-slate-400">Essential for rescue coordination</span>
          </div>

          <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-3">
            <p className="text-xs text-slate-500 leading-relaxed">
              Volunteers and veterinary rescue units will use this contact number to call you directly if they need directions, landmark guidance, or updates on the animal's exact location.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Reporter Name */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Your Name</span>
                </label>
                <input
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="e.g. Ananya Sharma"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-brand-500"
                />
              </div>

              {/* Reporter Phone */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-rose-500" />
                  <span>Contact Phone Number <span className="text-rose-500">*</span></span>
                </label>
                <input
                  type="tel"
                  required
                  value={reporterPhone}
                  onChange={(e) => setReporterPhone(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-brand-500 font-medium"
                />
              </div>
            </div>

            {/* Reporter Email */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>Email Address <span className="text-slate-400 font-normal">(Optional, for status updates)</span></span>
              </label>
              <input
                type="email"
                value={reporterEmail}
                onChange={(e) => setReporterEmail(e.target.value)}
                placeholder="e.g. citizen@example.com"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
        </div>

        {/* Submit Action Button */}
        <div className="pt-4 border-t border-slate-100">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2.5 py-4 rounded-xl bg-emergency-600 hover:bg-emergency-700 text-white font-extrabold text-sm sm:text-base shadow-lg hover:shadow-emergency-600/30 transition-all active:scale-95 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Transmitting Rescue Dispatch...</span>
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                <span>SUBMIT RESCUE REPORT</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Camera Capture Modal */}
      <CameraCaptureModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCameraCapture}
      />

      {/* Duplicate Report Alert Modal */}
      <DuplicateAlertModal
        isOpen={showDuplicateModal}
        duplicateData={duplicateMatch}
        onClose={() => setShowDuplicateModal(false)}
        onContinue={handleContinueAfterDuplicate}
        onViewExisting={() => {
          setShowDuplicateModal(false);
          if (duplicateMatch?.duplicateReport?.id) {
            navigate(`/cases/${duplicateMatch.duplicateReport.id}`);
          }
        }}
      />
    </div>
  );
}
