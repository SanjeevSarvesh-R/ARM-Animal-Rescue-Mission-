import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { subscribeToReports, updateReportStatus } from '../services/firebase/reportService';
import { advanceRescueStatus } from '../services/rescue/rescueWorkflowService';
import { createAdoptionListing } from '../services/adoption/adoptionService';
import StatusBadge from '../components/common/StatusBadge';
import SeverityBadge from '../components/common/SeverityBadge';
import { timeAgo } from '../utils/formatters';
import { NGO_SERVICES } from '../constants';
import {
  HeartHandshake,
  Activity,
  PlusCircle,
  Building2,
  Stethoscope,
  Heart,
  Eye,
  CheckCircle2,
  AlertCircle,
  FileText,
  Trees,
  Home,
  ShieldCheck,
  MapPin,
} from 'lucide-react';

export default function NgoDashboardPage() {
  const { currentUser, isVerified } = useAuth();
  const [reports, setReports] = useState([]);
  const [medicalNote, setMedicalNote] = useState('');
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Modals
  const [isAdoptionModalOpen, setIsAdoptionModalOpen] = useState(false);
  const [isReleaseModalOpen, setIsReleaseModalOpen] = useState(false);
  const [isShelterModalOpen, setIsShelterModalOpen] = useState(false);

  // Forms
  const [adoptionForm, setAdoptionForm] = useState({
    animalName: '',
    breed: '',
    age: '',
    sex: 'Male',
    healthStatus: '',
    description: '',
  });

  const [releaseForm, setReleaseForm] = useState({
    location: '',
    clearanceNotes: '',
    releaseDate: new Date().toISOString().split('T')[0],
  });

  const [shelterForm, setShelterForm] = useState({
    shelterName: '',
    facilitySection: '',
    admissionNotes: '',
    admissionDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    const unsub = subscribeToReports((data) => {
      setReports(data);
    });
    return () => unsub();
  }, []);

  // Handover cases waiting for intake
  const handoverCases = reports.filter(
    (r) => r.status === 'VET_OR_NGO_HANDOVER' || r.status === 'RESCUED'
  );

  // Cases currently in recovery under medical care
  const inRecoveryCases = reports.filter(
    (r) => r.status === 'RECOVERY' || r.status === 'FOSTER'
  );

  const handleIntakePatient = async (reportId) => {
    await advanceRescueStatus(
      reportId,
      'VET_OR_NGO_HANDOVER',
      'RECOVERY',
      currentUser,
      `Admitted by ${currentUser?.name || 'Veterinary Team'}. Treatment plan initiated.`
    );
  };

  const handleAddMedicalNote = async (reportId) => {
    if (!medicalNote) return;
    await updateReportStatus(
      reportId,
      {
        medicalNotes: medicalNote,
        statusNote: `Medical Note: ${medicalNote}`,
      },
      currentUser
    );
    setMedicalNote('');
    setSelectedReportId(null);
  };

  // Adoption modal
  const handleOpenAdoptionModal = (report) => {
    setSelectedReportId(report.id);
    setSelectedPatient(report);
    setAdoptionForm({
      animalName: '',
      breed: `${report.animalType} Mix`,
      age: 'Young',
      sex: 'Unknown',
      healthStatus: 'Fully recovered, vaccinated',
      description: report.description || 'Gentle rescued animal looking for a loving home.',
      photo: report.imageURL,
      animalType: report.animalType,
    });
    setIsAdoptionModalOpen(true);
  };

  const handlePublishAdoption = async (e) => {
    e.preventDefault();
    await createAdoptionListing(
      {
        ...adoptionForm,
        location: currentUser?.location?.address || 'Bangalore',
      },
      currentUser
    );

    if (selectedReportId) {
      await advanceRescueStatus(
        selectedReportId,
        'RECOVERY',
        'ADOPTION',
        currentUser,
        'Listed for adoption on community directory.'
      );
    }

    setIsAdoptionModalOpen(false);
  };

  // Release modal
  const handleOpenReleaseModal = (patient) => {
    setSelectedReportId(patient.id);
    setSelectedPatient(patient);
    setReleaseForm({
      location: patient.address || 'Original incident territory',
      clearanceNotes: 'Full clinical recovery confirmed. Rabies vaccination verified. Cleared for release.',
      releaseDate: new Date().toISOString().split('T')[0],
    });
    setIsReleaseModalOpen(true);
  };

  const handleConfirmRelease = async (e) => {
    e.preventDefault();
    if (!selectedReportId) return;

    await advanceRescueStatus(
      selectedReportId,
      'RECOVERY',
      'RELEASED',
      currentUser,
      `Released back to native habitat at: ${releaseForm.location}. Medical Note: ${releaseForm.clearanceNotes}`
    );

    setIsReleaseModalOpen(false);
  };

  // Shelter modal
  const handleOpenShelterModal = (patient) => {
    setSelectedReportId(patient.id);
    setSelectedPatient(patient);
    setShelterForm({
      shelterName: currentUser?.name ? `${currentUser.name} Sanctuary` : 'ARM Partner Shelter & Sanctuary',
      facilitySection: 'Main Care Kennel / Rehabilitation Ward',
      admissionNotes: 'Admitted for permanent shelter and ongoing supportive care.',
      admissionDate: new Date().toISOString().split('T')[0],
    });
    setIsShelterModalOpen(true);
  };

  const handleConfirmShelter = async (e) => {
    e.preventDefault();
    if (!selectedReportId) return;

    await advanceRescueStatus(
      selectedReportId,
      'RECOVERY',
      'SHELTERED',
      currentUser,
      `Admitted to permanent shelter: ${shelterForm.shelterName} (Section: ${shelterForm.facilitySection}). Notes: ${shelterForm.admissionNotes}`
    );

    setIsShelterModalOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Clinic/Org Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
            <Building2 className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {currentUser?.name || 'Veterinary & Shelter Organization'}
              </h1>
              {isVerified && (
                <span className="bg-teal-100 text-teal-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                  Verified Facility
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Type: <strong className="text-slate-700">{currentUser?.orgType || 'Animal Healthcare & Welfare Center'}</strong> • 📍 {currentUser?.location?.address || 'Bangalore'}
            </p>
          </div>
        </div>

        {/* Provided Services Badges */}
        <div className="flex flex-wrap items-center gap-1.5 max-w-md">
          {NGO_SERVICES.map((srv) => (
            <span
              key={srv}
              className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200"
            >
              ✓ {srv}
            </span>
          ))}
        </div>
      </div>

      {/* Handover & Intake Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-teal-600" />
            <span>Incoming Patient Handover Queue ({handoverCases.length})</span>
          </h2>
        </div>

        {handoverCases.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {handoverCases.map((caseItem) => (
              <div
                key={caseItem.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-card flex flex-col justify-between space-y-3"
              >
                <div className="flex gap-3.5">
                  <img
                    src={caseItem.imageURL}
                    alt={caseItem.animalType}
                    className="w-24 h-24 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">
                        {caseItem.animalType} ({caseItem.condition})
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <SeverityBadge severity={caseItem.severity} />
                      <StatusBadge status={caseItem.status} />
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                      {caseItem.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400">
                    Transferred {timeAgo(caseItem.updatedAt)}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/cases/${caseItem.id}`}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                    >
                      Inspect
                    </Link>

                    <button
                      onClick={() => handleIntakePatient(caseItem.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm"
                    >
                      <Stethoscope className="w-3.5 h-3.5" />
                      <span>Admit for Treatment</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-200">
            <CheckCircle2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500">No incoming animal handovers waiting in queue.</p>
          </div>
        )}
      </div>

      {/* Patients Under Rehabilitation / Recovery */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <Activity className="w-4 h-4 text-brand-600" />
            <span>Patients in Rehabilitation & Recovery ({inRecoveryCases.length})</span>
          </h2>
        </div>

        {inRecoveryCases.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {inRecoveryCases.map((patient) => (
              <div
                key={patient.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-card space-y-4"
              >
                <div className="flex gap-3.5">
                  <img
                    src={patient.imageURL}
                    alt={patient.animalType}
                    className="w-20 h-20 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">
                        {patient.animalType} #{patient.id}
                      </span>
                      <StatusBadge status={patient.status} />
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {patient.description}
                    </p>
                    {patient.medicalNotes && (
                      <p className="text-[11px] text-teal-700 bg-teal-50 p-1.5 rounded-lg border border-teal-100">
                        🩺 <strong>Rx:</strong> {patient.medicalNotes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Buttons: Release, Shelter, Adoption, Full Records */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenReleaseModal(patient)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-colors"
                      title="Release animal back to native habitat"
                    >
                      <Trees className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Release</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenShelterModal(patient)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-800 border border-violet-200 text-xs font-bold transition-colors"
                      title="Admit animal to permanent sanctuary or shelter"
                    >
                      <Home className="w-3.5 h-3.5 text-violet-600" />
                      <span>Shelter</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenAdoptionModal(patient)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 text-xs font-bold transition-colors"
                      title="Publish animal for foster or adoption"
                    >
                      <Heart className="w-3.5 h-3.5 text-pink-600" />
                      <span>Adoption</span>
                    </button>
                  </div>

                  <Link
                    to={`/cases/${patient.id}`}
                    className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900 font-semibold px-2 py-1 rounded-lg hover:bg-slate-50"
                  >
                    <span>Full Records</span>
                    <Eye className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-200">
            <p className="text-xs text-slate-500">No active recovering patients currently registered.</p>
          </div>
        )}
      </div>

      {/* Release Confirmation Modal */}
      {isReleaseModalOpen && selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Trees className="w-5 h-5 text-emerald-600" />
                <span>Release Patient to Habitat</span>
              </h3>
              <button
                onClick={() => setIsReleaseModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Certify clinical recovery and record the designated native release location for the{' '}
              <strong className="text-slate-900">{selectedPatient.animalType} #{selectedPatient.id}</strong>.
            </p>

            <form onSubmit={handleConfirmRelease} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Release Location / Territory</label>
                <input
                  type="text"
                  required
                  value={releaseForm.location}
                  onChange={(e) => setReleaseForm({ ...releaseForm, location: e.target.value })}
                  placeholder="e.g. Indiranagar 100ft Road, Bangalore"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Veterinary Clearance Notes</label>
                <textarea
                  rows={3}
                  required
                  value={releaseForm.clearanceNotes}
                  onChange={(e) => setReleaseForm({ ...releaseForm, clearanceNotes: e.target.value })}
                  placeholder="e.g. Healed from trauma, rabies vaccine administered, fully fit for release."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl resize-none"
                />
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsReleaseModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm"
                >
                  Confirm & Release Animal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Shelter Admission Modal */}
      {isShelterModalOpen && selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Home className="w-5 h-5 text-violet-600" />
                <span>Permanent Shelter Admission</span>
              </h3>
              <button
                onClick={() => setIsShelterModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Admit the <strong className="text-slate-900">{selectedPatient.animalType} #{selectedPatient.id}</strong> into permanent sanctuary or shelter care.
            </p>

            <form onSubmit={handleConfirmShelter} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Sanctuary / Shelter Facility Name</label>
                <input
                  type="text"
                  required
                  value={shelterForm.shelterName}
                  onChange={(e) => setShelterForm({ ...shelterForm, shelterName: e.target.value })}
                  placeholder="e.g. ARM Sanctuary & Animal Care Shelter"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Kennel / Section / Care Ward</label>
                <input
                  type="text"
                  value={shelterForm.facilitySection}
                  onChange={(e) => setShelterForm({ ...shelterForm, facilitySection: e.target.value })}
                  placeholder="e.g. Senior Canine Unit - Ward B"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Admission & Special Needs Notes</label>
                <textarea
                  rows={3}
                  value={shelterForm.admissionNotes}
                  onChange={(e) => setShelterForm({ ...shelterForm, admissionNotes: e.target.value })}
                  placeholder="e.g. Permanent care due to limb paralysis. Requires daily mobility assistance."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl resize-none"
                />
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsShelterModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold shadow-sm"
                >
                  Confirm Shelter Admission
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Adoption Listing Creator Modal */}
      {isAdoptionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Heart className="w-5 h-5 text-pink-600" />
                <span>Create Adoption Profile</span>
              </h3>
              <button
                onClick={() => setIsAdoptionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePublishAdoption} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Animal Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Milo, Bella"
                  value={adoptionForm.animalName}
                  onChange={(e) => setAdoptionForm({ ...adoptionForm, animalName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Age</label>
                  <input
                    type="text"
                    placeholder="e.g. 5 Months, 2 Years"
                    value={adoptionForm.age}
                    onChange={(e) => setAdoptionForm({ ...adoptionForm, age: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Sex</label>
                  <select
                    value={adoptionForm.sex}
                    onChange={(e) => setAdoptionForm({ ...adoptionForm, sex: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Health & Vaccination Status</label>
                <input
                  type="text"
                  placeholder="e.g. Fully vaccinated, dewormed, spayed"
                  value={adoptionForm.healthStatus}
                  onChange={(e) => setAdoptionForm({ ...adoptionForm, healthStatus: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Backstory & Personality</label>
                <textarea
                  rows={3}
                  value={adoptionForm.description}
                  onChange={(e) => setAdoptionForm({ ...adoptionForm, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl resize-none"
                />
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsAdoptionModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-bold"
                >
                  Publish Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
