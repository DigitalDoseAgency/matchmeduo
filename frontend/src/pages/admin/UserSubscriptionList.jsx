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

  useEffect(() => {
    const fetchSubscriptions = async () => {
      try {
        const response = await axios.get(API_PATHS.USER_SUBSCRIPTIONS.GET_ALL, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        console.log(response);
        setSubscriptions(response.data.subscriptions);
      } catch (error) {
        console.error("Failed to fetch subscriptions", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSubscriptions();
  }, []);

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
                        <button className="text-indigo-400 hover:text-indigo-600 transition-colors bg-indigo-50 p-1.5 rounded-md border border-indigo-100">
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
    </div>
  );
};

export default UserSubscriptionList;
