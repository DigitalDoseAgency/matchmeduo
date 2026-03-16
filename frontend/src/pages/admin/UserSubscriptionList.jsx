import React from "react";
import { FiSearch, FiEdit, FiChevronDown, FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router";

const UserSubscriptionList = () => {
  const navigate = useNavigate();
  const users = [
    {
      id: "PID-1001",
      name: "Priya Sharma",
      username: "@priya_123",
      initials: "PS",
      plan: "DuoX Elite",
      expiry: "12, Aug 2025",
      status: "Active",
    },
    {
      id: "PID-1001",
      name: "Priya Sharma",
      username: "@priya_123",
      initials: "PS",
      plan: "DuoX Elite",
      expiry: "12, Aug 2025",
      status: "Active",
    },
    {
      id: "PID-1001",
      name: "Priya Sharma",
      username: "@priya_123",
      initials: "PS",
      plan: "Duo+ Travel",
      expiry: "12, Aug 2025",
      status: "Expired",
    },
    {
      id: "PID-1001",
      name: "Priya Sharma",
      username: "@priya_123",
      initials: "PS",
      plan: "Explorer",
      expiry: "12, Aug 2025",
      status: "Active",
    },
    {
      id: "PID-1001",
      name: "Priya Sharma",
      username: "@priya_123",
      initials: "PS",
      plan: "DuoX Elite",
      expiry: "12, Aug 2025",
      status: "Expired",
    },
    {
      id: "PID-1001",
      name: "Priya Sharma",
      username: "@priya_123",
      initials: "PS",
      plan: "DuoX Elite",
      expiry: "12, Aug 2025",
      status: "Active",
    },
    {
      id: "PID-1001",
      name: "Priya Sharma",
      username: "@priya_123",
      initials: "PS",
      plan: "Duo+ Travel",
      expiry: "12, Aug 2025",
      status: "Active",
    },
    {
      id: "PID-1001",
      name: "Priya Sharma",
      username: "@priya_123",
      initials: "PS",
      plan: "Duo+ Travel",
      expiry: "12, Aug 2025",
      status: "Active",
    },
  ];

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
      case "Active":
        return "bg-[#257a74] text-white";
      case "Expired":
        return "bg-red-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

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
            />
          </label>
        </div>

        {/* Filters */}
        <div className="flex gap-4">
          <select className="select select-bordered bg-gray-50 border-gray-200 text-gray-700 focus:outline-teal-500 text-sm font-medium w-full max-w-xs min-w-[140px]">
            <option>All Plans</option>
            <option>DuoX Elite</option>
            <option>Duo+ Travel</option>
            <option>Explorer</option>
          </select>

          <select className="select select-bordered bg-gray-50 border-gray-200 text-gray-700 focus:outline-teal-500 text-sm font-medium w-full max-w-xs min-w-[140px]">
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
            <select className="appearance-none bg-white border border-gray-300 text-gray-500 py-1.5 pl-4 pr-8 rounded-full focus:outline-none focus:ring-teal-500 focus:border-teal-500 text-sm font-medium">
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
                  User ID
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
              {users.map((user, index) => (
                <tr
                  key={index}
                  className="hover:bg-gray-50/50 transition-colors border-b-gray-50"
                >
                  <td className="py-4 px-6 text-sm text-gray-500 font-medium whitespace-nowrap bg-white">
                    {user.id}
                  </td>
                  <td className="py-4 px-6 bg-white">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center font-semibold text-sm">
                        {user.initials}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#1a4f4c]">
                          {user.name}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          {user.username}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 bg-white">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getPlanStyles(
                        user.plan,
                      )}`}
                    >
                      {user.plan}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-500 font-medium whitespace-nowrap bg-white">
                    {user.expiry}
                  </td>
                  <td className="py-4 px-6 bg-white">
                    <span
                      className={`inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold ${getStatusStyles(
                        user.status,
                      )}`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 bg-white">
                    <button className="text-indigo-400 hover:text-indigo-600 transition-colors bg-indigo-50 p-1.5 rounded-md border border-indigo-100">
                      <FiEdit className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserSubscriptionList;
