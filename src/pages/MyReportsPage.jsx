import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { subscribeToReports } from '../services/firebase/reportService';
import StatusBadge from '../components/common/StatusBadge';
import SeverityBadge from '../components/common/SeverityBadge';
import { formatDateTime, timeAgo } from '../utils/formatters';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  MapPin,
  ChevronRight,
} from 'lucide-react';

export default function MyReportsPage() {
  const { currentUser } = useAuth();
  const [allReports, setAllReports] = useState([]);

  useEffect(() => {
    const unsub = subscribeToReports((data) => {
      setAllReports(data);
    });
    return () => unsub();
  }, []);

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-600 flex items-center justify-center mx-auto">
          <FileText className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Sign in to View Your Reports</h2>
        <p className="text-xs text-slate-500">
          Sign in with your registered account to view and track all animal rescue reports you have submitted.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link to="/login" className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-sm">
            Sign In
          </Link>
          <Link to="/register" className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl">
            Register
          </Link>
        </div>
      </div>
    );
  }

  // Filter reports submitted by current authenticated user
  const myReports = allReports.filter(
    (r) => r.reporterId === currentUser.id || r.reporterName === currentUser.name
  );

  const totalCount = myReports.length;
  const activeCount = myReports.filter(
    (r) => !['CLOSED', 'RESCUED', 'ADOPTION'].includes(r.status)
  ).length;
  const rescuedCount = myReports.filter((r) =>
    ['RESCUED', 'VET_OR_NGO_HANDOVER', 'RECOVERY', 'FOSTER', 'ADOPTION'].includes(r.status)
  ).length;
  const closedCount = myReports.filter((r) => r.status === 'CLOSED').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <FileText className="w-7 h-7 text-brand-600" />
            <span>My Submitted Reports</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Track real-time progress, volunteer responses, and veterinary updates for your reports.
          </p>
        </div>

        <Link
          to="/report"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emergency-600 hover:bg-emergency-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Animal Report</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-card">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Total Reports</span>
            <FileText className="w-4 h-4 text-brand-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{totalCount}</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-card">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Active In Progress</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-amber-600">{activeCount}</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-card">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Rescued & Safe</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-600">{rescuedCount}</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-card">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Closed Cases</span>
            <CheckCircle2 className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-700">{closedCount}</div>
        </div>
      </div>

      {/* Reports List */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Reported Cases ({myReports.length})
        </h2>

        {myReports.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myReports.map((report) => (
              <Link
                key={report.id}
                to={`/cases/${report.id}`}
                className="bg-white rounded-2xl p-4 border border-slate-200 shadow-card hover:border-brand-500 hover:shadow-elevated transition-all flex flex-col sm:flex-row gap-4"
              >
                {/* Animal Thumbnail */}
                <div className="w-full sm:w-32 h-32 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <img
                    src={report.imageURL}
                    alt={report.animalType}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between space-y-2">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="font-bold text-slate-900 text-base">
                        {report.animalType} ({report.condition})
                      </h3>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <SeverityBadge severity={report.severity} />
                      <StatusBadge status={report.status} />
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                      {report.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-1 truncate max-w-[180px]">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{report.address}</span>
                    </div>
                    <span className="shrink-0">{timeAgo(report.createdAt)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
            <AlertCircle className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="font-bold text-slate-700">No Reports Logged Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Whenever you spot an animal that needs medical attention, shelter, or rescue, report it here.
            </p>
            <Link
              to="/report"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Report Animal Now</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
