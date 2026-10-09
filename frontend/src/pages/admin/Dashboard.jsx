  import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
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
import { FiUsers } from "react-icons/fi";
import {
  TbBuildingStore,
  TbArrowsShuffle,
  TbShieldCheck,
  TbPhoto,
  
  TbAlertCircle,
  TbClock,
} from "react-icons/tb";
import { API_PATHS } from "@utils/config";
import useAdminStore from "@stores/admin-store";
import axios from "axios";

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const userGrowthData = months.map((name, i) => ({
  name,
  newSignups: [
    800, 1000, 1200, 1400, 1600, 1900, 2400, 2800, 3200, 3700, 4200, 4800,
  ][i],
  activeUsers: [
    600, 800, 1000, 1200, 1500, 1800, 2200, 2600, 3000, 3500, 4000, 4500,
  ][i],
  returnUsers: [
    400, 500, 700, 900, 1100, 1300, 1600, 1900, 2200, 2600, 3000, 3400,
  ][i],
}));

const b2bData = months.map((name, i) => ({
  name,
  travel: [
    1200, 1500, 1800, 2000, 2400, 2800, 3200, 3600, 4000, 3800, 3200, 2800,
  ][i],
  hotel: [
    1000, 1200, 1500, 1800, 2200, 2600, 3000, 3400, 3800, 3600, 3000, 2600,
  ][i],
  food: [800, 1000, 1200, 1400, 1700, 2000, 2300, 2600, 2900, 2700, 2300, 2000][
    i
  ],
  activity: [
    600, 800, 1000, 1200, 1500, 1800, 2100, 2400, 2700, 2500, 2100, 1800,
  ][i],
}));

const getAlertIcon = (type) => {
  switch (type) {
    case "low_quality":
      return <TbShieldCheck className="text-yellow-500 text-lg" />;
    case "no_images":
      return <TbPhoto className="text-blue-500 text-lg" />;
    case "expiring_soon":
      return <TbClock className="text-orange-500 text-lg" />;
    case "stale_lead":
      return <TbClock className="text-red-500 text-lg" />;
    case "unworked_lead":
      return <TbAlertCircle className="text-amber-500 text-lg" />;
    case "poor_performance":
      return <TbAlertCircle className="text-red-500 text-lg" />;
    default:
      return <TbAlertCircle className="text-gray-500 text-lg" />;
  }
};

const StatCard = ({ icon, label, value }) => (
  <div className="bg-white rounded-xl p-5 border border-base-300 flex flex-col gap-2 font-urbanist">
    <div className="bg-base-300/75 border border-secondary rounded-xl p-2 w-fit">
      <div className="text-2xl font-bold text-primary">{icon}</div>
    </div>
    <p className="text-accent  font-semibold ">{label}</p>
    <h3 className="text-2xl font-bold text-primary">{value}</h3>
  </div>
);

const Dashboard = () => {
  const { accessToken } = useAdminStore();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(API_PATHS.DASHBOARD.DASHBOARD_STATS, {
          headers: { Authorization: `Bearer ${accessToken}` },
          credentials: "include",
        });
        setStats(res.data.data);
      } catch (err) {
        console.error("Failed to fetch dashboard stats", err);
      }
    };
    fetchStats();
  }, [accessToken]);

  const pieData = [
    { name: "Pending", value: stats?.pendingPartners ?? 0, color: "#F59F0A" },
    { name: "Verified", value: stats?.verifiedPartners ?? 0, color: "#16A249" },
  ];

  return (
    <div className="bg-base-200 min-h-screen p-6 md:p-8 w-full">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={<FiUsers />}
          label="Total Users"
          value={stats ? stats.totalUsers.toLocaleString() : "—"}
        />
        <StatCard
          icon={<TbBuildingStore />}
          label="Total B2B Listings"
          value={stats ? stats.totalB2BListings.toLocaleString() : "—"}
        />
        <StatCard
          icon={<TbArrowsShuffle />}
          label="Total Matches"
          value={stats ? stats.totalMatches.toLocaleString() : "—"}
        />
        <StatCard
          icon={<TbShieldCheck />}
          label="Pending KYC verifications"
          value={stats ? stats.pendingKYC.toLocaleString() : "—"}
        />
      </div>

      {/* Row 2: Line Chart + Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* User Growth */}
        <div className="lg:col-span-2 bg-white rounded-xl p-5 font-urbanist border border-base-300">
          <h2 className="text-primary font-semibold  mb-1 text-xl">
            User Growth
          </h2>
          <p className="text-accent  mb-4">
            User engagement has steadily increased, with peak activity during
            July and October.
          </p>
          <div className="h-68">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={userGrowthData}
                margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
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
                  tick={{ fill: "#2A777C", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#2A777C", fontSize: 14 }}
                  tickFormatter={(v) => `${v / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                  formatter={(v) => [`${(v / 1000).toFixed(1)}k`]}
                />
                <Line
                  type="monotone"
                  dataKey="newSignups"
                  stroke="#6366f1"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="activeUsers"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="returnUsers"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-6 mt-3 justify-center">
            {[
              ["#6366f1", "New signups"],
              ["#f43f5e", "Active users"],
              ["#f59e0b", "Return Users"],
            ].map(([color, label]) => (
              <div key={label} className="flex items-center gap-1.5">
                <div
                  className="w-6 h-0.5"
                  style={{ backgroundColor: color }}
                ></div>
                <span className="text-accent ">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Partner Verification Status */}
        <div className="bg-white rounded-xl p-5  border border-base-300 flex flex-col font-urbanist">
          <h2 className="text-primary font-semibold text-xl mb-4">
            Partner Verification Status
          </h2>
          <div className="flex-1 flex items-center justify-center">
            <div className="h-50 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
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
          </div>
          <div className="flex flex-col gap-2 mt-2">
            {pieData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  ></div>
                  <span className="font-semibold" style={{ color: item.color }}>
                    {item.name}
                  </span>
                </div>
                <span className={`text-primary text-sm font-semibold`}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Bar Chart + System Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 font-urbanist">
        {/* B2B Trends */}
        <div className="lg:col-span-2 bg-white rounded-xl p-5  border border-base-300 ">
          <h2 className="text-primary text-xl font-semibold mb-1">
            B2B Trends
          </h2>
          <p className="text-accent mb-4">
            Travel and Hotel categories dominate demand during holiday seasons.
          </p>
          <div className="h-68">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats?.b2bTrends || b2bData}
                margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
                barSize={6}
                barCategoryGap="30%"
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
                  tick={{ fill: "#9ca3af", fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 11 }}
                  tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v)}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                  formatter={(v) => [v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v]}
                />
                <Bar dataKey="travel" fill="#f97316" radius={[2, 2, 0, 0]} />
                <Bar dataKey="hotel" fill="#38bdf8" radius={[2, 2, 0, 0]} />
                <Bar dataKey="food" fill="#f472b6" radius={[2, 2, 0, 0]} />
                <Bar dataKey="activity" fill="#4ade80" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-4 mt-3 justify-center">
            {[
              ["#f97316", "Travel packages"],
              ["#38bdf8", "Hotel Deals"],
              ["#f472b6", "Food & Dining"],
              ["#4ade80", "Activities"],
            ].map(([color, label]) => (
              <div key={label} className="flex items-center gap-1.5">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: color }}
                ></div>
                <span className="text-accent">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* System Alerts */}
        <div className="bg-white rounded-xl p-5 border border-base-300 ">
          <h2 className="text-primary text-xl font-semibold mb-4">
            System Alerts
          </h2>
          <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
            {stats?.alerts && stats.alerts.length > 0 ? (
              stats.alerts.map((alert, i) => (
                <div
                  key={alert._id || i}
                  className="flex items-center gap-3 bg-bordergray/20 text-accent rounded-lg px-3 py-2.5"
                >
                  <span className="shrink-0">{getAlertIcon(alert.type)}</span>
                  <span className="text-sm">{alert.message}</span>
                </div>
              ))
            ) : (
              <p className="text-accent/60 text-sm py-8 text-center">No active system alerts.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
