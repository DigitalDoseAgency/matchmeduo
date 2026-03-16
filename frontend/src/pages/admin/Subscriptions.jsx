import React from "react";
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

const Subscriptions = () => {
  const navigate = useNavigate();
  const barData = [
    { name: "Jan", value: 95 },
    { name: "Feb", value: 185 },
    { name: "Mar", value: 95 },
    { name: "Apr", value: 255 },
    { name: "May", value: 210 },
    { name: "Jun", value: 140 },
    { name: "Jul", value: 60 },
    { name: "Aug", value: 195 },
    { name: "Sep", value: 220 },
    { name: "Oct", value: 145 },
    { name: "Nov", value: 50 },
    { name: "Dec", value: 105 },
  ];

  const pieData = [
    { name: "Duo+ Travel", value: 40, color: "#f59e0b" },
    { name: "DuoX Elite", value: 15, color: "#ef4444" },
    { name: "Verified", value: 45, color: "#10b981" },
  ];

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
            <p className="text-gray-500 font-medium text-sm mb-1">Total users</p>
            <h3 className="text-2xl font-bold text-gray-800">12,346</h3>
            <p className="text-gray-400 text-xs mt-1">+2k from last month</p>
          </div>
          <div className="p-3 rounded-xl bg-orange-50 text-orange-500">
            <FiUsers className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex justify-between items-start">
          <div>
            <p className="text-gray-500 font-medium text-sm mb-1">Premium Users</p>
            <h3 className="text-2xl font-bold text-gray-800">3582</h3>
            <p className="text-gray-400 text-xs mt-1">+1k from last month</p>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 text-blue-500">
            <FiFileText className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex justify-between items-start">
          <div>
            <p className="text-gray-500 font-medium text-sm mb-1">Popular plan</p>
            <h3 className="text-xl font-bold text-gray-800 break-words line-clamp-1">Duo+ Travel</h3>
            <p className="text-gray-400 text-xs mt-1">Most popular Plan</p>
          </div>
          <div className="p-3 rounded-xl bg-green-50 text-green-500">
            <TbCrown className="w-6 h-6" />
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex justify-between items-start">
          <div>
            <p className="text-gray-500 font-medium text-sm mb-1">Total revenue</p>
            <h3 className="text-2xl font-bold text-gray-800 whitespace-nowrap">Rs 6,32,220</h3>
            <p className="text-gray-400 text-xs mt-1">+12% from last month</p>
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
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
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
                  domain={[0, 260]}
                  ticks={[40, 80, 120, 160, 200, 240]}
                />
                <Tooltip 
                  cursor={{ fill: "transparent" }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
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
            <h2 className="text-[#1a4f4c] font-semibold mb-2">Free vs Premium Users</h2>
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
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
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
                <span className="text-gray-600 text-sm font-medium">{item.value} %</span>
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
          onClick={() => navigate('/admin/subscriptionsplan')}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-teal-50 rounded-lg text-teal-700">
              <TbBuildingCommunity className="w-6 h-6" />
            </div>
            <button className="text-gray-800 text-sm font-semibold flex items-center gap-1 hover:text-teal-700 transition-colors">
              Open <FiArrowRight />
            </button>
          </div>
          <h3 className="text-lg font-bold text-[#1a4f4c] mb-1">Plan Management</h3>
          <p className="text-gray-500 text-sm">
            Create, edit and manage subscription plans
          </p>
        </div>

        {/* Action 2 */}
        <div 
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 transition-all hover:shadow-md cursor-pointer"
          onClick={() => navigate('/admin/usersubscriptionlist')}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-teal-50 rounded-lg text-teal-700">
              <TbBuildingCommunity className="w-6 h-6" />
            </div>
            <button className="text-gray-800 text-sm font-semibold flex items-center gap-1 hover:text-teal-700 transition-colors">
              Open <FiArrowRight />
            </button>
          </div>
          <h3 className="text-lg font-bold text-[#1a4f4c] mb-1">User Subscriptions</h3>
          <p className="text-gray-500 text-sm">
            View and manage all subscribed users & their plans
          </p>
        </div>
         {/* Action 3 */}
        <div 
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 transition-all hover:shadow-md cursor-pointer"
          onClick={() => navigate('/admin/subscriptionsbilling')}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-teal-50 rounded-lg text-teal-700">
              <TbBuildingCommunity className="w-6 h-6" />
            </div>
            <button className="text-gray-800 text-sm font-semibold flex items-center gap-1 hover:text-teal-700 transition-colors">
              Open <FiArrowRight />
            </button>
          </div>
          <h3 className="text-lg font-bold text-[#1a4f4c] mb-1">Billing & Transactions</h3>
          <p className="text-gray-500 text-sm">
            Track payment, invoices, and transaction history
          </p>
        </div>

       
       
      </div>
    </div>
  );
};

export default Subscriptions;