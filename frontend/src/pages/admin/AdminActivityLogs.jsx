import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_PATHS } from '@utils/config';
import useAdminStore from '@stores/admin-store';
import { 
  FiSearch, FiActivity, FiChevronLeft, FiChevronRight, 
  FiClock, FiUser, FiSliders, FiDatabase, FiCalendar 
} from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AdminActivityLogs() {
  const { accessToken, admin } = useAdminStore();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filter State
  const [adminNameSearch, setAdminNameSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('All');
  const [entityFilter, setEntityFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = {
        page: currentPage,
        limit
      };

      if (adminNameSearch.trim()) params.admin = adminNameSearch.trim();
      if (actionFilter !== 'All') params.actionType = actionFilter;
      if (entityFilter !== 'All') params.entityType = entityFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await axios.get(API_PATHS.B2B_ACTIVITY_LOGS || `/api/v1/dashboard/b2b-activity-logs`, {
        params,
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (res.data?.success) {
        setLogs(res.data.data || []);
        if (res.data.pagination) {
          setTotalPages(res.data.pagination.totalPages || 1);
        }
      }
    } catch (err) {
      console.error('Failed to fetch activity logs:', err);
      if (err.response?.status === 403) {
        setError('Access Denied: You do not have Super Admin permissions to view these audit logs.');
      } else {
        setError('Failed to load activity logs. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [accessToken, currentPage, adminNameSearch, actionFilter, entityFilter, startDate, endDate]);

  useEffect(() => {
    if (admin?.role === 'super_admin') {
      fetchLogs();
    } else {
      setLoading(false);
      setError('Access Denied: Super Admin role required.');
    }
  }, [fetchLogs, admin]);

  const handleResetFilters = () => {
    setAdminNameSearch('');
    setActionFilter('All');
    setEntityFilter('All');
    setStartDate('');
    setEndDate('');
    setCurrentPage(1);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getActionBadge = (action) => {
    switch (action?.toLowerCase()) {
      case 'create':
        return <span className="px-2.5 py-1 rounded-full text-sm font-bold bg-green-50 border border-green-200 text-green-700 uppercase">Create</span>;
      case 'update':
        return <span className="px-2.5 py-1 rounded-full text-sm font-bold bg-blue-50 border border-blue-200 text-blue-700 uppercase">Update</span>;
      case 'delete':
        return <span className="px-2.5 py-1 rounded-full text-sm font-bold bg-red-50 border border-red-200 text-red-700 uppercase">Delete</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-sm font-bold bg-slate-50 border border-slate-200 text-slate-700 uppercase">{action}</span>;
    }
  };

  const getEntityBadge = (entity) => {
    switch (entity?.toLowerCase()) {
      case 'listing':
        return <span className="px-2 py-0.5 rounded bg-teal-50 border border-teal-150 text-teal-800 text-[10px] font-bold uppercase tracking-wider">Listing</span>;
      case 'lead':
        return <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-150 text-amber-800 text-[10px] font-bold uppercase tracking-wider">Lead</span>;
      default:
        return <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-655 text-[10px] font-bold uppercase tracking-wider">{entity}</span>;
    }
  };

  if (admin?.role !== 'super_admin') {
    return (
      <div className="p-8 bg-gray-50 min-h-screen font-sans flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-red-150 text-center shadow-md">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl">
            ⚠️
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Restricted Access</h2>
          <p className="text-sm text-gray-500 mb-6 leading-relaxed">
            This module is reserved for Super Administrator audits only. Standard administrative credentials do not have viewing privileges.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen font-sans max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <FiActivity className="text-teal-700" /> Admin Activity Audit Logs
          </h1>
          <p className="text-gray-500 text-sm mt-1">Super Admin dashboard tracking back-office updates, content creation, and lead processes.</p>
        </div>
      </div>

      {/* Filters Card */}
      <div className="bg-white rounded-2xl border border-gray-150 shadow-sm p-5 mb-6">
        <div className="flex items-center gap-2 mb-4 text-slate-700 font-bold text-sm">
          <FiSliders /> Filter Settings
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Search Admin */}
          <div>
            <label className="block text-sm font-bold text-gray-400 uppercase mb-1.5">Admin Name</label>
            <div className="flex items-center border border-gray-200 rounded-xl px-3 py-2 bg-slate-50">
              <FiSearch className="text-gray-400 mr-2" />
              <input
                type="text"
                placeholder="Search administrator..."
                value={adminNameSearch}
                onChange={(e) => { setAdminNameSearch(e.target.value); setCurrentPage(1); }}
                className="bg-transparent outline-none text-sm text-slate-655 w-full"
              />
            </div>
          </div>

          {/* Action Filter */}
          <div>
            <label className="block text-sm font-bold text-gray-400 uppercase mb-1.5">Action Type</label>
            <select
              value={actionFilter}
              onChange={(e) => { setActionFilter(e.target.value); setCurrentPage(1); }}
              className="select select-sm select-bordered w-full h-10 rounded-xl text-sm bg-slate-50 text-slate-655 focus:outline-none"
            >
              <option value="All">All Actions</option>
              <option value="create">Create</option>
              <option value="update">Update</option>
              <option value="delete">Delete</option>
            </select>
          </div>

          {/* Entity Type Filter */}
          <div>
            <label className="block text-sm font-bold text-gray-400 uppercase mb-1.5">Entity Type</label>
            <select
              value={entityFilter}
              onChange={(e) => { setEntityFilter(e.target.value); setCurrentPage(1); }}
              className="select select-sm select-bordered w-full h-10 rounded-xl text-sm bg-slate-50 text-slate-655 focus:outline-none"
            >
              <option value="All">All Entities</option>
              <option value="listing">Listing</option>
              <option value="lead">Lead</option>
              <option value="user">User</option>
              <option value="partner">Partner</option>
              <option value="admin">Admin</option>
              <option value="subscription_plan">Subscription Plan</option>
              <option value="coupon">Coupon</option>
              <option value="addon">AddOn</option>
              <option value="hero_cms">Hero CMS</option>
              <option value="featured_destination">Featured Destination</option>
            </select>
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-sm font-bold text-gray-400 uppercase mb-1.5">From Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => { setStartDate(e.target.value); setCurrentPage(1); }}
              className="input input-sm input-bordered w-full h-10 rounded-xl text-sm bg-slate-50 text-slate-655 focus:outline-none"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-sm font-bold text-gray-400 uppercase mb-1.5">To Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => { setEndDate(e.target.value); setCurrentPage(1); }}
              className="input input-sm input-bordered w-full h-10 rounded-xl text-sm bg-slate-50 text-slate-655 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-100">
          <button
            onClick={handleResetFilters}
            className="btn btn-xs bg-slate-100 hover:bg-slate-200 text-slate-700 border-none rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            Clear Filters
          </button>
          <button
            onClick={fetchLogs}
            className="btn btn-xs bg-teal-700 hover:bg-teal-800 text-white border-none rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            Search Logs
          </button>
        </div>
      </div>

      {/* Logs Table Card */}
      <div className="bg-white rounded-2xl border border-gray-150 shadow-sm p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-sm font-bold text-gray-400 uppercase tracking-wider">
                <th className="pb-3 px-2 font-semibold">Timestamp</th>
                <th className="pb-3 px-2 font-semibold">Admin Account</th>
                <th className="pb-3 px-2 font-semibold">Action</th>
                <th className="pb-3 px-2 font-semibold">Module / Entity</th>
                <th className="pb-3 px-2 font-semibold">Network IP / UA</th>
                <th className="pb-3 px-2 font-semibold">Metadata Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400">
                    <span className="loading loading-spinner text-teal-700 mb-2"></span>
                    <p className="text-sm font-medium">Fetching administrative audit trail...</p>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-red-500 text-sm font-semibold">{error}</td>
                </tr>
              ) : logs.length > 0 ? (
                logs.map((log) => (
                  <tr key={log._id} className="border-b border-slate-50 hover:bg-slate-50/50 text-left text-sm text-slate-655">
                    <td className="py-3.5 px-2 font-medium text-slate-500 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <FiClock className="text-teal-700 text-sm" />
                        {formatDate(log.createdAt)}
                      </div>
                    </td>
                    <td className="py-3.5 px-2 font-semibold text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <FiUser className="text-slate-400 text-sm" />
                        <div>
                          <p>{log.adminId?.adminname || log.metadata?.adminName || log.adminId?.name || 'System'}</p>
                          <p className="text-[10px] text-gray-400 font-normal">{log.adminId?.email || log.metadata?.adminEmail || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-2">{getActionBadge(log.action)}</td>
                    <td className="py-3.5 px-2">
                      <div className="flex flex-col gap-1">
                        <span className="px-1.5 py-0.5 text-[9px] font-bold bg-slate-100 border border-slate-200 text-slate-700 uppercase tracking-wider rounded w-max">
                          {log.module || "listing"}
                        </span>
                        {log.entityType && getEntityBadge(log.entityType)}
                        {log.entityId && (
                          <span className="text-[10px] text-gray-400 font-mono select-all">
                            ID: {log.entityId}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-2">
                      <div className="flex flex-col gap-0.5">
                        <p className="font-semibold text-slate-700 font-mono text-[10px]">{log.ipAddress || '—'}</p>
                        <p className="text-[10px] text-gray-400 max-w-[150px] truncate" title={log.userAgent}>
                          {log.userAgent || '—'}
                        </p>
                      </div>
                    </td>
                    <td className="py-3.5 px-2 max-w-[280px]">
                      <div className="bg-slate-50/80 border border-slate-100 p-2 rounded-xl max-h-[80px] overflow-y-auto font-mono text-[10px] text-slate-500 select-all scrollbar-thin">
                        {log.metadata && Object.keys(log.metadata).length > 0 ? (
                          <pre className="whitespace-pre-wrap leading-normal font-sans text-slate-500">
                            {JSON.stringify(log.metadata, null, 2)}
                          </pre>
                        ) : (
                          <span className="italic text-slate-400">No additional metadata</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-500 font-medium">
                    <span className="text-3xl block mb-2">🔍</span>
                    No administrative audit logs found matching criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6 pt-4 border-t border-slate-100">
            <button 
              className="btn btn-sm btn-ghost rounded-full cursor-pointer" 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))} 
              disabled={currentPage === 1 || loading}
            >
              <FiChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
              <button 
                key={n}
                onClick={() => setCurrentPage(n)}
                disabled={loading}
                className={`btn btn-sm rounded-full w-8 h-8 p-0 text-sm font-semibold cursor-pointer ${
                  currentPage === n ? 'bg-teal-700 text-white border-none' : 'btn-ghost text-slate-655'
                }`}
              >
                {n}
              </button>
            ))}
            <button 
              className="btn btn-sm btn-ghost rounded-full cursor-pointer" 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} 
              disabled={currentPage === totalPages || loading}
            >
              <FiChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
