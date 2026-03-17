import React, { useState } from "react";
import { FiSearch, FiChevronDown, FiPlus, FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router";
const mockData = [
  {
    code: "EITE50",
    name: "Priya Sharma",
    handle: "@priya_123",
    plan: "DuoX Elite",
    planColor: "bg-purple-100 text-purple-700",
    date: "12, Aug 2025",
    discount: "Rs 1499",
    status: "Success",
  },
  {
    code: "EITE50",
    name: "Priya Sharma",
    handle: "@priya_123",
    plan: "DuoX Elite",
    planColor: "bg-purple-100 text-purple-700",
    date: "12, Aug 2025",
    discount: "Rs 1499",
    status: "Success",
  },
  {
    code: "EITE50",
    name: "Priya Sharma",
    handle: "@priya_123",
    plan: "Duo+ Travel",
    planColor: "bg-orange-100 text-orange-600",
    date: "12, Aug 2025",
    discount: "Rs 499",
    status: "Failed",
  },
  {
    code: "TID-1001",
    name: "Priya Sharma",
    handle: "@priya_123",
    plan: "Duo+ Travel",
    planColor: "bg-orange-100 text-orange-600",
    date: "12, Aug 2025",
    discount: "Rs 499",
    status: "Success",
  },
  {
    code: "EITE50",
    name: "Priya Sharma",
    handle: "@priya_123",
    plan: "DuoX Elite",
    planColor: "bg-purple-100 text-purple-700",
    date: "12, Aug 2025",
    discount: "Rs 1499",
    status: "Failed",
  },
  {
    code: "TID-1001",
    name: "Priya Sharma",
    handle: "@priya_123",
    plan: "DuoX Elite",
    planColor: "bg-purple-100 text-purple-700",
    date: "12, Aug 2025",
    discount: "Rs 1499",
    status: "Success",
  },
  {
    code: "EITE50",
    name: "Priya Sharma",
    handle: "@priya_123",
    plan: "Duo+ Travel",
    planColor: "bg-orange-100 text-orange-600",
    date: "12, Aug 2025",
    discount: "Rs 499",
    status: "Failed",
  },
  {
    code: "EITE50",
    name: "Priya Sharma",
    handle: "@priya_123",
    plan: "Duo+ Travel",
    planColor: "bg-orange-100 text-orange-600",
    date: "12, Aug 2025",
    discount: "Rs 499",
    status: "Failed",
  },
];

const Dropdown = ({ label, options, onSelect }) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(label);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-600 hover:bg-base-200"
      >
        {selected} <FiChevronDown className="w-4 h-4" />
      </button>
      {open && (
        <div className="absolute top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-md z-10 min-w-[130px]">
          <button
            onClick={() => {
              setSelected(label);
              onSelect("");
              setOpen(false);
            }}
            className="w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-base-200"
          >
            {label}
          </button>
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => {
                setSelected(opt);
                onSelect(opt);
                setOpen(false);
              }}
              className="w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-base-200"
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const CouponsUsageLog = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filtered = mockData.filter((r) => {
    const matchSearch =
      r.code.toLowerCase().includes(search.toLowerCase()) ||
      r.name.toLowerCase().includes(search.toLowerCase());
    const matchPlan = planFilter ? r.plan === planFilter : true;
    const matchStatus = statusFilter ? r.status === statusFilter : true;
    return matchSearch && matchPlan && matchStatus;
  });

  return (
    <div className="min-h-screen bg-base-200 p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-200 rounded-full transition-colors text-primary"
            >
              <FiArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-xl font-semibold text-primary">Coupon Usage Logs</h1>
              <p className="text-sm text-gray-500 mt-0.5">Track coupons applied during subscription checkout</p>
            </div>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-accent transition-colors">
            <FiPlus className="w-4 h-4" /> Add New Coupon
          </button>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search for coupon code or name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
            />
          </div>
          <Dropdown
            label="All Plans"
            options={["DuoX Elite", "Duo+ Travel", "Verified"]}
            onSelect={setPlanFilter}
          />
          <Dropdown
            label="All Status"
            options={["Success", "Failed"]}
            onSelect={setStatusFilter}
          />
        </div>

        {/* Table Card */}
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-primary">
              Usage History
            </h2>
            <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-base-200">
              Recent <FiChevronDown className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500 text-left">
                  <th className="py-3 px-4 font-medium">Coupon Code</th>
                  <th className="py-3 px-4 font-medium">User profile</th>
                  <th className="py-3 px-4 font-medium text-center">Plan</th>
                  <th className="py-3 px-4 font-medium text-center">
                    Applied Date
                  </th>
                  <th className="py-3 px-4 font-medium text-center">
                    Discount
                  </th>
                  <th className="py-3 px-4 font-medium text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-gray-50 hover:bg-base-200/50"
                  >
                    <td className="py-3 px-4 font-medium text-gray-700">
                      {row.code}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-primary font-semibold text-xs shrink-0">
                          {row.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 text-sm">
                            {row.name}
                          </p>
                          <p className="text-xs text-gray-400">{row.handle}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${row.planColor}`}
                      >
                        {row.plan}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center text-gray-500">
                      {row.date}
                    </td>
                    <td className="py-3 px-4 text-center text-gray-700 font-medium">
                      {row.discount}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium text-white ${
                          row.status === "Success" ? "bg-success" : "bg-error"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CouponsUsageLog;
