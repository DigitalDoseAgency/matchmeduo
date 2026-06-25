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

const barData = [
  { month: 'Jan', travel: 2800, hotel: 4000, food: 2200, activity: 800 },
  { month: 'Feb', travel: 2600, hotel: 3800, food: 2000, activity: 700 },
  { month: 'Mar', travel: 2900, hotel: 4100, food: 2100, activity: 900 },
  { month: 'Apr', travel: 2700, hotel: 4000, food: 2300, activity: 850 },
  { month: 'May', travel: 2800, hotel: 3900, food: 2200, activity: 800 },
  { month: 'Jun', travel: 2600, hotel: 4000, food: 2100, activity: 750 },
  { month: 'Jul', travel: 2700, hotel: 4100, food: 2300, activity: 900 },
  { month: 'Aug', travel: 2900, hotel: 4000, food: 2200, activity: 800 },
  { month: 'Sep', travel: 2800, hotel: 3900, food: 2100, activity: 850 },
  { month: 'Oct', travel: 2700, hotel: 4000, food: 2000, activity: 700 },
  { month: 'Nov', travel: 2600, hotel: 3800, food: 2200, activity: 800 },
  { month: 'Dec', travel: 2800, hotel: 4100, food: 2300, activity: 900 },
];

const pieData = [
  { name: 'Hotel Deals', value: 50, amount: '$50,000', color: '#7FB3D3' },
  { name: 'Activities', value: 25, amount: '$25,000', color: '#82C9B0' },
  { name: 'Food', value: 16, amount: '$15,000', color: '#F4A0A0' },
  { name: 'Travel packages', value: 7, amount: '$10,000', color: '#F5C97A' },
];

// Static mock listings & stats removed to fetch dynamically from MERN backend.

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
      const res = await axios.get(API_PATHS.PARTNER.GET_ALL, { headers: authHeader });
      setPartners(res.data.data);
    } catch (err) {
      console.error('Failed to fetch partners', err);
      setPartnerError('Failed to load partners. Please try again.');
    } finally {
      setPartnersLoading(false);
    }
  }, [accessToken]);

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

  useEffect(() => {
    fetchPartners();
    fetchListings();
    fetchStats();
  }, [fetchPartners, fetchListings, fetchStats]);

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
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update partner. Please try again.';
      setEditFormError(msg);
    } finally {
      setEditSubmitting(false);
    }
  };

  // ── Local filtering / sorting (unchanged logic) ───────────────────────────
  const filteredPartners = partners.filter(partner => {
    const matchesSearch =
      partner.name.toLowerCase().includes(partnerSearch.toLowerCase()) ||
      partner.email.toLowerCase().includes(partnerSearch.toLowerCase()) ||
      (partner.partnerId || '').toLowerCase().includes(partnerSearch.toLowerCase());
    const matchesStatus = partnerStatus === 'All' || partner.status === partnerStatus;
    return matchesSearch && matchesStatus;
  });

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
          { icon: '👥', label: 'Total B2B Partners', value: partnerStats.totalPartners },
          { icon: '🏢', label: 'Verified Partners', value: partnerStats.verifiedPartners },
          { icon: '🔗', label: 'Pending KYC verifications', value: partnerStats.pendingKYC },
          { icon: '📋', label: 'Total listings published', value: partnerStats.totalListings },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <StatIcon index={i} />
            <p className="text-gray-500 text-sm mt-3">{s.label}</p>
            <p className="text-2xl font-bold text-gray-800 mt-1">{s.value}</p>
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
            <BarChart data={barData} barCategoryGap="30%" barGap={1}>
              <CartesianGrid vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }}
                tickFormatter={v => `${v / 1000}k`} domain={[0, 4500]} ticks={[0, 1000, 2000, 3000, 4000]} />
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
            <h2 className="text-base font-bold text-gray-800">Revenue</h2>
            <select className="select select-sm border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none">
              <option>Last month</option>
              <option>Last 3 months</option>
              <option>Last year</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={0} outerRadius={90}
                dataKey="value" startAngle={90} endAngle={-270}>
                {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-2">
            {pieData.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                  <span className="text-gray-600">{item.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-gray-800">{item.amount}<span className="font-normal text-gray-400">.00</span></span>
                  <span className="text-gray-500 w-8 text-right">{item.value}%</span>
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
                {['Listing ID', 'Partner Name', 'Category', 'Listing Title', 'Created on', 'Action'].map(h => (
                  <th key={h} className="font-semibold text-gray-700 pb-3 px-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {listingsLoading ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-gray-400">Loading listings…</td>
                </tr>
              ) : listingsError ? (
                <tr>
                  <td colSpan="6" className="text-center py-6 text-red-500">{listingsError}</td>
                </tr>
              ) : paginatedListings.length > 0 ? (
                paginatedListings.map((row, i) => (
                  <tr key={row._id || i} className="border-b border-gray-50 hover:bg-gray-50 text-left">
                    <td className="py-3 px-2 text-gray-600 font-medium">{row._id.slice(-6).toUpperCase()}</td>
                    <td className="py-3 px-2 text-gray-800 font-semibold">{row.partnerId?.name || '—'}</td>
                    <td className="py-3 px-2 text-gray-600 capitalize">{row.category === 'restaurant' ? 'Food' : row.category}</td>
                    <td className="py-3 px-2 text-gray-600 truncate max-w-[200px]" title={row.overview}>{row.overview}</td>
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
                  <td colSpan="6" className="text-center py-6 text-gray-500">No listings found</td>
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
