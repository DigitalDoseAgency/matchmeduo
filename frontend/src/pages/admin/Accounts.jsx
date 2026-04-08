import { API_PATHS } from "@utils/config";
import axios from "axios";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { MdSearch, MdVisibility, MdEdit, MdDelete } from "react-icons/md";
import { useNavigate } from "react-router";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const Accounts = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await axios.delete(API_PATHS.USER.DELETE_ACCOUNT(id));
      toast.success(res.data.message || "User deleted successfully");
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (error) {
      console.log(error);
      toast.error("Failed to delete user");
    }
  };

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
    const userStatus = user.verified === "verified" ? "Verified" : "Pending";
    const matchesStatus = statusFilter === "All" || userStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Build chart data: group users by day of createdAt
  const dayMap = {};
  users.forEach((user) => {
    if (!user.createdAt) return;
    const date = new Date(user.createdAt);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const label = date.toLocaleString("default", {
      day: "2-digit",
      month: "short",
    });
    if (!dayMap[key])
      dayMap[key] = { key, month: label, verified: 0, unverified: 0 };
    user.verified === "verified"
      ? dayMap[key].verified++
      : dayMap[key].unverified++;
  });

  // Ensure today is always included
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayLabel = new Date().toLocaleString("default", {
    day: "2-digit",
    month: "short",
  });
  if (!dayMap[todayKey])
    dayMap[todayKey] = {
      key: todayKey,
      month: todayLabel,
      verified: 0,
      unverified: 0,
    };

  const allMonths = Object.values(dayMap).sort((a, b) =>
    a.key.localeCompare(b.key),
  );
  const monthKeys = allMonths.map((m) => m.key);

  const effectiveFrom = monthKeys[0] || "";
  const effectiveTo = todayKey;

  const registrationData = allMonths.filter(
    (m) => m.key >= effectiveFrom && m.key <= effectiveTo,
  );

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
    <div className="p-6 bg-base-200 min-h-screen">
      {/* Header */}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 bg-white rounded p-5 border border-base-300 font-urbanist">
        {/* Line Chart - Users registered per month */}
        <div className="lg:col-span-2">
          <h2 className="font-bold text-primary text-2xl mb-3 pl-7">
            Accounts
          </h2>
          <div className="flex items-center justify-between mb-5 pl-7">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-primary"></div>
              <span className="text-sm text-accent">Active Users</span>
            </div>
          </div>
          <div className="h-70">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={registrationData}>
                <defs>
                  <linearGradient
                    id="colorVerified"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#2A777C" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2A777C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#f0f0f0"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#2A777C", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#2A777C", fontSize: 14 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="verified"
                  stroke="#2A777C"
                  strokeWidth={2.5}
                  fill="url(#colorVerified)"
                  dot={false}
                  activeDot={{
                    r: 6,
                    fill: "#2A777C",
                    stroke: "#fff",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart - Verified vs Unverified */}
        <div className=" p-6 ">
          <div className="flex flex-col items-center">
            <div className="h-55 w-full">
              <ResponsiveContainer width="100%" height="100%">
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
            </div>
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
              <div className="text-lg font-bold text-primary">
                {users.length}
              </div>
              <div className="text-accent">Total</div>
            </div>
            <div>
              <div className="text-lg font-bold text-primary">
                {pieData[0]?.value ?? 0}
              </div>
              <div className="text-accent">Verified </div>
            </div>
            <div>
              <div className="text-lg font-bold text-primary">
                {pieData[1]?.value ?? 0}
              </div>
              <div className="text-accent">Unverified</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white  rounded-lg border border-base-300  ">
        {/* Filters and Search */}
        <div className="flex flex-wrap gap-4 items-center justify-between p-6">
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder={`Search for users`}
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
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        {/* <div className=" overflow-hidden"> */}
        <div className="overflow-x-auto">
          <table className="table table-zebra w-full">
            <thead className="bg-gray-50 ">
              <tr className="text-center mb-5 text-accent">
                <th className=" font-medium ">User ID</th>
                <th className=" font-medium ">User Name</th>
                <th className=" font-medium ">Email ID</th>
                <th className=" font-medium ">Contact no.</th>
                <th className=" font-medium ">Status</th>
                <th className="font-medium ">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr
                  key={user._id}
                  className="text-neutral text-center hover:bg-gray-50"
                >
                  <td className="text-sm ">
                    MMD-{user._id.slice(-4).toUpperCase()}
                  </td>
                  <td className="text-sm font-medium">
                    {user.firstname + " " + user.lastname}
                  </td>
                  <td className="text-sm ">{user.email}</td>
                  <td className="text-sm ">{user.number}</td>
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
                    <div className="flex items-center justify-center gap-2">
                      <button
                        className="btn btn-ghost   hover:text-blue-600"
                        onClick={() =>
                          navigate(`/admin/userdetails/${user._id}`)
                        }
                      >
                        <MdVisibility size={18} />
                      </button>

                      <button
                        className="btn btn-ghost hover:text-red-600"
                        onClick={() => deleteUser(user._id)}
                      >
                        <MdDelete size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* </div> */}
      </div>
    </div>
  );
};

export default Accounts;
