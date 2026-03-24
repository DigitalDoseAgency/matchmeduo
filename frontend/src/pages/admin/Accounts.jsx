import { API_PATHS } from "@utils/config";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { MdSearch, MdVisibility, MdEdit, MdDelete } from "react-icons/md";
import { useNavigate } from "react-router";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const Accounts = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateRange, setDateRange] = useState("20 June");
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  const fetchuser = async () => {
    try {
      const response = await axios.get(API_PATHS.USER.ALLUSERS);
      // console.log(response.data.data);
      setUsers(response.data.data);
      setLoading(false);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    fetchuser();
  }, []);

  const filteredUsers = users.filter((user) => {
    const fullName = `${user.firstname ?? ""} ${user.lastname ?? ""}`.trim();
    const matchesSearch =
      fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.email ?? "").toLowerCase().includes(searchTerm.toLowerCase());
    const userStatus = user.verified === "verified" ? "Verified" : "Unverified";
    const matchesStatus = statusFilter === "All" || userStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Build line chart data: group users by month of createdAt
  const monthMap = {};
  users.forEach((user) => {
    const month = user.createdAt
      ? new Date(user.createdAt).toLocaleString("default", {
          month: "short",
          year: "2-digit",
        })
      : "Unknown";
    if (!monthMap[month])
      monthMap[month] = { month, verified: 0, unverified: 0 };
    user.verified === "verified"
      ? monthMap[month].verified++
      : monthMap[month].unverified++;
  });
  const registrationData = Object.values(monthMap);

  // Build pie chart data
  const verifiedCount = users.filter((u) => u.verified === "verified").length;
  const pendingCount = users.filter((u) => u.verified === "pending").length;

  const pieData = [
    { name: "Verified", value: verifiedCount, color: "#2A777C" },
    {
      name: "Pending",
      value: pendingCount,
      color: "#F8B920",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="loading loading-spinner loading-xl"></div>
      </div>
    );
  }
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Accounts</h1>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-sm text-gray-600">Active Users</span>
            <span className="badge badge-primary">{users.length}</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Line Chart - Users registered per month */}
        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-sm font-semibold text-gray-600 mb-4">
            User Registrations
          </h2>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={registrationData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="verified"
                stroke="#2A777C"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="unverified"
                stroke="#F8B920"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Donut Chart - Verified vs Unverified */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-sm font-semibold text-gray-600 mb-4">
            Verification Status
          </h2>
          <div className="flex flex-col items-center">
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-accent rounded-full"></div>
                <span className="text-sm">Verified</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-[#F8B920] rounded-full"></div>
                <span className="text-sm">Unverified</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4 text-center">
            <div>
              <div className="text-lg font-bold">{users.length}</div>
              <div className="text-xs text-gray-500">Total</div>
            </div>
            <div>
              <div className="text-lg font-bold">{pieData[0]?.value ?? 0}</div>
              <div className="text-xs text-gray-500">Verified</div>
            </div>
            <div>
              <div className="text-lg font-bold">{pieData[1]?.value ?? 0}</div>
              <div className="text-xs text-gray-500">Unverified</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex items-center gap-2">
            <MdSearch className="text-gray-400" />
            <input
              type="text"
              placeholder="Search for users"
              className="input input-bordered input-sm w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-4">
            <select
              className="select select-bordered select-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="Verified">Verified</option>
              <option value="Unverified">Unverified</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table table-zebra w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left font-medium ">User ID</th>
                <th className="text-left font-medium ">User Name</th>
                <th className="text-left font-medium ">Email ID</th>
                <th className="text-left font-medium ">Contact no.</th>
                <th className="text-left font-medium ">Status</th>
                <th className="text-center font-medium ">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50">
                  <td className="text-sm text-gray-600">
                    MMD-{user._id.slice(-4).toUpperCase()}
                  </td>
                  <td className="text-sm font-medium">
                    {user.firstname + " " + user.lastname}
                  </td>
                  <td className="text-sm text-gray-600">{user.email}</td>
                  <td className="text-sm text-gray-600">{user.number}</td>
                  <td>
                    <span
                      className={`badge badge-sm ${
                        user.verified === "verified"
                          ? "badge-primary text-white "
                          : "badge-base-300 "
                      }`}
                    >
                      {user.verified}
                    </span>
                  </td>
                  <td>
                    <div className="flex ">
                      <button
                        className="btn btn-ghost  text-gray-400 hover:text-blue-600"
                        onClick={() =>
                          navigate(`/admin/userdetails/${user._id}`)
                        }
                      >
                        <MdVisibility size={18} />
                      </button>
                      <button className="btn btn-ghost  text-gray-400 hover:text-green-600">
                        <MdEdit size={18} />
                      </button>
                      <button className="btn btn-ghost  text-gray-400 hover:text-red-600">
                        <MdDelete size={18} />
                      </button>
                    </div>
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

export default Accounts;
