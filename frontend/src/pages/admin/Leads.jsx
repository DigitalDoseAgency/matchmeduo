import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAdminStore from "@stores/admin-store";
import {
  FiEye,
  FiTrash2,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiCheckCircle,
  FiTrendingUp,
  FiMail,
  FiPhone,
  FiFileText,
  FiInbox,
  FiPhoneCall,
  FiTarget,
  FiAward,
} from "react-icons/fi";
import toast from "react-hot-toast";

const LEAD_STATUSES = [
  { value: "new", label: "New", color: "bg-blue-100 text-blue-700 border-blue-200" },
  { value: "contacted", label: "Contacted", color: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  { value: "qualified", label: "Qualified", color: "bg-indigo-100 text-indigo-700 border-indigo-200" },
  { value: "closed", label: "Closed", color: "bg-green-100 text-green-700 border-green-200" },
  { value: "rejected", label: "Rejected", color: "bg-red-100 text-red-700 border-red-200" },
];

export default function Leads() {
  const { accessToken } = useAdminStore();
  const authHeader = { Authorization: `Bearer ${accessToken}` };

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [page, setPage] = useState(1);

  // Modal
  const [selectedLead, setSelectedLead] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [updatingLead, setUpdatingLead] = useState(false);
  const [editStatus, setEditStatus] = useState("new");
  const [editNotes, setEditNotes] = useState("");

  const fetchLeads = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await axios.get(API_PATHS.LEAD.GET_ALL, { headers: authHeader });
      if (res.data?.success && res.data?.data) {
        setLeads(res.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch leads", err);
      setError("Failed to load leads. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleOpenModal = (lead) => {
    setSelectedLead(lead);
    setEditStatus(lead.status);
    setEditNotes(lead.adminNotes || "");
    setIsModalOpen(true);
  };

  const handleUpdateLead = async (e) => {
    e.preventDefault();
    if (!selectedLead) return;

    setUpdatingLead(true);
    try {
      const res = await axios.patch(
        API_PATHS.LEAD.UPDATE(selectedLead._id),
        { status: editStatus, adminNotes: editNotes },
        { headers: authHeader }
      );

      if (res.data?.success) {
        toast.success("Lead updated successfully!");
        setLeads((prev) =>
          prev.map((l) => (l._id === selectedLead._id ? res.data.data : l))
        );
        setIsModalOpen(false);
        setSelectedLead(null);
      }
    } catch (err) {
      console.error("Failed to update lead", err);
      toast.error(err.response?.data?.message || "Failed to update lead.");
    } finally {
      setUpdatingLead(false);
    }
  };

  const handleDeleteLead = async (id) => {
    if (!window.confirm("Are you sure you want to delete this inquiry?")) return;

    try {
      const res = await axios.delete(API_PATHS.LEAD.DELETE(id), { headers: authHeader });
      if (res.data?.success) {
        toast.success("Lead inquiry deleted.");
        setLeads((prev) => prev.filter((l) => l._id !== id));
      }
    } catch (err) {
      console.error("Failed to delete lead", err);
      toast.error(err.response?.data?.message || "Failed to delete lead.");
    }
  };

  // ── Metrics calculations ───────────────────────────────────────────────
  const totalCount = leads.length;
  const newCount = leads.filter((l) => l.status === "new").length;
  const contactedCount = leads.filter((l) => l.status === "contacted").length;
  const qualifiedCount = leads.filter((l) => l.status === "qualified").length;
  const closedCount = leads.filter((l) => l.status === "closed").length;

  // ── Local Filters ──────────────────────────────────────────────────────
  const filteredLeads = leads.filter((item) => {
    const matchesStatus = statusFilter === "All" || item.status === statusFilter.toLowerCase();

    let matchesCategory = false;
    if (categoryFilter === "All") {
      matchesCategory = true;
    } else {
      const cat = item.listingId?.category || "";
      if (categoryFilter.toLowerCase() === "food" && cat === "restaurant") {
        matchesCategory = true;
      } else {
        matchesCategory = cat.toLowerCase() === categoryFilter.toLowerCase();
      }
    }

    const matchesSearch =
      !search ||
      item.fullName.toLowerCase().includes(search.toLowerCase()) ||
      item.email.toLowerCase().includes(search.toLowerCase()) ||
      item.phone.toLowerCase().includes(search.toLowerCase()) ||
      (item.listingId?.overview || "").toLowerCase().includes(search.toLowerCase());

    return matchesStatus && matchesCategory && matchesSearch;
  });

  // Pagination
  const itemsPerPage = 6;
  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage) || 1;
  const currentPage = Math.min(page, totalPages);
  const paginatedLeads = filteredLeads.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatDate = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso);
    return `${d.getDate()} ${d.toLocaleString("default", { month: "short" })} ${d.getFullYear()}`;
  };

  const getStatusBadge = (status) => {
    const s = LEAD_STATUSES.find((item) => item.value === status) || {
      label: status,
      color: "bg-gray-100 text-gray-700",
    };
    return (
      <span className={`inline-flex px-2.5 py-0.5 text-xs font-semibold rounded-full border ${s.color} capitalize`}>
        {s.label}
      </span>
    );
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen font-sans">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl text-primary font-playfair font-bold">Leads Management</h1>
          <p className="text-gray-500  mt-1">
            Track, qualify, and manage all customer inquiries and booking leads received from public listings.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {[
          { label: "Total Leads", value: totalCount, icon: <FiFileText />, color: "bg-gray-50 border-gray-100 text-gray-600" },
          { label: "New Leads", value: newCount, icon: <FiInbox />, color: "bg-blue-50 border-blue-100 text-blue-700" },
          { label: "Contacted", value: contactedCount, icon: <FiPhoneCall />, color: "bg-yellow-50 border-yellow-100 text-yellow-700" },
          { label: "Qualified", value: qualifiedCount, icon: <FiTarget />, color: "bg-indigo-50 border-indigo-100 text-indigo-700" },
          { label: "Closed Wins", value: closedCount, icon: <FiAward />, color: "bg-green-50 border-green-100 text-green-700" },
        ].map((c, idx) => (
          <div key={idx} className={`bg-white border border-gray-100 rounded-xl p-4 shadow-sm flex items-center justify-between`}>
            <div>
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">{c.label}</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{c.value}</p>
            </div>
            <div className={`text-xl p-2.5 rounded-lg border ${c.color}`}>{c.icon}</div>
          </div>
        ))}
      </div>

      {/* Leads Table Card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        {/* Table Filters Header */}
        <div className="flex items-center justify-between mb-5 gap-3 flex-nowrap">
          <h2 className="text-base font-bold text-gray-800 whitespace-nowrap">Inquiries List</h2>
          <div className="flex items-center gap-2 flex-nowrap">
            <div className="flex items-center border border-gray-200 rounded-lg px-3 py-1.5 gap-2 bg-white w-40 sm:w-48">
              <FiSearch className="w-4 h-4 text-gray-400" />
              <input
                className="outline-none text-sm text-gray-500 bg-transparent w-full"
                placeholder="Search leads"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <select
              className="select select-sm border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="All">All Status</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s.value} value={s.label}>
                  {s.label}
                </option>
              ))}
            </select>
            <select
              className="select select-sm border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="All">All Categories</option>
              <option value="Travel">Travel Packages</option>
              <option value="Hotel">Hotel Deals</option>
              <option value="Food">Food & Dining</option>
              <option value="Activity">Activities</option>
            </select>
          </div>
        </div>

        {/* Lead Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-gray-100 text-gray-700">
                <th className="pb-3 px-2 font-semibold">Date</th>
                <th className="pb-3 px-2 font-semibold">User</th>
                <th className="pb-3 px-2 font-semibold">Listing</th>
                <th className="pb-3 px-2 font-semibold text-center">Category</th>
                <th className="pb-3 px-2 font-semibold text-center">Status</th>
                <th className="pb-3 px-2 font-semibold text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-gray-400">
                    Loading inquiries...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="6" className="text-center py-6 text-red-500">
                    {error}
                  </td>
                </tr>
              ) : paginatedLeads.length > 0 ? (
                paginatedLeads.map((row) => (
                  <tr key={row._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-2 text-gray-500 whitespace-nowrap">{formatDate(row.createdAt)}</td>
                    <td className="py-4 px-2">
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-800">{row.fullName}</span>
                        <span className="text-sm text-gray-400">{row.email}</span>
                      </div>
                    </td>
                    <td className="py-4 px-2 max-w-[200px] truncate" title={row.listingId?.overview || "—"}>
                      <span className="font-semibold text-gray-700">
                        {row.listingId?.overview || "Listing Deleted"}
                      </span>
                    </td>
                    <td className="py-4 px-2 text-center">
                      <span className="capitalize text-sm text-gray-500">
                        {row.listingId?.category === "restaurant" ? "Food" : row.listingId?.category || "—"}
                      </span>
                    </td>
                    <td className="py-4 px-2 text-center">{getStatusBadge(row.status)}</td>
                    <td className="py-4 px-2">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          className="text-teal-600 hover:text-teal-800 p-1.5 hover:bg-teal-50 rounded-lg transition-colors"
                          onClick={() => handleOpenModal(row)}
                          title="View & Edit Details"
                        >
                          <FiEye className="w-4 h-4" />
                        </button>
                        <button
                          className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                          onClick={() => handleDeleteLead(row._id)}
                          title="Delete Lead"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-gray-400">
                    No leads found matching current criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <button
              className="btn btn-sm btn-ghost rounded-full"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <FiChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`btn btn-sm rounded-full w-8 h-8 p-0 text-sm ${
                  currentPage === n ? "bg-teal-700 text-white border-none" : "btn-ghost text-gray-600"
                }`}
              >
                {n}
              </button>
            ))}
            <button
              className="btn btn-sm btn-ghost rounded-full"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <FiChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Lead Details & Action Modal */}
      {isModalOpen && selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl mx-4 overflow-hidden border border-gray-100 transform transition-all">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-teal-700 text-white flex justify-between items-center">
              <h3 className="text-lg font-bold">Inquiry Lead Details</h3>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setSelectedLead(null);
                }}
                className="text-white hover:text-teal-200 focus:outline-none text-2xl font-bold"
              >
                &times;
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleUpdateLead} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* User Info */}
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-2">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                    User Contact Information
                  </h4>
                  <div className="text-sm font-semibold text-gray-800">{selectedLead.fullName}</div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <FiMail className="shrink-0" />
                    <span>{selectedLead.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <FiPhone className="shrink-0" />
                    <span>{selectedLead.phone}</span>
                  </div>
                  <div className="pt-1.5 border-t border-gray-200 mt-2 text-[10px] font-semibold text-gray-400">
                    Registration:{" "}
                    {selectedLead.userId ? (
                      <span className="text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                        Registered Member
                      </span>
                    ) : (
                      <span className="text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full border border-yellow-200">
                        Guest User
                      </span>
                    )}
                  </div>
                </div>

                {/* Listing Info */}
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-2">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Listing & Partner Details
                  </h4>
                  <div className="text-sm font-bold text-teal-700 truncate" title={selectedLead.listingId?.overview}>
                    {selectedLead.listingId?.overview || "Deleted Listing"}
                  </div>
                  <div className="text-xs text-gray-500">
                    Category:{" "}
                    <span className="font-semibold text-gray-700 capitalize">
                      {selectedLead.listingId?.category === "restaurant" ? "Food" : selectedLead.listingId?.category || "—"}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Partner:{" "}
                    <span className="font-semibold text-gray-700">
                      {selectedLead.listingId?.partnerId?.name || "—"}
                    </span>
                  </div>
                  {selectedLead.listingId?.partnerId && (
                    <div className="pt-1.5 border-t border-gray-200 mt-2 text-[10px] font-semibold text-gray-400">
                      Partner Status:{" "}
                      <span
                        className={`px-2 py-0.5 rounded-full border ${
                          selectedLead.listingId.partnerId.status === "Verified"
                            ? "bg-green-50 text-green-600 border-green-150"
                            : "bg-yellow-50 text-yellow-600 border-yellow-150"
                        }`}
                      >
                        {selectedLead.listingId.partnerId.status}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Inquiry Message */}
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <FiFileText /> User Inquiry Message
                </h4>
                <p className="text-sm text-gray-700 leading-relaxed bg-white p-3 rounded-lg border border-gray-100 min-h-16 whitespace-pre-line">
                  {selectedLead.message}
                </p>
                <div className="text-[10px] text-gray-400 mt-2 font-semibold text-right">
                  Received on: {formatDate(selectedLead.createdAt)}
                </div>
              </div>

              <hr className="border-gray-100" />

              {/* Admin Actions */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-gray-800">Admin Response Panel</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Lead Status</label>
                    <select
                      className="select select-bordered select-sm w-full text-sm bg-white font-sans focus:outline-none"
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                    >
                      {LEAD_STATUSES.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Admin Action Notes</label>
                    <textarea
                      rows="3"
                      placeholder="Add follow-up notes, phone call summaries, or logs..."
                      className="textarea textarea-bordered textarea-sm w-full text-sm bg-white font-sans focus:outline-none resize-none"
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setSelectedLead(null);
                  }}
                  className="btn btn-sm bg-gray-100 hover:bg-gray-200 text-gray-700 border-none rounded-lg px-4"
                  disabled={updatingLead}
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="btn btn-sm bg-teal-700 hover:bg-teal-800 text-white border-none rounded-lg px-5 disabled:opacity-60"
                  disabled={updatingLead}
                >
                  {updatingLead ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
