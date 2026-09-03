import React, { useState } from 'react';
import { useNavigate, useSearchParams, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLES, NGO_SERVICES } from '../constants';
import {
  HeartHandshake,
  AlertOctagon,
  Lock,
  Mail,
  User,
  Phone,
  ArrowRight,
  ShieldCheck,
  Building2,
  CheckCircle,
  Loader2,
  Info,
} from 'lucide-react';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from?.pathname || location.state?.from || null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = await login(email, password);
      if (fromPath) {
        navigate(fromPath);
      } else if (user.role === ROLES.VOLUNTEER) {
        navigate('/volunteer/dashboard');
      } else if (user.role === ROLES.ADMIN) {
        navigate('/admin/dashboard');
      } else if (user.role === ROLES.VET || user.role === ROLES.NGO) {
        navigate('/ngo/dashboard');
      } else {
        navigate('/my-reports');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-6">
      <div className="text-center space-y-2">
        <img
          src="/logo.png"
          alt="ARM Logo"
          className="w-16 h-16 rounded-2xl object-contain mx-auto shadow-sm bg-white p-1 border border-slate-100"
        />
        <h1 className="text-2xl font-extrabold text-slate-900">Sign in to ARM</h1>
        <p className="text-xs text-slate-500">Report. Respond. Rescue.</p>
      </div>

      {fromPath && fromPath.includes('report') && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold rounded-2xl flex items-center gap-2.5">
          <Info className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Please sign in or register to submit an animal rescue report.</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-card space-y-4 text-xs">
        <div>
          <label className="block font-bold text-slate-700 mb-1">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. name@example.com"
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border rounded-xl"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border rounded-xl"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-md transition-all active:scale-95 disabled:opacity-50"
        >
          {loading ? 'Authenticating...' : 'Sign In'}
        </button>

        <div className="text-center pt-1">
          <p className="text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-600 font-bold hover:underline">
              Create an Account
            </Link>
          </p>
        </div>
      </form>

      {/* Test Credentials Reference Card */}
      <div className="bg-slate-900 text-slate-200 rounded-3xl p-5 border border-slate-800 shadow-md space-y-3 text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <span className="font-bold text-slate-100 flex items-center gap-1.5">
            🔑 Pre-configured Test Accounts
          </span>
          <span className="text-[10px] text-slate-400 font-mono">Password: password123</span>
        </div>
        <p className="text-[11px] text-slate-400">
          Click any account below to autofill its credentials:
        </p>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setEmail('admin@arm.rescue');
              setPassword('password123');
            }}
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-left transition-colors flex flex-col"
          >
            <span className="font-bold text-emerald-400">👑 Administrator</span>
            <span className="text-[10px] text-slate-400 truncate">admin@arm.rescue</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEmail('citizen@arm.rescue');
              setPassword('password123');
            }}
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-left transition-colors flex flex-col"
          >
            <span className="font-bold text-sky-400">👤 Citizen (Client)</span>
            <span className="text-[10px] text-slate-400 truncate">citizen@arm.rescue</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEmail('volunteer@arm.rescue');
              setPassword('password123');
            }}
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-left transition-colors flex flex-col"
          >
            <span className="font-bold text-amber-400">🦺 Volunteer</span>
            <span className="text-[10px] text-slate-400 truncate">volunteer@arm.rescue</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEmail('vet@arm.rescue');
              setPassword('password123');
            }}
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-left transition-colors flex flex-col"
          >
            <span className="font-bold text-teal-400">🏥 Vet / NGO</span>
            <span className="text-[10px] text-slate-400 truncate">vet@arm.rescue</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role')?.toUpperCase() || ROLES.CITIZEN;

  const [role, setRole] = useState(initialRole === ROLES.ADMIN ? ROLES.CITIZEN : initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [animalExperience, setAnimalExperience] = useState('');
  const [serviceRadius, setServiceRadius] = useState(10);
  const [orgType, setOrgType] = useState('Veterinary Clinic');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = await register({
        name,
        email,
        password,
        phone,
        role,
        animalExperience,
        serviceRadius,
        orgType,
      });

      if (user.role === ROLES.VOLUNTEER) navigate('/volunteer/dashboard');
      else if (user.role === ROLES.VET || user.role === ROLES.NGO) navigate('/ngo/dashboard');
      else navigate('/my-reports');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12 space-y-6">
      <div className="text-center space-y-2">
        <img
          src="/logo.png"
          alt="ARM Logo"
          className="w-16 h-16 rounded-2xl object-contain mx-auto shadow-sm bg-white p-1 border border-slate-100"
        />
        <h1 className="text-2xl font-extrabold text-slate-900">Join the Rescue Mission</h1>
        <p className="text-xs text-slate-500">Select your role to get started with the ARM network.</p>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl">
          {error}
        </div>
      )}

      {/* Role Selection Tabs */}
      <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1.5 rounded-2xl">
        <button
          type="button"
          onClick={() => setRole(ROLES.CITIZEN)}
          className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
            role === ROLES.CITIZEN ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
          }`}
        >
          Citizen
        </button>
        <button
          type="button"
          onClick={() => setRole(ROLES.VOLUNTEER)}
          className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
            role === ROLES.VOLUNTEER ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
          }`}
        >
          Volunteer
        </button>
        <button
          type="button"
          onClick={() => setRole(ROLES.NGO)}
          className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
            role === ROLES.NGO || role === ROLES.VET ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
          }`}
        >
          Vet / NGO
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-card space-y-4 text-xs">
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            {role === ROLES.NGO || role === ROLES.VET ? 'Organization / Clinic Name' : 'Full Name'}
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl"
          />
        </div>

        {/* Volunteer specific fields */}
        {role === ROLES.VOLUNTEER && (
          <div className="p-4 bg-brand-50/50 rounded-2xl border border-brand-100 space-y-3">
            <h4 className="font-bold text-brand-900">Volunteer Details</h4>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Animal Handling Experience</label>
              <textarea
                rows={2}
                placeholder="e.g. 3 years fostering dogs, bird handling training..."
                value={animalExperience}
                onChange={(e) => setAnimalExperience(e.target.value)}
                className="w-full px-3 py-2 bg-white border rounded-xl resize-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Service Radius (km)</label>
              <input
                type="number"
                min="1"
                max="50"
                value={serviceRadius}
                onChange={(e) => setServiceRadius(e.target.value)}
                className="w-full px-3 py-2 bg-white border rounded-xl"
              />
            </div>
          </div>
        )}

        {/* Vet/NGO specific fields */}
        {(role === ROLES.NGO || role === ROLES.VET) && (
          <div className="p-4 bg-teal-50/50 rounded-2xl border border-teal-100 space-y-3">
            <h4 className="font-bold text-teal-900">Organization Type</h4>
            <select
              value={orgType}
              onChange={(e) => setOrgType(e.target.value)}
              className="w-full px-3 py-2 bg-white border rounded-xl"
            >
              <option value="Veterinary Clinic">Veterinary Hospital / Clinic</option>
              <option value="Animal Shelter">Animal Shelter & Sanctuary</option>
              <option value="Animal Welfare NGO">Animal Welfare NGO</option>
            </select>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-md transition-all active:scale-95 disabled:opacity-50"
        >
          {loading ? 'Registering Account...' : 'Complete Registration'}
        </button>

        <div className="text-center pt-2">
          <p className="text-slate-500">
            Already registered?{' '}
            <Link to="/login" className="text-brand-600 font-bold hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
