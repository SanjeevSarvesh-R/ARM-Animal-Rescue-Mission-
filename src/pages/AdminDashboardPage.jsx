import React, { useState, useEffect } from 'react';
import { subscribeToReports } from '../services/firebase/reportService';
import { getMockUsers, updateMockUser } from '../services/mock/mockStorage';
import { calculateAdminMetrics } from '../services/admin/analyticsService';
import StatusBadge from '../components/common/StatusBadge';
import SeverityBadge from '../components/common/SeverityBadge';
import { timeAgo } from '../utils/formatters';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import {
  ShieldCheck,
  Users,
  Activity,
  AlertOctagon,
  Clock,
  CheckCircle2,
  Building2,
  Check,
  X,
  Eye,
  TrendingUp,
  PieChart as PieIcon,
  BarChart3,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('analytics'); // 'analytics', 'verifications', 'reports', 'users'

  useEffect(() => {
    const unsub = subscribeToReports((data) => {
      setReports(data);
    });
    setUsers(getMockUsers());
    return () => unsub();
  }, []);

  const metrics = calculateAdminMetrics(reports, users);

  const pendingUsers = users.filter((u) => !u.verified && u.role !== 'CITIZEN');

  const handleVerifyUser = (userId, approve = true) => {
    updateMockUser(userId, { verified: approve });
    setUsers(getMockUsers());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Administrator Command Hub
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-xs font-bold">
              SUPERADMIN
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time analytics, user verification clearance, and civic dispatch governance.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'analytics' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            Analytics
          </button>
          <button
            onClick={() => setActiveTab('verifications')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'verifications' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            <span>Verifications</span>
            {pendingUsers.length > 0 && (
              <span className="w-4 h-4 bg-amber-500 text-white rounded-full text-[10px] flex items-center justify-center">
                {pendingUsers.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'reports' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            All Reports ({reports.length})
          </button>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-card">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Total Reports
          </span>
          <div className="text-2xl font-extrabold text-slate-900">{metrics.totalReports}</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-card">
          <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block mb-1">
            Active Cases
          </span>
          <div className="text-2xl font-extrabold text-amber-600">{metrics.activeCases}</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-card">
          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block mb-1">
            Rescued Animals
          </span>
          <div className="text-2xl font-extrabold text-emerald-600">{metrics.rescuedAnimals}</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-card">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Closed Cases
          </span>
          <div className="text-2xl font-extrabold text-slate-700">{metrics.closedCases}</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-card">
          <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider block mb-1">
            Volunteers
          </span>
          <div className="text-2xl font-extrabold text-indigo-700">{metrics.verifiedVolunteers}</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-card">
          <span className="text-[11px] font-bold text-teal-600 uppercase tracking-wider block mb-1">
            Avg. Response
          </span>
          <div className="text-2xl font-extrabold text-teal-700 font-mono">
            {metrics.avgResponseTimeMinutes}m
          </div>
        </div>
      </div>

      {/* Main Tab Views */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Reports by Animal Type */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-brand-600" />
                  <span>Reports by Animal Species</span>
                </h3>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.animalTypeChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Reports by Severity Breakdown */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <PieIcon className="w-4 h-4 text-rose-600" />
                  <span>Severity Distribution (Triage)</span>
                </h3>
              </div>
              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={metrics.severityChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      innerRadius={45}
                      paddingAngle={4}
                    >
                      {metrics.severityChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-4 text-xs font-semibold text-slate-600">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>Critical</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>High</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>Medium</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>Low</span>
              </div>
            </div>
          </div>

          {/* Weekly Report Trend */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-600" />
                <span>Weekly Incident Volume Trends</span>
              </h3>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics.timelineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="reports" stroke="#6366f1" fillOpacity={1} fill="url(#colorReports)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Verifications Tab */}
      {activeTab === 'verifications' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-card space-y-4">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand-600" />
            <span>Pending Responder & Facility Verifications</span>
          </h3>

          {pendingUsers.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {pendingUsers.map((pUser) => (
                <div key={pUser.id} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {pUser.profileImage ? (
                      <img src={pUser.profileImage} alt="" className="w-12 h-12 rounded-full object-cover border" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600">
                        {pUser.name[0]}
                      </div>
                    )}
                    <div>
                      <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        <span>{pUser.name}</span>
                        <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 bg-slate-100 text-slate-700 rounded">
                          {pUser.role}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">{pUser.email} • {pUser.phone}</p>
                      {pUser.animalExperience && (
                        <p className="text-xs text-slate-600 mt-1 italic">"{pUser.animalExperience}"</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      onClick={() => handleVerifyUser(pUser.id, false)}
                      className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleVerifyUser(pUser.id, true)}
                      className="px-4 py-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve & Verify</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-slate-400">
              No pending user or organization verifications in queue.
            </div>
          )}
        </div>
      )}

      {/* Reports List Tab */}
      {activeTab === 'reports' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-card space-y-4">
          <h3 className="font-bold text-slate-900 text-base">All Community Reports</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-3">Case</th>
                  <th className="py-3 px-3">Species</th>
                  <th className="py-3 px-3">Severity</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Reporter</th>
                  <th className="py-3 px-3">Reported</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">#{r.id}</td>
                    <td className="py-3 px-3 font-semibold text-slate-800">{r.animalType}</td>
                    <td className="py-3 px-3"><SeverityBadge severity={r.severity} /></td>
                    <td className="py-3 px-3"><StatusBadge status={r.status} /></td>
                    <td className="py-3 px-3 text-slate-600">{r.reporterName}</td>
                    <td className="py-3 px-3 text-slate-400">{timeAgo(r.createdAt)}</td>
                    <td className="py-3 px-3 text-right">
                      <Link
                        to={`/cases/${r.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Inspect</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
