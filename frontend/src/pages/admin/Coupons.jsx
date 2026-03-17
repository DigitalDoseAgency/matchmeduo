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
import { FiArrowRight } from "react-icons/fi";
import { TbTicket, TbStar, TbListDetails } from "react-icons/tb";
import { LuRefreshCw } from "react-icons/lu";
import { BASE_URL, API_PATHS } from "../../utils/config";
import useAdminStore from "../../stores/admin-store";
import axios from "axios";

const actionCards = [
  {
    label: "All Coupons",
    desc: "View and manage Subscription coupons",
    icon: <TbTicket className="w-6 h-6" />,
    route: "/admin/coupons/all",
  },
  {
    label: "Create Coupon",
    desc: "Create new coupons for subscription plans",
    icon: <TbStar className="w-6 h-6" />,
    route: "/admin/couponForm",
  },
  {
    label: "Usage logs",
    desc: "See which user applied which coupons",
    icon: <TbListDetails className="w-6 h-6" />,
    route: "/admin/coupons/Usagelog",
  },
];

const Coupons = () => {
  const navigate = useNavigate();
  const { accessToken } = useAdminStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(API_PATHS.COUPONS.GET_STATS, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        setStats(res.data.data);
      } catch (err) {
        console.error("Failed to fetch coupon stats", err);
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
    : 200;

  const statCards = [
    {
      label: "Total coupons created",
      value: loading ? "—" : (stats?.totalCoupons ?? "—"),
      sub: "All time",
      iconBg: "bg-orange-50 text-orange-400",
    },
    {
      label: "Total Duo+ coupons",
      value: "35",
      sub: "+6 this month",
      iconBg: "bg-blue-50 text-blue-400",
    },
    {
      label: "Total DuoX Coupons",
      value: "63",
      sub: "+3 this month",
      iconBg: "bg-green-50 text-green-500",
    },
    {
      label: "Total discount given",
      value: loading
        ? "—"
        : `Rs ${stats?.totalDiscount?.toLocaleString("en-IN") ?? "—"}`,
      sub: "All time",
      iconBg: "bg-red-50 text-red-400",
    },
  ];

  return (
    <div className="bg-slate-50 min-h-screen p-6 md:p-8 w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-primary mb-1 tracking-tight">
          Coupons Management
        </h1>
        <p className="text-gray-500 text-sm">Handle the coupons.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        {statCards.map((card, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex justify-between items-start"
          >
            <div>
              <p className="text-gray-500 text-sm mb-1">{card.label}</p>
              <h3 className="text-2xl font-bold text-gray-800 whitespace-nowrap">
                {card.value}
              </h3>
              <p className="text-gray-400 text-xs mt-1">{card.sub}</p>
            </div>
            <div className={`p-2.5 rounded-xl ${card.iconBg}`}>
              <LuRefreshCw className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-[380px] flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3.5 h-3.5 rounded bg-[#0B4B54]"></div>
            <span className="text-gray-600 text-sm font-medium">
              Monthly coupons created
            </span>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
                barSize={26}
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
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                  domain={[0, barMax]}
                />
                <Tooltip
                  cursor={{ fill: "transparent" }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0/0.1)",
                  }}
                />
                <Bar dataKey="value" fill="#0B4B54" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col">
          <h2 className="text-primary font-semibold mb-2">Coupons by Plan</h2>
          <div className="flex-1 h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={90}
                  paddingAngle={4}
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
                    boxShadow: "0 4px 6px -1px rgb(0 0 0/0.1)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col gap-2.5 mt-2 px-4">
            {pieData.length > 0 ? (
              pieData.map((item, i) => (
                <div key={i} className="flex items-center justify-between">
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
              ))
            ) : (
              <p className="text-gray-400 text-xs text-center">
                No data available
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {actionCards.map((card, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer"
            onClick={() => navigate(card.route)}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-teal-50 rounded-lg text-teal-700">
                {card.icon}
              </div>
              <button className="text-gray-800 text-sm font-semibold flex items-center gap-1 hover:text-teal-700 transition-colors">
                Open <FiArrowRight />
              </button>
            </div>
            <h3 className="text-lg font-bold text-primary mb-1">
              {card.label}
            </h3>
            <p className="text-gray-500 text-sm">{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Coupons;
