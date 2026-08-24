import React, { useState, useEffect } from 'react';
import { subscribeToAdoptions, submitAdoptionInterest } from '../services/adoption/adoptionService';
import { useAuth } from '../context/AuthContext';
import { ANIMAL_TYPES } from '../constants';
import {
  Heart,
  Filter,
  MapPin,
  CheckCircle,
  Building2,
  Send,
  X,
  Sparkles,
  Search,
} from 'lucide-react';

export default function AdoptionPage() {
  const { currentUser } = useAuth();
  const [adoptions, setAdoptions] = useState([]);
  const [filterType, setFilterType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Application Modal state
  const [selectedPet, setSelectedPet] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [applicantForm, setApplicantForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    housingType: 'Apartment with pet allowance',
    hasOtherPets: false,
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    const unsub = subscribeToAdoptions((list) => {
      setAdoptions(list);
    });
    return () => unsub();
  }, []);

  const filteredList = adoptions.filter((pet) => {
    if (filterType !== 'ALL' && pet.animalType !== filterType) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = pet.animalName?.toLowerCase().includes(q);
      const matchBreed = pet.breed?.toLowerCase().includes(q);
      const matchDesc = pet.description?.toLowerCase().includes(q);
      if (!matchName && !matchBreed && !matchDesc) return false;
    }
    return true;
  });

  const handleOpenApply = (pet) => {
    setSelectedPet(pet);
    setSubmitSuccess(false);
    setIsModalOpen(true);
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    if (!selectedPet) return;
    setIsSubmitting(true);
    try {
      await submitAdoptionInterest(selectedPet.id, applicantForm);
      setSubmitSuccess(true);
      setTimeout(() => {
        setIsModalOpen(false);
        setSubmitSuccess(false);
      }, 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 rounded-3xl p-8 sm:p-12 text-white shadow-lg space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold">
          <Heart className="w-3.5 h-3.5 fill-white" />
          <span>ARM FOSTER & ADOPTION NETWORK</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          Adopt a Rescued Hero
        </h1>
        <p className="text-sm sm:text-base text-pink-100 max-w-2xl font-normal leading-relaxed">
          Every animal below was rescued from distressing conditions, rehabilitated by veterinary teams, and is now eager for a forever loving family.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-card flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by name, breed or personality..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-brand-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-brand-500 w-full sm:w-auto"
          >
            <option value="ALL">All Species</option>
            {ANIMAL_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Adoption Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredList.map((pet) => (
          <div
            key={pet.id}
            className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-card hover:shadow-elevated transition-all flex flex-col justify-between"
          >
            {/* Photo & Badge */}
            <div className="relative h-60 bg-slate-100">
              <img
                src={pet.photo}
                alt={pet.animalName}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-slate-800 shadow-sm">
                {pet.animalType} • {pet.age}
              </div>
              <div className="absolute top-3 right-3">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-extrabold tracking-wide ${
                    pet.adoptionStatus === 'AVAILABLE'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-amber-500 text-white'
                  }`}
                >
                  {pet.adoptionStatus}
                </span>
              </div>
            </div>

            {/* Profile Content */}
            <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-extrabold text-slate-900">{pet.animalName}</h3>
                  <span className="text-xs font-semibold text-slate-500">{pet.sex}</span>
                </div>
                <div className="text-xs font-semibold text-brand-700">{pet.breed}</div>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {pet.description}
                </p>

                {/* Health & Shelter Notes */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
                  <div className="text-slate-600">
                    🩺 <strong>Health:</strong> {pet.healthStatus}
                  </div>
                  <div className="text-slate-500 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>{pet.organizationName}</span>
                  </div>
                  <div className="text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{pet.location}</span>
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="pt-2">
                <button
                  onClick={() => handleOpenApply(pet)}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs shadow-md transition-colors active:scale-95"
                >
                  <Heart className="w-4 h-4 fill-white" />
                  <span>Submit Adoption Inquiry</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Adoption Interest Inquiry Modal */}
      {isModalOpen && selectedPet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">
                  Adoption Inquiry: {selectedPet.animalName}
                </h3>
                <p className="text-xs text-slate-500">
                  Connect with {selectedPet.organizationName} without publicly exposing contact data.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitSuccess ? (
              <div className="p-8 text-center space-y-3">
                <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
                <h4 className="font-bold text-slate-900 text-base">Inquiry Dispatched!</h4>
                <p className="text-xs text-slate-600">
                  The shelter coordinators have received your application and will contact you for a meet-and-greet.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitApplication} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={applicantForm.name}
                    onChange={(e) => setApplicantForm({ ...applicantForm, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={applicantForm.email}
                      onChange={(e) => setApplicantForm({ ...applicantForm, email: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={applicantForm.phone}
                      onChange={(e) => setApplicantForm({ ...applicantForm, phone: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Living Environment</label>
                  <select
                    value={applicantForm.housingType}
                    onChange={(e) => setApplicantForm({ ...applicantForm, housingType: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  >
                    <option value="Apartment with pet allowance">Apartment with pet allowance</option>
                    <option value="Independent House with gated garden">Independent House with gated garden</option>
                    <option value="Farm / Villa">Farm / Villa</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Message to Shelter / Rescuer</label>
                  <textarea
                    rows={3}
                    placeholder="Tell us about your home, family, previous pet experience..."
                    value={applicantForm.message}
                    onChange={(e) => setApplicantForm({ ...applicantForm, message: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl resize-none"
                  />
                </div>

                <div className="pt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl border font-bold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-bold flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Application</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
