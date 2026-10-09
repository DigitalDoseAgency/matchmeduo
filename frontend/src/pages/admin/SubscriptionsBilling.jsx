import React, { useEffect, useState } from "react";
import { FiSearch, FiChevronDown, FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAdminStore from "@stores/admin-store";

const SubscriptionsBilling = () => {
  const navigate = useNavigate();
  const { accessToken } = useAdminStore();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("All Plans");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [sortOrder, setSortOrder] = useState("Recent");

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await axios.get(API_PATHS.USER_SUBSCRIPTIONS.GET_ALL, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        setTransactions(response.data.subscriptions);
      } catch (error) {
        console.error("Failed to fetch transactions", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  const successTxns = transactions.filter((t) => t.status === "success");
  const failedTxns = transactions.filter((t) => t.status !== "success");
  const totalRevenue = successTxns.reduce((sum, t) => sum + (t.amount || 0), 0);
  const avgOrderValue = successTxns.length
    ? Math.round(totalRevenue / successTxns.length)
    : 0;

  const uniquePlans = [
    ...new Set(
      transactions.map((t) => t.subscription?.planName).filter(Boolean),
    ),
  ];

  const filtered = transactions
    .filter((t) => {
      const name = t.user ? `${t.user.firstname} ${t.user.lastname}` : "";
      const plan = t.subscriptions?.planName || "";
      const txnStatus = t.status === "success" ? "Success" : "Failed";
      return (
        (search === "" ||
          name.toLowerCase().includes(search.toLowerCase()) ||
          t._id.toLowerCase().includes(search.toLowerCase())) &&
        (planFilter === "All Plans" || plan === planFilter) &&
        (statusFilter === "All Status" || txnStatus === statusFilter)
      );
    })
    .sort((a, b) =>
      sortOrder === "Recent"
        ? new Date(b.createdAt) - new Date(a.createdAt)
        : new Date(a.createdAt) - new Date(b.createdAt),
    );

  const getPlanStyles = (plan) => {
    switch (plan) {
      case "DuoX Elite":
        return "bg-purple-100 text-purple-600";
      case "Duo+ Travel":
        return "bg-orange-100 text-orange-500";
      case "Explorer":
        return "bg-teal-50 text-teal-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const getStatusStyles = (status) => {
    switch (status) {
      case "Success":
        return "bg-[#22c55e] text-white"; // Green
      case "Failed":
        return "bg-[#ef4444] text-white"; // Red
      default:
        return "bg-gray-500 text-white";
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen p-6 md:p-8 font-sans w-full">
      {/* Header section */}
      <div className="mb-6 flex items-start gap-4">
        <button
          onClick={() => navigate("/admin/subscriptions")}
          className="mt-1 p-2 bg-transparent hover:bg-gray-200 rounded-full transition-colors flex items-center justify-center text-[#1a4f4c]"
        >
          <FiArrowLeft size={25} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[#1a4f4c] mb-1 tracking-tight">
            Billing & Transactions
          </h1>
          <p className="text-gray-400 text-sm">
            Track payments, invoices, and transaction history
          </p>
        </div>
      </div>

      {/* Top Value Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Card 1 */}
        <div className="bg-[#eef5f5] rounded-xl p-5 border border-[#c1dbd9]">
          <h3 className="text-[#2c8a82] font-semibold text-sm mb-1">
            Total Revenue
          </h3>
          <p className="text-[#1a4f4c] text-2xl font-bold">{totalRevenue}</p>
        </div>

        {/* Card 2 */}
        <div className="bg-[#eef5f5] rounded-xl p-5 border border-[#c1dbd9]">
          <h3 className="text-[#2c8a82] font-semibold text-sm mb-1">
            Successful Transaction
          </h3>
          <p className="text-[#1a4f4c] text-2xl font-bold">
            {successTxns.length}
          </p>
        </div>

        {/* Card 3 */}
        <div className="bg-[#eef5f5] rounded-xl p-5 border border-[#c1dbd9]">
          <h3 className="text-[#2c8a82] font-semibold text-sm mb-1">
            Average Order Value
          </h3>
          <p className="text-[#1a4f4c] text-2xl font-bold">{avgOrderValue}</p>
        </div>

        {/* Card 4 */}
        <div className="bg-[#eef5f5] rounded-xl p-5 border border-[#c1dbd9]">
          <h3 className="text-[#2c8a82] font-semibold text-sm mb-1">
            Failed Transactions
          </h3>
          <p className="text-[#1a4f4c] text-2xl font-bold">
            {failedTxns.length}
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
              placeholder="Search by username or transaction ID"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>

        {/* Filters */}
        <div className="flex gap-4">
          <select
            className="select select-bordered bg-gray-50 border-gray-200 text-gray-500 focus:outline-teal-500 text-sm font-medium w-full max-w-xs min-w-[140px]"
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
          >
            <option>All Plans</option>
            {uniquePlans.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>

          <select
            className="select select-bordered bg-gray-50 border-gray-200 text-gray-500 focus:outline-teal-500 text-sm font-medium w-full max-w-xs min-w-[140px]"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All Status</option>
            <option>Success</option>
            <option>Failed</option>
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
        {/* Table Header Area */}
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-white">
          <h2 className="text-lg font-bold text-[#1a4f4c]">
            Transaction History
          </h2>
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
                  Transaction ID
                </th>
                <th className="py-4 px-6 font-bold text-sm bg-white">
                  User profile
                </th>
                <th className="py-4 px-6 font-bold text-sm bg-white">
                  Current Plan
                </th>
                <th className="py-4 px-6 font-bold text-sm bg-white text-center">
                  Date
                </th>
                <th className="py-4 px-6 font-bold text-sm bg-white text-center">
                  Payment Mode
                </th>
                <th className="py-4 px-6 font-bold text-sm bg-white">Amount</th>
                <th className="py-4 px-6 font-bold text-sm bg-white text-center">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400">
                    No transactions found
                  </td>
                </tr>
              ) : (
                filtered.map((txn, index) => (
                  <tr
                    key={index}
                    className="hover:bg-gray-50/50 transition-colors border-b-gray-50"
                  >
                    <td className="py-4 px-6 text-sm text-gray-500 font-medium bg-white">
                      <div className="font-mono font-semibold">{txn._id.slice(-6).toUpperCase()}</div>
                      {txn.isDeveloperIssue && (
                        <span className="text-[10px] font-bold text-red-700 bg-red-100/70 border border-red-200 px-2 py-0.5 rounded-full mt-1.5 inline-block">
                          Developer / Code Issue
                        </span>
                      )}
                      {txn.errorMessage && (
                        <div className="text-[11px] text-red-500 mt-1 max-w-[200px] whitespace-normal break-words" title={txn.errorMessage}>
                          {txn.errorMessage}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-6 bg-white">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center font-semibold text-sm">
                          {txn.user
                            ? (txn.user.firstname?.[0] ?? "") +
                              (txn.user.lastname?.[0] ?? "")
                            : "?"}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-[#1a4f4c]">
                            {txn.user
                              ? `${txn.user.firstname} ${txn.user.lastname}`
                              : "Deleted User"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 bg-white">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold ${getPlanStyles(
                          txn.subscriptions?.planName,
                        )}`}
                      >
                        {txn.subscriptions?.planName || "—"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-500 font-medium whitespace-nowrap bg-white text-center">
                      {new Date(txn.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-500 font-medium whitespace-nowrap bg-white text-center">
                      {txn.paymentMethod}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-500 font-medium whitespace-nowrap bg-white">
                      {txn.currency} {txn.amount?.toLocaleString()}
                    </td>
                    <td className="py-4 px-6 bg-white text-center">
                      <span
                        className={`inline-flex items-center px-6 py-1.5 rounded-full text-xs font-semibold ${getStatusStyles(
                          txn.status === "success" ? "Success" : "Failed",
                        )}`}
                      >
                        {txn.status === "success" ? "Success" : "Failed"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionsBilling;
