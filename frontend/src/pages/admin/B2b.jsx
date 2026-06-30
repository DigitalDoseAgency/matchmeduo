import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { FiEye, FiEdit2, FiTrash2, FiSearch, FiChevronLeft, FiChevronRight, FiUserPlus } from 'react-icons/fi';
import axios from 'axios';
import { API_PATHS } from '@utils/config';
import useAdminStore from '@stores/admin-store';

const CATEGORY_MAP = {
  travel: { name: 'Travel Packages', color: '#F5C97A' },
  hotel: { name: 'Hotel Deals', color: '#7FB3D3' },
  restaurant: { name: 'Food & Dining', color: '#F4A0A0' },
  activity: { name: 'Activities', color: '#82C9B0' }
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const StatIcon = ({ index }) => {
  const icons = [
    <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-teal-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a4 4 0 00-5-3.87M9 20H4v-2a4 4 0 015-3.87M12 12a4 4 0 100-8 4 4 0 000 8z" /></svg>,
    <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-teal-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 21V7l9-4 9 4v14M9 21v-6h6v6" /></svg>,
    <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-teal-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 010 5.656M10.172 10.172a4 4 0 000 5.656M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-teal-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>,
  ];
  return <div className="p-2 bg-teal-50 rounded-lg inline-flex">{icons[index]}</div>;
};

const CustomLegend = () => (
  <div className="flex flex-wrap gap-4 justify-center mt-2">
    {[
      { color: '#F5C97A', label: 'Travel packages' },
      { color: '#7FB3D3', label: 'Hotel Deals' },
      { color: '#F4A0A0', label: 'Food & Dining' },
      { color: '#82C9B0', label: 'Activities' },
    ].map(item => (
      <div key={item.label} className="flex items-center gap-1.5 text-sm text-gray-600">
        <span className="w-3 h-3 rounded-full inline-block" style={{ background: item.color }} />
        {item.label}
      </div>
    ))}
  </div>
);

export default function B2b() {
  const navigate = useNavigate();
  const { accessToken } = useAdminStore();

  // ── Partner state ─────────────────────────────────────────────────────────
  const [partners, setPartners] = useState([]);
  const [partnersLoading, setPartnersLoading] = useState(true);
  const [partnerError, setPartnerError] = useState('');

  // ── View Partner modal state ──────────────────────────────────────────────
  const [isViewPartnerOpen, setIsViewPartnerOpen] = useState(false);
  const [viewingPartner, setViewingPartner] = useState(null);

  // ── Edit Partner modal state ──────────────────────────────────────────────
  const [isEditPartnerOpen, setIsEditPartnerOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState(null);
  const [editFormError, setEditFormError] = useState('');
  const [editSubmitting, setEditSubmitting] = useState(false);

  // ── Listings state ────────────────────────────────────────────────────────
  const [listings, setListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [listingsError, setListingsError] = useState('');
  const [selectedListingIds, setSelectedListingIds] = useState([]);
  const [bulkActionSubmitting, setBulkActionSubmitting] = useState(false);

  // ── View Listing modal state ──────────────────────────────────────────────
  const [isViewListingOpen, setIsViewListingOpen] = useState(false);
  const [viewingListing, setViewingListing] = useState(null);

  // ── Partner Stats state ───────────────────────────────────────────────────
  const [partnerStats, setPartnerStats] = useState({
    totalPartners: 0,
    verifiedPartners: 0,
    pendingKYC: 0,
    totalListings: 0,
  });

  // ── B2B Analytics state ───────────────────────────────────────────────────
  const [b2bAnalytics, setB2bAnalytics] = useState({
    partnerAnalytics: { totalPartners: 0, verifiedPartners: 0, pendingPartners: 0 },
    listingAnalytics: { 
      totalListings: 0, 
      activeListings: 0, 
      inactiveListings: 0,
      draft: 0,
      pending_review: 0,
      published: 0,
      paused: 0,
      archived: 0,
      featured: 0,
      qualityDistribution: { excellent: 0, good: 0, fair: 0, poor: 0 }
    },
    leadAnalytics: { totalLeads: 0, leadsThisMonth: 0, conversionRate: 0 },
    categoryBreakdown: { travel: 0, hotel: 0, restaurant: 0, activity: 0 },
    pricingAnalytics: {
      travel: { avgPrice: 0, avgOfferPrice: 0 },
      hotel: { avgPrice: 0, avgOfferPrice: 0 },
      restaurant: { avgPrice: 0, avgOfferPrice: 0 },
      activity: { avgPrice: 0, avgOfferPrice: 0 }
    },
    b2bTrends: []
  });
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  // ── Add Partner modal state ───────────────────────────────────────────────
  const [isAddPartnerOpen, setIsAddPartnerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [newPartner, setNewPartner] = useState({
    name: '',
    email: '',
    phone: '',
    website: '',
    status: 'Pending',
  });

  // ── Table / filter state ──────────────────────────────────────────────────
  const [page, setPage] = useState(1);
  const [listingSearch, setListingSearch] = useState('');
  const [listingCategory, setListingCategory] = useState('All');
  const [listingSort, setListingSort] = useState('Recent');
  const [partnerSearch, setPartnerSearch] = useState('');
  const [partnerStatus, setPartnerStatus] = useState('All');

  // ── Auth header helper ────────────────────────────────────────────────────
  const authHeader = { Authorization: `Bearer ${accessToken}` };

  // ── Fetch partners from backend ───────────────────────────────────────────
  const fetchPartners = useCallback(async () => {
    try {
      setPartnersLoading(true);
      setPartnerError('');
      const params = {};
      if (partnerSearch.trim()) params.search = partnerSearch.trim();
      if (partnerStatus !== 'All') params.status = partnerStatus;

      const res = await axios.get(API_PATHS.PARTNER.GET_ALL, { 
        params,
        headers: authHeader 
      });
      setPartners(res.data.data);
    } catch (err) {
      console.error('Failed to fetch partners', err);
      setPartnerError('Failed to load partners. Please try again.');
    } finally {
      setPartnersLoading(false);
    }
  }, [accessToken, partnerSearch, partnerStatus]);

  // ── Fetch stats from backend ──────────────────────────────────────────────
  const fetchStats = useCallback(async () => {
    try {
      const res = await axios.get(API_PATHS.PARTNER.GET_STATS, { headers: authHeader });
      if (res.data?.data) {
        setPartnerStats(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch stats', err);
    }
  }, [accessToken]);

  // ── Fetch listings from backend ───────────────────────────────────────────
  const fetchListings = useCallback(async () => {
    try {
      setListingsLoading(true);
      setListingsError('');
      const res = await axios.get(API_PATHS.LISTING.GET_ALL, { headers: authHeader });
      setListings(res.data.data);
    } catch (err) {
      console.error('Failed to fetch listings', err);
      setListingsError('Failed to load listings. Please try again.');
    } finally {
      setListingsLoading(false);
    }
  }, [accessToken]);

  // ── Fetch B2B Analytics from backend ──────────────────────────────────────
  const fetchB2bAnalytics = useCallback(async () => {
    try {
      setAnalyticsLoading(true);
      const res = await axios.get(API_PATHS.DASHBOARD.B2B_ANALYTICS, { headers: authHeader });
      if (res.data?.success && res.data?.data) {
        setB2bAnalytics(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch B2B analytics', err);
    } finally {
      setAnalyticsLoading(false);
    }
  }, [accessToken]);

  // ── Fetch partners on filters change ──────────────────────────────────────
  useEffect(() => {
    fetchPartners();
  }, [fetchPartners]);

  // ── Fetch other dashboard data on mount ───────────────────────────────────
  useEffect(() => {
    fetchListings();
    fetchStats();
    fetchB2bAnalytics();
  }, [fetchListings, fetchStats, fetchB2bAnalytics]);

  // ── Submit new partner to backend ─────────────────────────────────────────
  const handleAddPartnerSubmit = async (e) => {
    e.preventDefault();
    if (!newPartner.name || !newPartner.email || !newPartner.phone) return;

    setSubmitting(true);
    setFormError('');

    try {
      const res = await axios.post(
        API_PATHS.PARTNER.CREATE,
        {
          name: newPartner.name.trim(),
          email: newPartner.email.trim(),
          phone: newPartner.phone.trim(),
          website: newPartner.website.trim(),
          status: newPartner.status,
        },
        { headers: authHeader },
      );

      // Prepend the newly created partner returned from the API
      setPartners(prev => [res.data.data, ...prev]);
      setIsAddPartnerOpen(false);
      setNewPartner({ name: '', email: '', phone: '', website: '', status: 'Pending' });
      fetchStats();
      fetchB2bAnalytics();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add partner. Please try again.';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteListing = async (id) => {
    if (!window.confirm(`Are you sure you want to delete this listing?`)) return;

    try {
      await axios.delete(API_PATHS.LISTING.DELETE(id), { headers: authHeader });
      setListings(prev => prev.filter(l => l._id !== id));
      fetchPartners();
      fetchStats();
      fetchB2bAnalytics();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete listing. Please try again.');
    }
  };

  const handleViewListing = (listing) => {
    setViewingListing(listing);
    setIsViewListingOpen(true);
  };

  // ── Delete partner via backend API ────────────────────────────────────────
  const handleDeletePartner = async (partner) => {
    if (!window.confirm(`Are you sure you want to delete partner "${partner.name}"?`)) return;

    try {
      await axios.delete(API_PATHS.PARTNER.DELETE(partner._id), { headers: authHeader });
      setPartners(prev => prev.filter(p => p._id !== partner._id));
      fetchListings();
      fetchStats();
      fetchB2bAnalytics();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete partner. Please try again.');
    }
  };

  const handleViewPartner = (partner) => {
    setViewingPartner(partner);
    setIsViewPartnerOpen(true);
  };

  const handleEditPartner = (partner) => {
    setEditingPartner({ ...partner });
    setIsEditPartnerOpen(true);
    setEditFormError('');
  };

  const handleEditPartnerSubmit = async (e) => {
    e.preventDefault();
    if (!editingPartner.name || !editingPartner.email || !editingPartner.phone) return;

    setEditSubmitting(true);
    setEditFormError('');

    try {
      const res = await axios.patch(
        API_PATHS.PARTNER.UPDATE(editingPartner._id),
        {
          name: editingPartner.name.trim(),
          email: editingPartner.email.trim(),
          phone: editingPartner.phone.trim(),
          website: editingPartner.website.trim(),
          status: editingPartner.status,
        },
        { headers: authHeader },
      );

      setPartners(prev => prev.map(p => p._id === editingPartner._id ? res.data.data : p));
      setIsEditPartnerOpen(false);
      setEditingPartner(null);
      fetchStats();
      fetchListings();
      fetchB2bAnalytics();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update partner. Please try again.';
      setEditFormError(msg);
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleBulkOperation = async (action) => {
    if (selectedListingIds.length === 0) return;
    
    let confirmMsg = `Are you sure you want to ${action} the selected ${selectedListingIds.length} listings?`;
    if (action === 'delete') {
      confirmMsg = `WARNING: Are you sure you want to permanently delete the selected ${selectedListingIds.length} listings? This cannot be undone.`;
    }
    
    if (!window.confirm(confirmMsg)) return;

    setBulkActionSubmitting(true);
    try {
      await axios.post(
        `${API_PATHS.LISTING.GET_ALL}/bulk`,
        { ids: selectedListingIds, action },
        { headers: authHeader }
      );
      alert(`Bulk action "${action}" successfully executed!`);
      setSelectedListingIds([]);
      fetchListings();
      fetchStats();
      fetchB2bAnalytics();
    } catch (err) {
      alert(err.response?.data?.message || `Failed to execute bulk action "${action}".`);
    } finally {
      setBulkActionSubmitting(false);
    }
  };

  const getQualityBadge = (score) => {
    let text = 'Poor';
    let color = 'bg-red-50 text-red-700 border-red-200';
    if (score >= 80) {
      text = 'Excellent';
      color = 'bg-green-50 text-green-700 border-green-200';
    } else if (score >= 60) {
      text = 'Good';
      color = 'bg-blue-50 text-blue-700 border-blue-200';
    } else if (score >= 40) {
      text = 'Fair';
      color = 'bg-yellow-50 text-yellow-700 border-yellow-200';
    }
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${color}`}>
        {score}% ({text})
      </span>
    );
  };

  const getListingStatusBadge = (status) => {
    switch (status) {
      case 'published':
        return <span className="inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-700">Published</span>;
      case 'paused':
        return <span className="inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-700">Paused</span>;
      case 'draft':
        return <span className="inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-gray-100 text-gray-500">Draft</span>;
      case 'pending_review':
        return <span className="inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-purple-100 text-purple-700">Pending Review</span>;
      case 'archived':
        return <span className="inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-red-100 text-red-700">Archived</span>;
      default:
        return <span className="inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-gray-100 text-gray-700 capitalize">{status}</span>;
    }
  };

  // ── Database-filtered partners list ────────────────────────────────────────
  const filteredPartners = partners;

  const filteredListings = listings.filter(item => {
    const matchesSearch =
      (item.overview || '').toLowerCase().includes(listingSearch.toLowerCase()) ||
      (item.partnerId?.name || '').toLowerCase().includes(listingSearch.toLowerCase()) ||
      (item._id || '').toLowerCase().includes(listingSearch.toLowerCase()) ||
      (item.city || '').toLowerCase().includes(listingSearch.toLowerCase()) ||
      (item.country || '').toLowerCase().includes(listingSearch.toLowerCase());
    
    let catMatch = false;
    if (listingCategory === 'All') {
      catMatch = true;
    } else if (listingCategory.toLowerCase() === 'food' && item.category === 'restaurant') {
      catMatch = true;
    } else if (item.category.toLowerCase() === listingCategory.toLowerCase()) {
      catMatch = true;
    }

    return matchesSearch && catMatch;
  });

  const sortedListings = [...filteredListings].sort((a, b) => {
    if (listingSort === 'Recent') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }
  });

  const itemsPerPage = 4;
  const totalPages = Math.ceil(sortedListings.length / itemsPerPage) || 1;
  const currentPage = Math.min(page, totalPages);
  const paginatedListings = sortedListings.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Helper: format date from ISO string
  const formatDate = (iso) => {
    if (!iso) return '—';
    const d = new Date(iso);
    return `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })} ${d.getFullYear()}`;
  };



  // ── Process B2B Trends for Bar Chart ──────────────────────────────────────
  const b2bTrendsData = (b2bAnalytics.b2bTrends && b2bAnalytics.b2bTrends.length > 0)
    ? b2bAnalytics.b2bTrends.map(item => ({
        month: item.name,
        travel: item.travel || 0,
        hotel: item.hotel || 0,
        food: item.food || 0,
        activity: item.activity || 0
      }))
    : MONTHS.map(m => ({ month: m, travel: 0, hotel: 0, food: 0, activity: 0 }));

  // ── Process Category Breakdown for Pie Chart ──────────────────────────────
  const totalListings = Object.values(b2bAnalytics.categoryBreakdown || {}).reduce((sum, val) => sum + val, 0);

  const pieChartData = totalListings > 0
    ? Object.keys(CATEGORY_MAP).map(key => ({
        name: CATEGORY_MAP[key].name,
        value: b2bAnalytics.categoryBreakdown[key] || 0,
        color: CATEGORY_MAP[key].color
      }))
    : [
        { name: 'No Listings', value: 1, color: '#E5E7EB' }
      ];

  const pieLegendData = Object.keys(CATEGORY_MAP).map(key => {
    const count = b2bAnalytics.categoryBreakdown?.[key] || 0;
    const pricing = b2bAnalytics.pricingAnalytics?.[key] || { avgPrice: 0, avgOfferPrice: 0 };
    const percentage = totalListings > 0 ? Math.round((count / totalListings) * 100) : 0;
    return {
      key,
      name: CATEGORY_MAP[key].name,
      value: count,
      percentage,
      avgPrice: pricing.avgPrice,
      color: CATEGORY_MAP[key].color
    };
  });

  return (
    <div className="p-6 bg-gray-50 min-h-screen font-sans">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">B2B Management</h1>
          <p className="text-gray-500 text-sm mt-1">Manage all partner listings, onboard new partners, review content, and maintain marketplace quality.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsAddPartnerOpen(true)}
            className="btn bg-white border border-teal-700 text-teal-700 hover:bg-teal-50 rounded-lg px-5 py-2 text-sm font-medium flex items-center gap-2"
          >
            <FiUserPlus className="w-4 h-4" />
            Add partner
          </button>
          <button 
            onClick={() => navigate('/admin/listingForm')}
            className="btn bg-teal-700 hover:bg-teal-800 text-white border-none rounded-lg px-5 py-2 text-sm font-medium"
          >
            Add new listing
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { icon: '👥', label: 'Total Partners', value: b2bAnalytics.partnerAnalytics.totalPartners },
          { icon: '📋', label: 'Total Listings', value: b2bAnalytics.listingAnalytics.totalListings },
          { icon: '🏢', label: 'Published Listings', value: b2bAnalytics.listingAnalytics.published ?? b2bAnalytics.listingAnalytics.activeListings ?? 0 },
          { icon: '🔗', label: 'Pending Review', value: b2bAnalytics.listingAnalytics.pending_review ?? 0 },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <StatIcon index={i} />
            <p className="text-gray-500 text-sm mt-3">{s.label}</p>
            <p className="text-2xl font-bold text-gray-800 mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Marketplace Quality & Health */}
      <div className="grid grid-cols-1 gap-4 mb-6">
        {/* Listing Health Distribution */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-800">Listing Lifecycle Status</h3>
            <p className="text-xs text-gray-400 mt-1 font-sans">Status distributions of listings across the marketplace.</p>
          </div>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {[
              { label: 'Draft', count: b2bAnalytics.listingAnalytics.draft ?? 0, bg: 'bg-gray-100 text-gray-700' },
              { label: 'Review', count: b2bAnalytics.listingAnalytics.pending_review ?? 0, bg: 'bg-purple-100 text-purple-700' },
              { label: 'Published', count: b2bAnalytics.listingAnalytics.published ?? 0, bg: 'bg-green-100 text-green-700' },
              { label: 'Paused', count: b2bAnalytics.listingAnalytics.paused ?? 0, bg: 'bg-yellow-100 text-yellow-700' },
              { label: 'Archived', count: b2bAnalytics.listingAnalytics.archived ?? 0, bg: 'bg-red-100 text-red-700' }
            ].map((item, idx) => (
              <div key={idx} className="text-center p-3 rounded-xl border border-slate-50 bg-slate-50/50">
                <p className="text-xl font-bold text-gray-800">{item.count}</p>
                <span className={`inline-block mt-2 px-1.5 py-0.5 text-[9px] font-semibold rounded-full ${item.bg}`}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lead Analytics Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {[
          { icon: '🎯', label: 'Total Lead Inquiries', value: b2bAnalytics.leadAnalytics?.totalLeads ?? 0, desc: 'Total inquiries submitted by public users' },
          { icon: '📅', label: 'Leads Received This Month', value: b2bAnalytics.leadAnalytics?.leadsThisMonth ?? 0, desc: 'Fresh inquiries generated this calendar month' },
          { icon: '📈', label: 'Lead Conversion Rate', value: `${b2bAnalytics.leadAnalytics?.conversionRate ?? 0}%`, desc: 'Percentage of leads successfully closed' },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="text-3xl p-3 bg-teal-50 rounded-xl text-teal-700">{s.icon}</div>
            <div>
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">{s.label}</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{s.value}</p>
              <p className="text-gray-400 text-[10px] mt-1">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Bar Chart */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm lg:col-span-2">
          <h2 className="text-base font-bold text-gray-800">B2B Trends</h2>
          <p className="text-teal-600 text-sm mb-4">Travel and Hotel categories dominate demand during holiday seasons.</p>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={b2bTrendsData} barCategoryGap="30%" barGap={1}>
              <CartesianGrid vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#9ca3af' }}
                allowDecimals={false}
                tickFormatter={v => v >= 1000 ? `${v / 1000}k` : v} 
              />
              <Tooltip formatter={(v, name) => [v, name]} />
              <Bar dataKey="hotel" fill="#7FB3D3" radius={[2, 2, 0, 0]} />
              <Bar dataKey="travel" fill="#F5C97A" radius={[2, 2, 0, 0]} />
              <Bar dataKey="food" fill="#F4A0A0" radius={[2, 2, 0, 0]} />
              <Bar dataKey="activity" fill="#82C9B0" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <CustomLegend />
        </div>

        {/* Pie Chart */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-base font-bold text-gray-800">Category Breakdown</h2>
            <select className="select select-sm border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none">
              <option>All time</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieChartData} cx="50%" cy="50%" innerRadius={0} outerRadius={90}
                dataKey="value" startAngle={90} endAngle={-270}>
                {pieChartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-2">
            {pieLegendData.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                  <span className="text-gray-600">{item.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-gray-800">
                    {item.value > 0 ? `₹${item.avgPrice.toLocaleString()}` : '—'}
                  </span>
                  <span className="text-gray-500 w-16 text-right">{item.percentage}% ({item.value})</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Partners List Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6">
        <div className="flex items-center justify-between mb-5 flex-nowrap gap-3">
          <h2 className="text-base font-bold text-gray-800 whitespace-nowrap">All Partners</h2>
          <div className="flex items-center gap-2 flex-nowrap">
            <div className="flex items-center border border-gray-200 rounded-lg px-3 py-1.5 gap-2 bg-white ">
              <FiSearch className="w-4 h-4 text-gray-400" />
              <input
                className="outline-none text-sm text-gray-500 bg-transparent w-40"
                placeholder="Search for partner"
                value={partnerSearch}
                onChange={(e) => setPartnerSearch(e.target.value)}
              />
            </div>
            <select
              className="select select-sm border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none"
              value={partnerStatus}
              onChange={(e) => setPartnerStatus(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Verified">Verified</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left">
                {['Partner ID', 'Partner Name', 'Email', 'Phone', 'Status', 'Total Listings', 'Joined Date', 'Action'].map(h => (
                  <th key={h} className="pb-3 px-2 font-semibold text-gray-700">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {partnersLoading ? (
                <tr>
                  <td colSpan="8" className="text-center py-8 text-gray-400">Loading partners…</td>
                </tr>
              ) : partnerError ? (
                <tr>
                  <td colSpan="8" className="text-center py-6 text-red-500">{partnerError}</td>
                </tr>
              ) : filteredPartners.length > 0 ? (
                filteredPartners.map((row, i) => (
                  <tr key={row._id || i} className="border-b border-gray-50 hover:bg-gray-50 text-left">
                    <td className="py-3 px-2 text-gray-600 font-medium">{row.partnerId || '—'}</td>
                    <td className="py-3 px-2 text-gray-800 font-semibold">{row.name}</td>
                    <td className="py-3 px-2 text-gray-600">{row.email}</td>
                    <td className="py-3 px-2 text-gray-600">{row.phone}</td>
                    <td className="py-3 px-2">
                      <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ${
                        row.status === 'Verified' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-gray-600 font-medium">{row.listings ?? 0}</td>
                    <td className="py-3 px-2 text-gray-600">{formatDate(row.createdAt)}</td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <button className="text-gray-500 hover:text-gray-700" onClick={() => handleViewPartner(row)}><FiEye className="w-4 h-4" /></button>
                        <button className="text-blue-500 hover:text-blue-700" onClick={() => handleEditPartner(row)}><FiEdit2 className="w-4 h-4" /></button>
                        <button className="text-red-500 hover:text-red-700" onClick={() => handleDeletePartner(row)}><FiTrash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-center py-6 text-gray-500">No partners found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Listings Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        {/* Bulk Actions Bar */}
        {selectedListingIds.length > 0 && (
          <div className="mb-4 bg-teal-50 border border-teal-100 rounded-xl p-3 flex items-center justify-between transition-all duration-300">
            <span className="text-sm font-semibold text-teal-800">
              Selected <span className="font-bold text-teal-900 bg-teal-200/60 px-2 py-0.5 rounded-full">{selectedListingIds.length}</span> listings
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={bulkActionSubmitting}
                onClick={() => handleBulkOperation('publish')}
                className="btn btn-xs bg-teal-700 hover:bg-teal-800 border-none text-white rounded-lg px-3 py-1 font-medium cursor-pointer"
              >
                Publish
              </button>
              <button
                disabled={bulkActionSubmitting}
                onClick={() => handleBulkOperation('pause')}
                className="btn btn-xs bg-yellow-600 hover:bg-yellow-700 border-none text-white rounded-lg px-3 py-1 font-medium cursor-pointer"
              >
                Pause
              </button>
              <button
                disabled={bulkActionSubmitting}
                onClick={() => handleBulkOperation('archive')}
                className="btn btn-xs bg-purple-600 hover:bg-purple-700 border-none text-white rounded-lg px-3 py-1 font-medium cursor-pointer"
              >
                Archive
              </button>
              <button
                disabled={bulkActionSubmitting}
                onClick={() => handleBulkOperation('delete')}
                className="btn btn-xs bg-red-600 hover:bg-red-700 border-none text-white rounded-lg px-3 py-1 font-medium cursor-pointer"
              >
                Delete
              </button>
              <button
                onClick={() => setSelectedListingIds([])}
                className="btn btn-xs bg-transparent hover:bg-teal-100 border border-teal-700 text-teal-700 rounded-lg px-3 py-1 font-medium cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mb-5 flex-nowrap gap-3">
          <h2 className="text-base font-bold text-gray-800 whitespace-nowrap">All Partner Listings</h2>
          <div className="flex items-center gap-2 flex-nowrap">
            <div className="flex items-center border border-gray-200 rounded-lg px-3 py-1.5 gap-2 bg-white ">
              <FiSearch className="w-4 h-4 text-gray-400" />
              <input
                className="outline-none text-sm text-gray-500 bg-transparent w-40"
                placeholder="Search for listing"
                value={listingSearch}
                onChange={(e) => setListingSearch(e.target.value)}
              />
            </div>
            <select
              className="select select-sm border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none"
              value={listingCategory}
              onChange={(e) => setListingCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Travel">Travel</option>
              <option value="Hotel">Hotel</option>
              <option value="Food">Food</option>
              <option value="Activity">Activity</option>
            </select>
            <select
              className="select select-sm border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none"
              value={listingSort}
              onChange={(e) => setListingSort(e.target.value)}
            >
              <option value="Recent">Recent</option>
              <option value="Oldest">Oldest</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left">
                <th className="pb-3 px-2 font-semibold text-gray-700 w-10">
                  <input
                    type="checkbox"
                    checked={paginatedListings.length > 0 && paginatedListings.every(l => selectedListingIds.includes(l._id))}
                    onChange={(e) => {
                      const pageIds = paginatedListings.map(l => l._id);
                      if (e.target.checked) {
                        setSelectedListingIds(prev => [...new Set([...prev, ...pageIds])]);
                      } else {
                        setSelectedListingIds(prev => prev.filter(id => !pageIds.includes(id)));
                      }
                    }}
                    className="checkbox checkbox-xs"
                  />
                </th>
                {['Listing', 'Partner Name', 'Category', 'Location', 'Price', 'Duration', 'Status', 'Leads', 'Created on', 'Action'].map(h => (
                  <th key={h} className="font-semibold text-gray-700 pb-3 px-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {listingsLoading ? (
                <tr>
                  <td colSpan="11" className="text-center py-8 text-gray-400">Loading listings…</td>
                </tr>
              ) : listingsError ? (
                <tr>
                  <td colSpan="11" className="text-center py-6 text-red-500">{listingsError}</td>
                </tr>
              ) : paginatedListings.length > 0 ? (
                paginatedListings.map((row, i) => (
                  <tr key={row._id || i} className="border-b border-gray-50 hover:bg-gray-50 text-left">
                    <td className="py-3 px-2">
                      <input
                        type="checkbox"
                        checked={selectedListingIds.includes(row._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedListingIds(prev => [...prev, row._id]);
                          } else {
                            setSelectedListingIds(prev => prev.filter(id => id !== row._id));
                          }
                        }}
                        className="checkbox checkbox-xs"
                      />
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-3">
                        {row.listingImage && (
                          <img
                            src={row.listingImage}
                            alt="Listing thumbnail"
                            className="w-10 h-10 object-cover rounded-lg border border-gray-100 flex-shrink-0"
                          />
                        )}
                        <div>
                          <div className="font-semibold text-gray-800 line-clamp-1 max-w-[200px]" title={row.overview}>
                            {row.overview}
                          </div>
                          <div className="text-[10px] text-gray-400 font-medium">
                            ID: {row._id.slice(-6).toUpperCase()}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-gray-800 font-semibold">{row.partnerId?.name || '—'}</td>
                    <td className="py-3 px-2 text-gray-600 capitalize">{row.category === 'restaurant' ? 'Food' : row.category}</td>
                    <td className="py-3 px-2 text-gray-600 text-xs">
                      {row.city}, {row.country}
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex flex-col">
                        {row.offerPrice ? (
                          <>
                            <span className="text-green-700 font-bold text-xs">
                              ₹{row.offerPrice.toLocaleString('en-IN')}
                            </span>
                            <span className="text-gray-400 line-through text-[10px]">
                              ₹{row.price.toLocaleString('en-IN')}
                            </span>
                          </>
                        ) : (
                          <span className="text-gray-700 font-semibold text-xs">
                            ₹{row.price.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-2 text-gray-600 text-xs font-medium">
                      {row.duration}
                    </td>
                    <td className="py-3 px-2">{getListingStatusBadge(row.status)}</td>
                    <td className="py-3 px-2 text-gray-600 font-bold text-center">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md text-xs">
                        {row.leadCount ?? 0}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-gray-600">{formatDate(row.createdAt)}</td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <button className="text-gray-500 hover:text-gray-700" onClick={() => handleViewListing(row)}><FiEye className="w-4 h-4" /></button>
                        <button className="text-blue-500 hover:text-blue-700" onClick={() => navigate(`/admin/listingForm?edit=${row._id}`)}><FiEdit2 className="w-4 h-4" /></button>
                        <button className="text-red-500 hover:text-red-700" onClick={() => handleDeleteListing(row._id)}><FiTrash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="14" className="text-center py-6 text-gray-500">No listings found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center gap-2 mt-6">
          <button className="btn btn-sm btn-ghost rounded-full" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
            <FiChevronLeft className="w-4 h-4" />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
            <button key={n}
              onClick={() => setPage(n)}
              className={`btn btn-sm rounded-full w-8 h-8 p-0 text-sm ${currentPage === n ? 'bg-teal-700 text-white border-none' : 'btn-ghost text-gray-600'}`}>
              {n}
            </button>
          ))}
          <button className="btn btn-sm btn-ghost rounded-full" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
            <FiChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Add Partner Modal */}
      {isAddPartnerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-50 backdrop-blur transition-opacity">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 overflow-hidden border border-gray-100 transform transition-all duration-300">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-teal-700 text-white flex justify-between items-center">
              <h3 className="text-lg font-bold">Add New Partner</h3>
              <button
                onClick={() => { setIsAddPartnerOpen(false); setFormError(''); }}
                className="text-white hover:text-teal-200 focus:outline-none text-xl font-bold"
              >
                &times;
              </button>
            </div>
            
            {/* Modal Body */}
            <form onSubmit={handleAddPartnerSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Partner Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Travel Group"
                  value={newPartner.name}
                  onChange={(e) => setNewPartner(prev => ({ ...prev, name: e.target.value }))}
                  className="input input-bordered w-full text-sm bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. contact@acme.com"
                    value={newPartner.email}
                    onChange={(e) => setNewPartner(prev => ({ ...prev, email: e.target.value }))}
                    className="input input-bordered w-full text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +1 555-0123"
                    value={newPartner.phone}
                    onChange={(e) => setNewPartner(prev => ({ ...prev, phone: e.target.value }))}
                    className="input input-bordered w-full text-sm bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Website <span className="text-gray-400 text-xs font-normal">(Optional)</span>
                </label>
                <input
                  type="url"
                  placeholder="e.g. https://acmetravelgroup.com"
                  value={newPartner.website}
                  onChange={(e) => setNewPartner(prev => ({ ...prev, website: e.target.value }))}
                  className="input input-bordered w-full text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={newPartner.status}
                  onChange={(e) => setNewPartner(prev => ({ ...prev, status: e.target.value }))}
                  className="select select-bordered w-full text-sm bg-white"
                >
                  <option value="Pending">Pending</option>
                  <option value="Verified">Verified</option>
                </select>
              </div>

              {/* API error message */}
              {formError && (
                <p className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">{formError}</p>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
               
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn bg-teal-700 hover:bg-teal-800 text-white border-none rounded-lg px-5 py-2 text-sm font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Adding…' : 'Add Partner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Partner Modal */}
      {isViewPartnerOpen && viewingPartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-40 backdrop-blur transition-opacity">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 overflow-hidden border border-gray-100 transform transition-all duration-300">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-teal-700 text-white flex justify-between items-center">
              <h3 className="text-lg font-bold">Partner Details</h3>
              <button
                onClick={() => { setIsViewPartnerOpen(false); setViewingPartner(null); }}
                className="text-white hover:text-teal-200 focus:outline-none text-xl font-bold"
              >
                &times;
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <span className="text-sm font-semibold text-gray-500 font-sans">Partner ID</span>
                <span className="text-sm font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">{viewingPartner.partnerId || '—'}</span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <span className="text-sm font-semibold text-gray-500 font-sans">Name</span>
                <span className="text-sm font-bold text-gray-800">{viewingPartner.name}</span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <span className="text-sm font-semibold text-gray-500 font-sans">Email</span>
                <span className="text-sm text-gray-700">{viewingPartner.email}</span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <span className="text-sm font-semibold text-gray-500 font-sans">Phone</span>
                <span className="text-sm text-gray-700">{viewingPartner.phone}</span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <span className="text-sm font-semibold text-gray-500 font-sans">Website</span>
                <span className="text-sm text-gray-700 font-medium">
                  {viewingPartner.website ? (
                    <a href={viewingPartner.website} target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">
                      {viewingPartner.website}
                    </a>
                  ) : (
                    '—'
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <span className="text-sm font-semibold text-gray-500 font-sans">Status</span>
                <span className={`inline-flex px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                  viewingPartner.status === 'Verified' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {viewingPartner.status}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-500 font-sans">Total Listings</span>
                <span className="text-sm font-bold text-gray-800">{viewingPartner.listings ?? 0}</span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => { setIsViewPartnerOpen(false); setViewingPartner(null); }}
                className="btn bg-teal-700 hover:bg-teal-800 text-white border-none rounded-lg px-5 py-2 text-sm font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Partner Modal */}
      {isEditPartnerOpen && editingPartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-40 backdrop-blur transition-opacity">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 overflow-hidden border border-gray-100 transform transition-all duration-300">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-teal-700 text-white flex justify-between items-center">
              <h3 className="text-lg font-bold">Edit Partner</h3>
              <button
                onClick={() => { setIsEditPartnerOpen(false); setEditingPartner(null); setEditFormError(''); }}
                className="text-white hover:text-teal-200 focus:outline-none text-xl font-bold"
              >
                &times;
              </button>
            </div>
            
            {/* Modal Body */}
            <form onSubmit={handleEditPartnerSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Partner Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Travel Group"
                  value={editingPartner.name}
                  onChange={(e) => setEditingPartner(prev => ({ ...prev, name: e.target.value }))}
                  className="input input-bordered w-full text-sm bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. contact@acme.com"
                    value={editingPartner.email}
                    onChange={(e) => setEditingPartner(prev => ({ ...prev, email: e.target.value }))}
                    className="input input-bordered w-full text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +1 555-0123"
                    value={editingPartner.phone}
                    onChange={(e) => setEditingPartner(prev => ({ ...prev, phone: e.target.value }))}
                    className="input input-bordered w-full text-sm bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                <input
                  type="url"
                  placeholder="e.g. https://acmetravelgroup.com"
                  value={editingPartner.website}
                  onChange={(e) => setEditingPartner(prev => ({ ...prev, website: e.target.value }))}
                  className="input input-bordered w-full text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={editingPartner.status}
                  onChange={(e) => setEditingPartner(prev => ({ ...prev, status: e.target.value }))}
                  className="select select-bordered w-full text-sm bg-white"
                >
                  <option value="Pending">Pending</option>
                  <option value="Verified">Verified</option>
                </select>
              </div>

              {/* API error message */}
              {editFormError && (
                <p className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">{editFormError}</p>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => { setIsEditPartnerOpen(false); setEditingPartner(null); setEditFormError(''); }}
                  className="btn bg-gray-100 hover:bg-gray-200 text-gray-700 border-none rounded-lg px-5 py-2 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSubmitting}
                  className="btn bg-teal-700 hover:bg-teal-800 text-white border-none rounded-lg px-5 py-2 text-sm font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {editSubmitting ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Listing Modal */}
      {isViewListingOpen && viewingListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center  bg-opacity-40 backdrop-blur transition-opacity">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl mx-4 overflow-hidden border border-gray-100 transform transition-all duration-300">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-teal-700 text-white flex justify-between items-center">
              <h3 className="text-lg font-bold">Listing Details</h3>
              <button
                onClick={() => { setIsViewListingOpen(false); setViewingListing(null); }}
                className="text-white hover:text-teal-200 focus:outline-none text-xl font-bold"
              >
                &times;
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="flex gap-4">
                {viewingListing.listingImage && (
                  <img src={viewingListing.listingImage} alt="Listing primary" className="w-32 h-32 object-cover rounded-lg border border-gray-100 flex-shrink-0" />
                )}
                <div className="space-y-2">
                  <h4 className="text-lg font-bold text-gray-800 capitalize">{viewingListing.category === 'restaurant' ? 'Food & Dining' : viewingListing.category} listing</h4>
                  <p className="text-sm text-gray-500">Provided by: <span className="font-semibold text-gray-700">{viewingListing.partnerId?.name || '—'}</span></p>
                  <p className="text-sm text-gray-500">Location: <span className="font-semibold text-gray-700">{viewingListing.city}, {viewingListing.country}</span></p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
                <div>
                  <span className="text-xs font-semibold text-gray-400 font-sans block">Listing ID</span>
                  <span className="text-sm font-semibold text-gray-800">{viewingListing._id}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-gray-400 font-sans block">Duration</span>
                  <span className="text-sm font-semibold text-gray-800">{viewingListing.duration || '—'}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-gray-400 font-sans block">Price</span>
                  <span className="text-sm font-bold text-teal-700">₹ {viewingListing.price}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-gray-400 font-sans block">Offer Price</span>
                  <span className="text-sm font-bold text-green-700">
                    {viewingListing.offerPrice ? `₹ ${viewingListing.offerPrice}` : '—'}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100">
                <span className="text-xs font-semibold text-gray-400 font-sans block font-medium">Overview</span>
                <p className="text-sm text-gray-700 leading-relaxed mt-1">{viewingListing.overview}</p>
              </div>

              {/* Category-Specific Listing Details */}
              {viewingListing.category === 'travel' && viewingListing.travelDetails && (
                <div className="pt-3 border-t border-gray-100 space-y-3 text-left">
                  <h5 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Itinerary & Details</h5>
                  {viewingListing.travelDetails.itinerary && viewingListing.travelDetails.itinerary.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-gray-500">Daily Program:</p>
                      <div className="pl-3 border-l-2 border-teal-650 space-y-2">
                        {viewingListing.travelDetails.itinerary.map((day, idx) => (
                          <div key={idx} className="text-xs">
                            <span className="font-bold text-teal-700">Day {day.id || (idx + 1)}: {day.title}</span>
                            <p className="text-gray-600 mt-0.5">{day.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {viewingListing.travelDetails.inclusions && viewingListing.travelDetails.inclusions.length > 0 && (
                    <div className="text-xs">
                      <p className="font-semibold text-gray-500">Inclusions:</p>
                      <ul className="list-disc pl-4 text-gray-600 space-y-0.5 mt-1">
                        {viewingListing.travelDetails.inclusions.map((inc, idx) => (
                          <li key={idx}>{inc}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {viewingListing.travelDetails.exclusions && viewingListing.travelDetails.exclusions.length > 0 && (
                    <div className="text-xs">
                      <p className="font-semibold text-gray-500">Exclusions:</p>
                      <ul className="list-disc pl-4 text-gray-600 space-y-0.5 mt-1">
                        {viewingListing.travelDetails.exclusions.map((exc, idx) => (
                          <li key={idx}>{exc}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {viewingListing.category === 'hotel' && viewingListing.hotelDetails && (
                <div className="pt-3 border-t border-gray-100 space-y-3 text-left">
                  <h5 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Hotel Amenities & Rooms</h5>
                  {viewingListing.hotelDetails.amenities && viewingListing.hotelDetails.amenities.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {viewingListing.hotelDetails.amenities.map((amenity, idx) => (
                        <span key={idx} className="bg-slate-100 border border-slate-200 text-slate-700 text-[10px] px-2 py-0.5 rounded-md font-semibold">
                          {amenity}
                        </span>
                      ))}
                    </div>
                  )}
                  {viewingListing.hotelDetails.rooms && viewingListing.hotelDetails.rooms.length > 0 && (
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold text-gray-500">Room Options:</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {viewingListing.hotelDetails.rooms.map((room, idx) => (
                          <div key={idx} className="bg-slate-50 border border-slate-150 p-2.5 rounded-xl text-xs flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between font-bold text-slate-800">
                                <span className="capitalize">{room.type}</span>
                                <span className="text-teal-700">₹{room.price?.toLocaleString('en-IN')}/night</span>
                              </div>
                              <p className="text-gray-500 mt-1 text-[11px] leading-relaxed">{room.description}</p>
                            </div>
                            <div className="flex justify-between items-center text-[10px] text-gray-400 mt-2 border-t border-slate-100 pt-1.5 font-medium">
                              <span>Capacity:</span>
                              <span className="bg-teal-50 text-teal-700 font-bold px-1.5 py-0.5 rounded">{room.capacity} Guests</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {viewingListing.category === 'restaurant' && viewingListing.restaurantDetails && (
                <div className="pt-3 border-t border-gray-100 space-y-3 text-left">
                  <h5 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Restaurant Opening Hours & Menu</h5>
                  {viewingListing.restaurantDetails.openingHours && viewingListing.restaurantDetails.openingHours.length > 0 && (
                    <div className="text-xs space-y-1">
                      <p className="font-semibold text-gray-500">Opening Hours:</p>
                      {viewingListing.restaurantDetails.openingHours.map((hours, idx) => (
                        <div key={idx} className="flex justify-between text-gray-600 bg-slate-50 p-1.5 rounded-lg border border-slate-150">
                          <span className="font-bold">{hours.days}</span>
                          <span className="text-[11px] font-semibold text-teal-700">
                            {hours.slots && hours.slots.length > 0
                              ? hours.slots.map(s => `${s.open}-${s.close}`).join(', ')
                              : 'Closed'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  {viewingListing.restaurantDetails.menuHighlights && viewingListing.restaurantDetails.menuHighlights.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-gray-500">Menu Highlights:</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {viewingListing.restaurantDetails.menuHighlights.map((category, idx) => (
                          <div key={idx} className="bg-slate-50 border border-slate-150 p-2.5 rounded-xl text-xs">
                            <p className="font-bold text-slate-800 border-b border-slate-250 pb-1 mb-1.5 uppercase tracking-wide text-[10px]">{category.name}</p>
                            <div className="space-y-1">
                              {category.items && category.items.map((item, itemIdx) => (
                                <div key={itemIdx} className="flex justify-between text-[11px] text-gray-600">
                                  <span>{item.name}</span>
                                  <span className="font-bold text-teal-700">₹{item.price?.toLocaleString('en-IN')}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {viewingListing.category === 'activity' && viewingListing.activityDetails && (
                <div className="pt-3 border-t border-gray-100 space-y-3 text-left">
                  <h5 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Activity Schedule</h5>
                  {viewingListing.activityDetails.itinerary && viewingListing.activityDetails.itinerary.length > 0 && (
                    <div className="space-y-2">
                      <div className="pl-3 border-l-2 border-teal-650 space-y-2">
                        {viewingListing.activityDetails.itinerary.map((item, idx) => (
                          <div key={idx} className="text-xs">
                            <span className="font-bold text-teal-700">{item.time || `Slot ${idx + 1}`}: {item.title}</span>
                            <p className="text-gray-600 mt-0.5">{item.description}</p>
                            {item.whatsIncluded && item.whatsIncluded.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {item.whatsIncluded.map((inc, incIdx) => (
                                  <span key={incIdx} className="bg-teal-50 text-teal-700 text-[9px] px-1.5 py-0.5 rounded font-semibold border border-teal-150">
                                    {inc}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {viewingListing.gallery && viewingListing.gallery.length > 0 && (
                <div className="pt-3 border-t border-gray-100">
                  <span className="text-xs font-semibold text-gray-400 font-sans block mb-2">Gallery</span>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {viewingListing.gallery.map((img, idx) => (
                      <img key={idx} src={img} alt={`Gallery ${idx}`} className="w-20 h-20 object-cover rounded-lg border border-gray-100 flex-shrink-0" />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => { setIsViewListingOpen(false); setViewingListing(null); }}
                className="btn bg-teal-700 hover:bg-teal-800 text-white border-none rounded-lg px-5 py-2 text-sm font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
