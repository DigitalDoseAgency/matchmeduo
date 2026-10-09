import React, { useEffect, useState } from "react";
import { FiSearch, FiEdit, FiChevronDown, FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAdminStore from "@stores/admin-store";

const UserSubscriptionList = () => {
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("All Plans");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [sortOrder, setSortOrder] = useState("Recent");
  const { accessToken } = useAdminStore();

  const [selectedSub, setSelectedSub] = useState(null);
  const [extendDays, setExtendDays] = useState("");
  const [actionReason, setActionReason] = useState("");
  const [invoiceDetails, setInvoiceDetails] = useState(null);

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_PATHS.USER_SUBSCRIPTIONS.GET_ALL, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setSubscriptions(response.data.subscriptions);
    } catch (error) {
      console.error("Failed to fetch subscriptions", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleExtend = async (subId) => {
    if (!extendDays || extendDays <= 0) {
      alert("Please specify a valid number of days to extend.");
      return;
    }
    if (!actionReason.trim()) {
      alert("A reason is required for administrative tracking.");
      return;
    }
    if (!window.confirm(`Are you sure you want to extend this subscription by ${extendDays} days?`)) {
      return;
    }

    try {
      await axios.post(
        `/api/v1/userSubscriptions/admin/extend/${subId}`,
        { days: extendDays, reason: actionReason },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      alert("Subscription extended successfully!");
      setSelectedSub(null);
      setExtendDays("");
      setActionReason("");
      fetchSubscriptions();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to extend subscription");
    }
  };

  const handleCancel = async (subId) => {
    if (!actionReason.trim()) {
      alert("A reason is required for administrative tracking.");
      return;
    }
    if (!window.confirm("Are you sure you want to cancel this subscription immediately? Access will be terminated immediately.")) {
      return;
    }

    try {
      await axios.post(
        `/api/v1/userSubscriptions/admin/cancel/${subId}`,
        { reason: actionReason },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      alert("Subscription cancelled immediately!");
      setSelectedSub(null);
      setActionReason("");
      fetchSubscriptions();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to cancel subscription");
    }
  };

  const handleFetchInvoice = async (subId) => {
    try {
      const response = await axios.get(
        `/api/v1/userSubscriptions/invoice/${subId}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      setInvoiceDetails(response.data.invoice);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to load invoice");
    }
  };

  const filtered = subscriptions
    .filter((s) => {
      const name = s.user ? `${s.user.firstname} ${s.user.lastname}` : "";
      const plan = s.subscription?.planName || "";
      const isExpired = new Date(s.endDate) < new Date();
      const status = isExpired ? "Expired" : "Active";
      return (
        (search === "" || name.toLowerCase().includes(search.toLowerCase())) &&
        (planFilter === "All Plans" || plan === planFilter) &&
        (statusFilter === "All Status" || status === statusFilter)
      );
    })
    .sort((a, b) =>
      sortOrder === "Recent"
        ? new Date(b.createdAt) - new Date(a.createdAt)
        : new Date(a.createdAt) - new Date(b.createdAt),
    );

  const uniquePlans = [
    ...new Set(
      subscriptions.map((s) => s.subscription?.planName).filter(Boolean),
    ),
  ];

  return (
    <div className="bg-slate-50 min-h-screen p-6 md:p-8 font-sans w-full">
      {/* Header section */}
      <div className="mb-6 flex items-center gap-4">
        <button onClick={() => navigate(-1)}>
          <FiArrowLeft size={25} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[#1a4f4c] mb-1 tracking-tight">
            User Subscriptions
          </h1>
          <p className="text-gray-400 text-sm">
            View and manage all subscribed users
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        {/* Search */}
        <div className="flex-1">
          <label className="input input-bordered flex items-center gap-2 bg-gray-50 border-gray-200 w-full focus-within:outline-teal-500">
            <FiSearch className="h-5 w-5 text-gray-400" />
            <input
              type="text"
              className="grow text-sm"
              placeholder="Search for users by name or email"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>

        {/* Filters */}
        <div className="flex gap-4">
          <select
            className="select select-bordered bg-gray-50 border-gray-200 text-gray-700 focus:outline-teal-500 text-sm font-medium w-full max-w-xs min-w-[140px]"
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
          >
            <option>All Plans</option>
            {uniquePlans.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>

          <select
            className="select select-bordered bg-gray-50 border-gray-200 text-gray-700 focus:outline-teal-500 text-sm font-medium w-full max-w-xs min-w-[140px]"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All Status</option>
            <option>Active</option>
            <option>Expired</option>
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Table Header Area */}
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-white">
          <h2 className="text-lg font-bold text-[#1a4f4c]">Subscribed Users</h2>
          <div className="relative">
            <select
              className="appearance-none bg-white border border-gray-300 text-gray-500 py-1.5 pl-4 pr-8 rounded-full focus:outline-none focus:ring-teal-500 focus:border-teal-500 text-sm font-medium"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option>Recent</option>
              <option>Oldest</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
              <FiChevronDown className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr className="border-b border-gray-100 text-gray-800">
                <th className="py-4 px-6 font-bold text-sm bg-white">
                  Subscription ID
                </th>
                <th className="py-4 px-6 font-bold text-sm bg-white">
                  User profile
                </th>
                <th className="py-4 px-6 font-bold text-sm bg-white">
                  Current Plan
                </th>
                <th className="py-4 px-6 font-bold text-sm bg-white">
                  Expiry date
                </th>
                <th className="py-4 px-6 font-bold text-sm bg-white">Status</th>
                <th className="py-4 px-6 font-bold text-sm bg-white">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-400">
                    No subscriptions found
                  </td>
                </tr>
              ) : (
                filtered.map((sub, index) => {
                  const isExpired = new Date(sub.endDate) < new Date();
                  const status = isExpired ? "Expired" : "Active";
                  return (
                    <tr
                      key={index}
                      className="hover:bg-gray-50/50 transition-colors border-b-gray-50"
                    >
                      <td className="py-4 px-6 text-sm text-gray-500 font-medium whitespace-nowrap bg-white">
                        {sub._id.slice(-4).toUpperCase()}
                      </td>
                      <td className="py-4 px-6 bg-white">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center font-semibold text-sm">
                            {sub.user
                              ? (sub.user.firstname?.[0] ?? "") +
                                (sub.user.lastname?.[0] ?? "")
                              : "?"}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-[#1a4f4c]">
                              {sub.user.firstname && sub.user.lastname
                                ? `${sub.user.firstname} ${sub.user.lastname}`
                                : "Deleted User"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 bg-white">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold `}
                        >
                          {sub.subscriptions?.planName}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-500 font-medium whitespace-nowrap bg-white">
                        {new Date(sub.endDate).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-4 px-6 bg-white">
                        <span
                          className={`inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold ${
                            status === "Active"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-600"
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="py-4 px-6 bg-white">
                        <button
                          onClick={() => setSelectedSub(sub)}
                          className="text-indigo-400 hover:text-indigo-600 transition-colors bg-indigo-50 p-1.5 rounded-md border border-indigo-100"
                        >
                          <FiEdit className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Actions Modal */}
      {selectedSub && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 shadow-xl border border-gray-100 w-full max-w-lg relative">
            <h3 className="text-xl font-bold text-[#1a4f4c] mb-2">Manage User Subscription</h3>
            <p className="text-sm text-gray-500 mb-4">
              User: <span className="font-semibold text-gray-700">{selectedSub.user ? `${selectedSub.user.firstname} ${selectedSub.user.lastname}` : "N/A"}</span>
              <br />
              Current Plan: <span className="font-semibold text-gray-700">{selectedSub.subscriptions?.planName || "Add-on"}</span>
            </p>

            <div className="space-y-4">
              {/* Audit tracking input */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400 block mb-1 font-sans">Reason for modification (Required)</label>
                <input
                  type="text"
                  className="input input-bordered w-full text-sm bg-gray-50"
                  placeholder="e.g., Customer support request, priority update"
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                />
              </div>

              <div className="border-t border-gray-100 pt-4">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400 block mb-1 font-sans">Option A: Extend Duration</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    className="input input-bordered w-24 text-sm bg-gray-50"
                    placeholder="Days"
                    value={extendDays}
                    onChange={(e) => setExtendDays(e.target.value)}
                  />
                  <button
                    onClick={() => handleExtend(selectedSub._id)}
                    className="btn btn-teal bg-teal-600 hover:bg-teal-700 text-white flex-1 text-sm border-none"
                  >
                    Extend Plan
                  </button>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400 block mb-1 font-sans">Option B: Invoice & Cancellation</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleFetchInvoice(selectedSub._id)}
                    className="btn btn-outline border-gray-200 hover:bg-gray-50 text-gray-700 flex-1 text-sm"
                  >
                    View Invoice
                  </button>
                  <button
                    onClick={() => handleCancel(selectedSub._id)}
                    className="btn btn-error bg-red-600 hover:bg-red-700 text-white flex-1 text-sm border-none"
                  >
                    Revoke/Cancel Plan
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => {
                  setSelectedSub(null);
                  setActionReason("");
                  setExtendDays("");
                }}
                className="btn btn-ghost text-gray-500 hover:bg-gray-100 text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Viewer Modal */}
      {invoiceDetails && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 shadow-xl border border-gray-100 w-full max-w-md relative">
            <h3 className="text-xl font-bold text-[#1a4f4c] mb-4">Subscription Invoice Receipt</h3>
            
            <div className="space-y-3 text-sm border border-gray-100 p-4 rounded-xl bg-gray-50">
              <div className="flex justify-between border-b border-gray-100 pb-2">
                <span className="text-gray-400">Invoice No:</span>
                <span className="font-mono font-bold text-gray-700">{invoiceDetails.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Customer:</span>
                <span className="font-semibold text-gray-700">{invoiceDetails.userName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Email:</span>
                <span className="font-semibold text-gray-700">{invoiceDetails.userEmail}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Billing Plan:</span>
                <span className="font-bold text-[#1a4f4c]">{invoiceDetails.planName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Amount Paid:</span>
                <span className="font-bold text-gray-700">
                  {invoiceDetails.currency} {invoiceDetails.amountPaid}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Payment ID:</span>
                <span className="font-mono text-xs text-gray-500 max-w-[200px] truncate">{invoiceDetails.paymentReceipt}</span>
              </div>
              <div className="flex justify-between border-t border-gray-100 pt-2 text-xs">
                <span className="text-gray-400">Valid Start:</span>
                <span>{new Date(invoiceDetails.startDate).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Valid End:</span>
                <span className="font-semibold text-red-600">{new Date(invoiceDetails.endDate).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Lifecycle Event:</span>
                <span className="uppercase font-bold text-[10px] text-teal-600">{invoiceDetails.lifecycleEvent}</span>
              </div>
            </div>

            <div className="mt-6 flex justify-between gap-2">
              <button
                onClick={() => window.print()}
                className="btn btn-outline flex-1 text-sm border-gray-200"
              >
                Print Invoice
              </button>
              <button
                onClick={() => setInvoiceDetails(null)}
                className="btn btn-teal bg-teal-600 hover:bg-teal-700 text-white flex-1 text-sm border-none"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserSubscriptionList;
