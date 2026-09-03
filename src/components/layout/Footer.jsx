import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, PhoneCall, Mail, MapPin, Shield, Heart } from 'lucide-react';
import { SAFETY_DISCLAIMER } from '../../constants';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-800">
          {/* Brand Info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="ARM Logo"
                className="w-9 h-9 rounded-xl object-contain bg-white p-0.5 shadow-sm"
              />
              <span className="text-xl font-bold text-white tracking-tight">ARM</span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Animal Rescue Mission: A humanitarian coordination platform bridging Citizens, Rescuers, and Veterinary organizations.
            </p>
            <div className="text-xs text-brand-400 font-semibold tracking-wide">
              "Report. Respond. Rescue."
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100">
              Platform
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/report" className="hover:text-white transition-colors">
                  Report Animal in Distress
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-white transition-colors">
                  Live Rescue Map
                </Link>
              </li>
              <li>
                <Link to="/adoption" className="hover:text-white transition-colors">
                  Foster & Adoption
                </Link>
              </li>
              <li>
                <Link to="/register?role=volunteer" className="hover:text-white transition-colors">
                  Become a Volunteer
                </Link>
              </li>
            </ul>
          </div>

          {/* Emergency Helplines */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100">
              Emergency Helplines
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>National Distress: <strong className="text-white">1962</strong></span>
              </li>
              <li className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>ARM Emergency: <strong className="text-white">+91 80 2222 2222</strong></span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>dispatch@arm.rescue</span>
              </li>
            </ul>
          </div>

          {/* Safety Notice */}
          <div className="space-y-2.5 bg-slate-800/60 p-4 rounded-xl border border-slate-800">
            <div className="flex items-center gap-1.5 text-amber-400 font-semibold text-xs">
              <Shield className="w-4 h-4 shrink-0" />
              <span>Civic Safety Advisory</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {SAFETY_DISCLAIMER}
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div>
            &copy; {new Date().getFullYear()} ARM – Animal Rescue Mission. Community-Driven Welfare.
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            <span>Built with care for animals everywhere</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          </div>
        </div>
      </div>
    </footer>
  );
}
