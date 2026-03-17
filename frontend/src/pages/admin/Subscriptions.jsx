import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { FiUsers, FiFileText, FiFlag, FiArrowRight } from "react-icons/fi";
import { TbCrown, TbBuildingCommunity } from "react-icons/tb";
import { BASE_URL, API_PATHS } from "../../utils/config";
import useAdminStore from "../../stores/admin-store";
import axios from "axios";

const Subscriptions = () => {
  const navigate = useNavigate();
  const { accessToken } = useAdminStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(API_PATHS.SUBSCRIPTION.GET_STATS, {
          headers: { Authorization: `Bearer ${accessToken}` },
          credentials: "include",
        });

        setStats(response.data.data);
      } catch (err) {
        console.error("Failed to fetch subscription stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [accessToken]);

  const barData = stats?.barData ?? [];
  const pieData = stats?.pieData ?? [];
  const barMax = barData.length
    ? Math.ceil(Math.max(...barData.map((d) => d.value)) / 40) * 40 || 40
    : 260;

  return (
    <div className="bg-slate-50 min-h-screen p-6 md:p-8 font-sans w-full">
      {/* Header section */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#1a4f4c] mb-2 tracking-tight">
          Subscriptions Management
        </h1>
        <p className="text-gray-500 text-sm">
          Manage all subscriptions & their plans
        </p>
      </div>

      {/* Top Value Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {/* Card 1 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex justify-between items-start">
          <div>
            <p className="text-gray-500 font-medium text-sm mb-1">
              Total users
            </p>
            <h3 className="text-2xl font-bold text-gray-800">
              {loading ? "—" : (stats?.totalUsers?.toLocaleString() ?? "—")}
            </h3>
            <p className="text-gray-400 text-xs mt-1">Registered users</p>
          </div>
          <div className="p-3 rounded-xl bg-orange-50 text-orange-500">
            <FiUsers className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex justify-between items-start">
          <div>
            <p className="text-gray-500 font-medium text-sm mb-1">
              Premium Users
            </p>
            <h3 className="text-2xl font-bold text-gray-800">
              {loading ? "—" : (stats?.premiumUsers?.toLocaleString() ?? "—")}
            </h3>
            <p className="text-gray-400 text-xs mt-1">Active subscribers</p>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 text-blue-500">
            <FiFileText className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex justify-between items-start">
          <div>
            <p className="text-gray-500 font-medium text-sm mb-1">
              Popular plan
            </p>
            <h3 className="text-xl font-bold text-gray-800 break-words line-clamp-1">
              {loading ? "—" : (stats?.popularPlan ?? "—")}
            </h3>
            <p className="text-gray-400 text-xs mt-1">Most popular Plan</p>
          </div>
          <div className="p-3 rounded-xl bg-green-50 text-green-500">
            <TbCrown className="w-6 h-6" />
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex justify-between items-start">
          <div>
            <p className="text-gray-500 font-medium text-sm mb-1">
              Total revenue
            </p>
            <h3 className="text-2xl font-bold text-gray-800 whitespace-nowrap">
              {loading
                ? "—"
                : `Rs ${stats?.totalRevenue?.toLocaleString("en-IN") ?? "—"}`}
            </h3>
            <p className="text-gray-400 text-xs mt-1">All time revenue</p>
          </div>
          <div className="p-3 rounded-xl bg-red-50 text-red-500">
            <FiFlag className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Bar Chart Container */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-[400px] flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-3.5 h-3.5 rounded bg-[#257a74]"></div>
            <h2 className="text-gray-700 font-medium text-sm">
              Monthly revenue from subscription models
            </h2>
          </div>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                barSize={28}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f0f0f0"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                  tickFormatter={(val) => `${val}k`}
                  domain={[0, barMax]}
                />
                <Tooltip
                  cursor={{ fill: "transparent" }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                  formatter={(value) => [`${value}k`, "Revenue"]}
                />
                <Bar dataKey="value" fill="#257a74" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart Container */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col items-center justify-center">
          <div className="w-full">
            <h2 className="text-[#1a4f4c] font-semibold mb-2">
              Free vs Premium Users
            </h2>
          </div>
          <div className="w-full h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={95}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Legend */}
          <div className="w-full flex flex-col gap-3 mt-4 px-6 md:px-12">
            {pieData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  ></div>
                  <span className="text-gray-500 text-sm">{item.name}</span>
                </div>
                <span className="text-gray-600 text-sm font-medium">
                  {item.value} %
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Action 1 */}
        <div
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 transition-all hover:shadow-md cursor-pointer"
          onClick={() => navigate("/admin/subscriptionsplan")}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-teal-50 rounded-lg text-teal-700">
              <TbBuildingCommunity className="w-6 h-6" />
            </div>
            <button className="text-gray-800 text-sm font-semibold flex items-center gap-1 hover:text-teal-700 transition-colors">
              Open <FiArrowRight />
            </button>
          </div>
          <h3 className="text-lg font-bold text-[#1a4f4c] mb-1">
            Plan Management
          </h3>
          <p className="text-gray-500 text-sm">
            Create, edit and manage subscription plans
          </p>
        </div>

        {/* Action 2 */}
        <div
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 transition-all hover:shadow-md cursor-pointer"
          onClick={() => navigate("/admin/usersubscriptionlist")}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-teal-50 rounded-lg text-teal-700">
              <TbBuildingCommunity className="w-6 h-6" />
            </div>
            <button className="text-gray-800 text-sm font-semibold flex items-center gap-1 hover:text-teal-700 transition-colors">
              Open <FiArrowRight />
            </button>
          </div>
          <h3 className="text-lg font-bold text-[#1a4f4c] mb-1">
            User Subscriptions
          </h3>
          <p className="text-gray-500 text-sm">
            View and manage all subscribed users & their plans
          </p>
        </div>
        {/* Action 3 */}
        <div
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 transition-all hover:shadow-md cursor-pointer"
          onClick={() => navigate("/admin/subscriptionsbilling")}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-teal-50 rounded-lg text-teal-700">
              <TbBuildingCommunity className="w-6 h-6" />
            </div>
            <button className="text-gray-800 text-sm font-semibold flex items-center gap-1 hover:text-teal-700 transition-colors">
              Open <FiArrowRight />
            </button>
          </div>
          <h3 className="text-lg font-bold text-[#1a4f4c] mb-1">
            Billing & Transactions
          </h3>
          <p className="text-gray-500 text-sm">
            Track payment, invoices, and transaction history
          </p>
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;
