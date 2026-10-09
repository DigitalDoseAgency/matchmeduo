import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line
} from 'recharts';
import {
  FiCheckCircle, FiAlertTriangle, FiActivity, FiLayers, FiUsers,
  FiTrendingUp, FiSettings, FiCheck, FiRefreshCw, FiExternalLink, FiClock
} from 'react-icons/fi';
import { API_PATHS } from '@utils/config';
import useAdminStore from '@stores/admin-store';
import toast from 'react-hot-toast';

const COLORS = ['#0f4d54', '#1f7078', '#2a8b96', '#e67e22', '#e74c3c', '#f39c12'];
const HEALTH_COLORS = {
  Excellent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  Good: 'text-teal-700 bg-teal-50 border-teal-200',
  Fair: 'text-amber-700 bg-amber-50 border-amber-200',
  Poor: 'text-red-700 bg-red-50 border-red-200'
};

export default function Operations() {
  const { accessToken } = useAdminStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState(null);

  const fetchOperations = async (showToast = false) => {
    try {
      if (showToast) setRefreshing(true);
      const res = await axios.get(API_PATHS.DASHBOARD.OPERATIONS, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (res.data?.success && res.data?.data) {
        setData(res.data.data);
        if (showToast) toast.success('Operations command center refreshed!');
      }
    } catch (err) {
      console.error('Failed to load operations metrics', err);
      setError('Failed to fetch operations command center data. Please check your connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOperations();
  }, [accessToken]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 font-sans">
        <span className="loading loading-spinner loading-lg text-teal-700"></span>
        <p className="text-gray-500 text-sm mt-4 font-semibold">Loading operations command center...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen font-sans">
        <div className="max-w-md mx-auto bg-white border border-red-200 rounded-2xl p-6 text-center shadow-sm">
          <p className="text-red-500 text-sm font-semibold mb-4">{error || 'Something went wrong.'}</p>
          <button onClick={() => fetchOperations(true)} className="btn bg-teal-700 text-white border-none px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer">
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const { listings, leads, performance, health, activeAlerts, recommendations, charts, activityLogs } = data;

  return (
    <div className="p-6 bg-[#f7fafb] min-h-screen font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0f4d54] flex items-center gap-2">
            <FiSettings className="animate-spin-slow text-[#236b72]" /> Operations Command Center
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">Automated health audits, alert engines, dynamic recommendations, and administrative trails.</p>
        </div>
        <button
          onClick={() => fetchOperations(true)}
          disabled={refreshing}
          className="btn bg-white hover:bg-slate-50 text-teal-800 border border-[#c6d7db] px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-2 shadow-sm transition-all disabled:opacity-50"
        >
          <FiRefreshCw className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh Audits'}
        </button>
      </div>

      {/* Dashboard Summary Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
        {/* Marketplace Health Card */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-24 h-24 rounded-full bg-teal-50 opacity-40"></div>
          <div>
            <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">Marketplace Health Score</span>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-5xl font-extrabold text-teal-800 tracking-tight">{health.score}</span>
              <span className="text-gray-400 text-sm">/ 100</span>
            </div>
          </div>
          <div className="mt-4">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${HEALTH_COLORS[health.rating] || HEALTH_COLORS.Poor}`}>
              <FiCheckCircle className="text-sm shrink-0" />
              Rating: {health.rating}
            </span>
            <p className="text-gray-400 text-[10px] mt-2 leading-relaxed">Calculated from quality, response delays, and conversion ratios.</p>
          </div>
        </div>

        {/* Listings Status Widget */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">Listings Portfolio</span>
            <div className="p-2.5 bg-teal-50 rounded-xl text-teal-800"><FiLayers className="w-5 h-5" /></div>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
            <div>
              <p className="text-xl font-extrabold text-slate-800">{listings.total}</p>
              <p className="text-[10px] text-gray-400 font-semibold uppercase">Total Listed</p>
            </div>
            <div>
              <p className="text-xl font-extrabold text-green-600">{listings.published}</p>
              <p className="text-[10px] text-gray-400 font-semibold uppercase">Published</p>
            </div>
            <div>
              <p className="text-xl font-extrabold text-amber-500">{listings.pendingReview}</p>
              <p className="text-[10px] text-gray-400 font-semibold uppercase">In Review</p>
            </div>
            <div>
              <p className="text-xl font-extrabold text-amber-600">{listings.paused}</p>
              <p className="text-[10px] text-gray-400 font-semibold uppercase">Paused</p>
            </div>
          </div>
        </div>

        {/* Leads Pipeline Widget */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">Leads Pipeline</span>
            <div className="p-2.5 bg-teal-50 rounded-xl text-teal-800"><FiUsers className="w-5 h-5" /></div>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5 text-xs">
            <div>
              <p className="text-lg font-extrabold text-slate-800">{leads.total}</p>
              <p className="text-[9px] text-gray-400 font-semibold uppercase">Total</p>
            </div>
            <div>
              <p className="text-lg font-extrabold text-blue-600">{leads.new}</p>
              <p className="text-[9px] text-gray-400 font-semibold uppercase">New</p>
            </div>
            <div>
              <p className="text-lg font-extrabold text-amber-600">{leads.contacted}</p>
              <p className="text-[9px] text-gray-400 font-semibold uppercase">Contacted</p>
            </div>
            <div>
              <p className="text-lg font-extrabold text-emerald-600">{leads.closed}</p>
              <p className="text-[9px] text-gray-400 font-semibold uppercase">Closed</p>
            </div>
            <div>
              <p className="text-lg font-extrabold text-red-500">{leads.rejected}</p>
              <p className="text-[9px] text-gray-400 font-semibold uppercase">Rejected</p>
            </div>
          </div>
        </div>

        {/* Views / Conversion Widget */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">Views & Traffic</span>
            <div className="p-2.5 bg-teal-50 rounded-xl text-teal-800"><FiActivity className="w-5 h-5" /></div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-extrabold text-slate-800">{performance.views.toLocaleString()}</p>
            <p className="text-[10px] text-gray-400 font-semibold uppercase">Cumulative Views ({performance.uniqueViews.toLocaleString()} Unique)</p>
            <div className="mt-2 flex items-center justify-between border-t border-slate-50 pt-2 text-xs">
              <span className="text-gray-400">Pipeline Conversion</span>
              <span className="text-teal-700 font-bold bg-teal-50 px-2 py-0.5 rounded-md">{performance.conversionRate}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Dynamic Recommendations Engine */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm lg:col-span-1">
          <h2 className="text-base font-bold text-gray-800 flex items-center gap-2 mb-1">
            <FiCheckCircle className="text-teal-700 text-lg" /> Operational Recommendations
          </h2>
          <p className="text-xs text-gray-400 mb-4">Live marketplace directives generated from alert statuses and conversion metrics.</p>
          <div className="space-y-3.5">
            {recommendations.length > 0 ? (
              recommendations.map((rec, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100/50">
                  <span className="text-teal-700 text-sm mt-0.5">⚡</span>
                  <p className="text-xs text-slate-700 font-semibold leading-relaxed">{rec}</p>
                </div>
              ))
            ) : (
              <div className="text-center py-6">
                <p className="text-xs text-gray-400 italic">No operations recommendations available. Health index is optimal!</p>
              </div>
            )}
          </div>
        </div>

        {/* Operational System Alerts */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm lg:col-span-2">
          <h2 className="text-base font-bold text-gray-800 flex items-center gap-2 mb-1">
            <FiAlertTriangle className="text-amber-500 text-lg" /> Active Marketplace Alerts
          </h2>
          <p className="text-xs text-gray-400 mb-4">Unresolved listing bottlenecks, stale inquiry workflows, and data completeness warnings.</p>
          
          <div className="overflow-y-auto max-h-[300px] border border-gray-50 rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-gray-100 text-gray-400">
                <tr>
                  <th className="py-2.5 px-3 font-bold">Type</th>
                  <th className="py-2.5 px-3 font-bold">Details</th>
                  <th className="py-2.5 px-3 font-bold">Asset Target</th>
                  <th className="py-2.5 px-3 font-bold">Logged At</th>
                </tr>
              </thead>
              <tbody>
                {activeAlerts.length > 0 ? (
                  activeAlerts.map((alert) => (
                    <tr key={alert._id} className="border-b border-gray-50 hover:bg-slate-50/50">
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                          alert.type.includes('stale') || alert.type.includes('unworked')
                            ? 'bg-amber-100 text-amber-700'
                            : alert.type.includes('low') || alert.type.includes('no_')
                            ? 'bg-red-100 text-red-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {alert.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-700 font-medium leading-relaxed">{alert.message}</td>
                      <td className="py-3 px-3 text-gray-400 font-semibold font-sans">
                        {alert.listingId ? `Listing: ${alert.listingId.overview}` : `Lead: ${alert.leadId?.fullName || 'Guest'}`}
                      </td>
                      <td className="py-3 px-3 text-gray-400 shrink-0 font-sans">{new Date(alert.createdAt).toLocaleString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="text-center py-10 text-gray-400 italic">No active system alerts detected. Everything is working correctly!</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Alerts by Type Pie Chart */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <h2 className="text-base font-bold text-gray-800 mb-4">System Alerts breakdown</h2>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.alertsByType.filter(d => d.value > 0)}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {charts.alertsByType.filter(d => d.value > 0).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
            {charts.alertsByType.reduce((sum, a) => sum + a.value, 0) === 0 && (
              <p className="text-center text-xs text-gray-400 italic -mt-24">No alerts data to display.</p>
            )}
          </div>
        </div>

        {/* Lead Aging Buckets Chart */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <h2 className="text-base font-bold text-gray-800 mb-4">Lead Response aging</h2>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.leadAging}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f5" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#1f7078" radius={[8, 8, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Marketplace Health Trend */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm md:col-span-2">
          <h2 className="text-base font-bold text-gray-800 mb-4">Operational Conversion trends</h2>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.healthTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f5" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis unit="%" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Line type="monotone" name="Conversion Rate" dataKey="score" stroke="#0f4d54" strokeWidth={3} dot={{ strokeWidth: 2, r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Admin Audit Trail Trail Log */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
        <div className="mb-4">
          <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
            <FiClock className="text-teal-700 text-lg" /> Administrative Audit Trail
          </h2>
          <p className="text-xs text-gray-400 mt-1 font-sans">Full command log capturing updates, featured setting mutations, and lead changes in the database.</p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-50">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b border-gray-100 text-gray-400">
              <tr>
                <th className="py-3 px-4 font-bold">Admin</th>
                <th className="py-3 px-4 font-bold">Action</th>
                <th className="py-3 px-4 font-bold">Entity Type</th>
                <th className="py-3 px-4 font-bold">Metadata / Changed State</th>
                <th className="py-3 px-4 font-bold">Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {activityLogs.length > 0 ? (
                activityLogs.map((log) => (
                  <tr key={log._id} className="border-b border-gray-50 hover:bg-slate-50/50">
                    <td className="py-3.5 px-4 font-semibold text-teal-800">{log.adminId?.adminname || log.metadata?.adminName || log.adminId?.name || log.adminId?.email || 'System Automator'}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.action.includes('delete')
                          ? 'bg-red-50 text-red-600 border border-red-100'
                          : log.action.includes('create')
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                          : 'bg-blue-50 text-blue-600 border border-blue-100'
                      }`}>
                        {log.action.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 capitalize font-semibold text-gray-400">{log.entityType}</td>
                    <td className="py-3.5 px-4 text-slate-700 max-w-sm truncate" title={JSON.stringify(log.metadata)}>
                      {log.metadata?.overview || log.metadata?.fullName || '—'} 
                      {log.metadata?.newStatus && (
                        <span className="text-gray-400 font-sans ml-1">({log.metadata.previousStatus} ➔ {log.metadata.newStatus})</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-gray-400 font-sans">{new Date(log.createdAt).toLocaleString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-400 italic">No activity logs recorded yet. Action audit triggers will record changes.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
