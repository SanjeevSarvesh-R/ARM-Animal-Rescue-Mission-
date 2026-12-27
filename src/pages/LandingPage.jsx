import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  HeartHandshake,
  Users,
  ShieldCheck,
  MapPin,
  Clock,
  ArrowRight,
  Sparkles,
  Award,
  Activity,
  Heart,
  ChevronRight,
  PhoneCall,
  CheckCircle,
} from 'lucide-react';
import { subscribeToReports } from '../services/firebase/reportService';
import { getAdoptionListings } from '../services/adoption/adoptionService';
import SeverityBadge from '../components/common/SeverityBadge';
import StatusBadge from '../components/common/StatusBadge';
import SafetyBanner from '../components/common/SafetyBanner';
import { timeAgo } from '../utils/formatters';

export default function LandingPage() {
  const [reports, setReports] = useState([]);
  const [adoptions, setAdoptions] = useState([]);

  useEffect(() => {
    const unsub = subscribeToReports((data) => {
      setReports(data.slice(0, 3));
    });
    getAdoptionListings().then((list) => {
      setAdoptions(list.slice(0, 3));
    });
    return () => unsub();
  }, []);

  const totalReportsCount = 284;
  const rescuedAnimalsCount = 241;
  const activeVolunteersCount = 120;
  const partnerOrgsCount = 18;

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* Safety Alert Ribbon */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <SafetyBanner dismissible={true} />
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-6 sm:pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-bold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                <span>COMMUNITY ANIMAL RESCUE COORDINATION PLATFORM</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.1]">
                Help an animal in distress.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-teal-600 block sm:inline">
                  Every second counts.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl font-normal leading-relaxed">
                ARM connects caring citizens with nearby verified rescue volunteers, veterinary clinics, and animal welfare organizations in real time.
              </p>

              {/* Tagline Badge */}
              <div className="flex items-center gap-3 text-sm font-bold text-slate-700">
                <span className="text-brand-600">Report.</span>
                <span className="text-slate-300">•</span>
                <span className="text-indigo-600">Respond.</span>
                <span className="text-slate-300">•</span>
                <span className="text-emerald-600">Rescue.</span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                <Link
                  to="/report"
                  className="inline-flex items-center justify-center gap-3 px-7 py-4 rounded-2xl bg-emergency-600 hover:bg-emergency-700 text-white font-extrabold text-base shadow-lg hover:shadow-emergency-600/30 transition-all active:scale-95"
                >
                  <AlertOctagon className="w-5 h-5" />
                  <span>REPORT AN ANIMAL</span>
                </Link>

                <Link
                  to="/first-aid"
                  className="inline-flex items-center justify-center gap-2 px-5 py-4 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-2 border-indigo-200 font-bold text-sm shadow-sm transition-all"
                >
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>FIRST-AID AI</span>
                </Link>

                <Link
                  to="/register?role=volunteer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border-2 border-slate-200 font-bold text-sm shadow-sm transition-all"
                >
                  <Users className="w-4 h-4 text-brand-600" />
                  <span>BECOME VOLUNTEER</span>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 max-w-lg">
                <div>
                  <div className="text-2xl font-extrabold text-slate-900">~18 min</div>
                  <div className="text-xs text-slate-500 font-medium">Avg. Response Time</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-brand-600">92%</div>
                  <div className="text-xs text-slate-500 font-medium">Rescue Success Rate</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-900">24/7</div>
                  <div className="text-xs text-slate-500 font-medium">Active Dispatch</div>
                </div>
              </div>
            </div>

            {/* Right Hero Visual Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md bg-white rounded-3xl p-4 shadow-elevated border border-slate-200/80">
                <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-100">
                  <img
                    src="https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=1000&q=80"
                    alt="Animal rescue mission"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emergency-600 text-white font-bold text-xs shadow-md">
                      <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
                      LIVE DISPATCH
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Recent Emergency Triage
                    </span>
                    <span className="text-xs font-semibold text-emerald-600">Volunteer En Route</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Injured Canine • MG Road Junction
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    Rescuer dispatched with first aid kit and safe transport crate. ETA 6 minutes.
                  </p>

                  <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-xs">
                    <span className="text-slate-500 font-medium">Citizen Reporter: Sanjeev S.</span>
                    <Link to="/map" className="text-brand-600 font-bold hover:underline flex items-center gap-1">
                      <span>View Map</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How ARM Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <h2 className="text-xs font-bold uppercase tracking-widest text-brand-600">
            Rapid Coordination
          </h2>
          <p className="text-3xl font-extrabold text-slate-900 tracking-tight">
            How Animal Rescue Mission Works
          </p>
          <p className="text-sm text-slate-600">
            A seamless bridge from the moment a distressed animal is sighted to permanent recovery or adoption.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Step 1 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card space-y-3 relative group hover:border-brand-500 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-extrabold text-lg">
              1
            </div>
            <h3 className="font-bold text-slate-900 text-base">Citizen Reports</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Spot an animal in distress. Capture a photo, pin the GPS location, and submit urgency level in under 60 seconds.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card space-y-3 relative group hover:border-indigo-500 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-extrabold text-lg">
              2
            </div>
            <h3 className="font-bold text-slate-900 text-base">Volunteer Matches</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Our spatial matching engine alerts nearest verified volunteers within their service radius. Rescuer accepts and navigates to the site.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card space-y-3 relative group hover:border-teal-500 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-extrabold text-lg">
              3
            </div>
            <h3 className="font-bold text-slate-900 text-base">Vet / NGO Handover</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Animal is secured safely and transferred to partner veterinary hospitals for wound treatment, hydration, or surgery.
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card space-y-3 relative group hover:border-pink-500 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center font-extrabold text-lg">
              4
            </div>
            <h3 className="font-bold text-slate-900 text-base">Recovery & Foster</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Track recovery progress on the live case timeline. Rescued animals are placed with foster families or listed for loving adoption.
            </p>
          </div>
        </div>
      </section>

      {/* Live Rescue Cases Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Live Triage Stream
            </h2>
            <p className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Active Community Rescue Cases
            </p>
          </div>
          <Link
            to="/map"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 px-3.5 py-2 rounded-xl border border-brand-200 transition-colors"
          >
            <span>Open Interactive Map</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reports.map((report) => (
            <div
              key={report.id}
              className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-card flex flex-col hover:shadow-elevated transition-shadow"
            >
              <div className="relative h-48 bg-slate-100">
                <img
                  src={report.imageURL}
                  alt={report.animalType}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3">
                  <SeverityBadge severity={report.severity} />
                </div>
                <div className="absolute bottom-3 left-3">
                  <StatusBadge status={report.status} />
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-bold text-slate-900 text-sm">
                      {report.animalType} • {report.condition}
                    </span>
                    <span>{timeAgo(report.createdAt)}</span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {report.description}
                  </p>

                  <div className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{report.address}</span>
                  </div>
                </div>

                <Link
                  to={`/cases/${report.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                >
                  <span>View Case & Timeline</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Community Impact Statistics */}
      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              Measurable Impact
            </h2>
            <p className="text-3xl font-extrabold tracking-tight">
              Protecting Vulnerable Lives Together
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-800">
              <div className="text-4xl font-extrabold text-emerald-400 mb-1">{totalReportsCount}+</div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Reports Logged</div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-800">
              <div className="text-4xl font-extrabold text-brand-400 mb-1">{rescuedAnimalsCount}</div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Animals Rescued</div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-800">
              <div className="text-4xl font-extrabold text-indigo-400 mb-1">{activeVolunteersCount}+</div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Verified Volunteers</div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-800">
              <div className="text-4xl font-extrabold text-amber-400 mb-1">{partnerOrgsCount}</div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Partner Hospitals & NGOs</div>
            </div>
          </div>
        </div>
      </section>

      {/* Foster & Adoption Showcase */}
      {adoptions.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-pink-600">
                Forever Homes
              </h2>
              <p className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Rescued Animals Ready For Adoption
              </p>
            </div>
            <Link
              to="/adoption"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-700 bg-pink-50 hover:bg-pink-100 px-3.5 py-2 rounded-xl border border-pink-200 transition-colors"
            >
              <span>Explore All Adoptions</span>
              <Heart className="w-3.5 h-3.5 fill-pink-600" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {adoptions.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-card flex flex-col"
              >
                <div className="h-48 relative bg-slate-100">
                  <img
                    src={item.photo}
                    alt={item.animalName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-bold text-slate-800">
                    {item.animalType} • {item.age}
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg">{item.animalName}</h3>
                    <p className="text-xs text-slate-500 font-medium mb-2">{item.breed}</p>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <Link
                    to="/adoption"
                    className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold transition-colors"
                  >
                    <span>Adopt or Foster</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Call To Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-brand-600 via-brand-700 to-teal-800 rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to help save an animal's life?
            </h2>
            <p className="text-sm text-brand-100 font-normal leading-relaxed">
              Join our network of verified volunteers, vet clinics, and civic responders. Your presence makes rescue possible.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
            <Link
              to="/report"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-slate-900 font-bold text-xs sm:text-sm hover:bg-slate-100 shadow-md transition-colors"
            >
              <AlertOctagon className="w-4 h-4 text-emergency-600" />
              <span>Report Animal</span>
            </Link>
            <Link
              to="/register?role=volunteer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-brand-800/80 hover:bg-brand-900 text-white font-bold text-xs sm:text-sm border border-brand-400/40 transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>Register as Volunteer</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
