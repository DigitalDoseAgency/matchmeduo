import React from "react";
import { FiArrowLeft, FiCheck, FiChevronDown, FiEdit } from "react-icons/fi";

const PlanDeatils = ({ plan, onBack, onEdit }) => {
  // Format prices from array
  const formatPrice = (priceArray) => {
    if (!priceArray || priceArray.length === 0) return "FREE";
    return priceArray.map((p) => `${p.currency} ${p.value}`).join(" / ");
  };

  const displayPrice = formatPrice(plan?.price);
  const displayOfferPrice =
    plan?.offerPrice?.length > 0 ? formatPrice(plan.offerPrice) : null;

  const users = [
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
      plan: "Explorer",
      expiry: "12, Aug 2025",
      status: "Active",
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
      plan: "Explorer",
      expiry: "12, Aug 2025",
      status: "Active",
    },
  ];

  return (
    <div className="w-full flex flex-col gap-6 font-sans">
      {/* Top Header */}
      <div className="flex justify-between items-center w-full">
        <button
          onClick={onBack}
          className="p-2 bg-transparent hover:bg-gray-200 rounded-full transition-colors flex items-center justify-center -ml-2 text-[#1a4f4c]"
        >
          <FiArrowLeft size={25} />
        </button>
        <button
          onClick={() => onEdit(plan)}
          className="bg-[#2a7a76] hover:bg-[#20635f] text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          Edit Plan
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left Column - Plan Info */}
        <div className="flex-1 bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100">
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-[#1a4f4c] tracking-tight mb-2">
              {plan?.planName || "Plan Name"}
            </h2>
            <p className="text-sm text-[#1a4f4c] leading-relaxed max-w-2xl">
              {plan?.subText || plan?.description || ""}
            </p>
          </div>

          <div className="bg-linear-to-r from-[#eef5f5] to-[#f0f9ff] rounded-xl p-6 mb-8 border border-[#d1fae5]">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {/* Regular Price */}
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-600 mb-1">
                  Regular Price
                </span>
                <div className="flex items-baseline gap-2">
                  <span
                    className={`text-2xl font-bold ${displayOfferPrice ? "text-gray-400 line-through" : "text-[#1a4f4c]"}`}
                  >
                    {displayPrice}
                  </span>
                  <span className="text-sm font-medium text-gray-500">
                    {plan.duration}
                  </span>
                </div>
              </div>

              {/* Arrow or Divider */}
              {displayOfferPrice && (
                <div className="hidden sm:flex items-center">
                  <div className="w-8 h-0.5 bg-linear-to-r from-[#2a7a76] to-[#22c55e]"></div>
                  <div className="w-2 h-2 bg-[#22c55e] rounded-full ml-1"></div>
                </div>
              )}

              {/* Offer Price */}
              {displayOfferPrice && (
                <div className="flex flex-col">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-[#22c55e]">
                      Special Offer
                    </span>
                    <span className="bg-[#22c55e] text-white text-xs px-2 py-0.5 rounded-full font-semibold">
                      SAVE
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-[#1a4f4c]">
                      {displayOfferPrice}
                    </span>
                    <span className="text-sm font-medium text-gray-600">
                      {plan.duration}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Savings Calculation */}
            {displayOfferPrice && (
              <div className="mt-4 pt-4 border-t border-[#d1fae5]">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">You save:</span>
                  <span className="text-lg font-bold text-[#22c55e]">
                    {/* Calculate savings if price arrays are available */}
                    {plan?.price && plan?.offerPrice
                      ? `${plan.price[0]?.currency || ""} ${(parseFloat(plan.price[0]?.value || 0) - parseFloat(plan.offerPrice[0]?.value || 0)).toFixed(2)}`
                      : "Great Deal!"}
                  </span>
                  <span className="bg-[#22c55e]/10 text-[#22c55e] text-xs px-2 py-1 rounded-full font-medium">
                    Limited Time
                  </span>
                </div>
              </div>
            )}
          </div>
          <h3 className="text-lg font-bold text-[#1a4f4c] mb-4">Benefits</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-6 mb-8">
            {(plan?.benefits || []).map((benefit, index) => (
              <div key={index} className="flex items-start gap-3">
                <FiCheck className="text-[#22c55e] w-5 h-5 shrink-0 mt-0.5" />
                <span className="text-sm text-[#1a4f4c] font-medium">
                  {benefit}
                </span>
              </div>
            ))}
          </div>

          
        </div>

        {/* Right Column - Plan Summary */}
        <div className="w-full lg:w-95 bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 flex flex-col">
          <h3 className="text-xl font-bold text-[#1a4f4c] mb-6">
            Plan Summary
          </h3>

          <div className="bg-[#eef5f5] rounded-xl p-5 mb-6">
            <h4 className="text-[#1a4f4c] font-bold mb-1">
              {plan?.planName || "Plan Name"}
            </h4>
            <p className="text-xs text-gray-500 mb-4">
              {plan?.subText || plan?.description || ""}
            </p>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-[#1a4f4c] font-bold text-lg">
                {displayOfferPrice || displayPrice} {plan.duration}
              </span>
              {displayOfferPrice && (
                <span className="text-gray-400 text-xs line-through">
                  {displayPrice}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div>
              <p className="text-[#1a4f4c] font-bold text-sm mb-1">
                Current Subscribers
              </p>
              <p className="text-xl text-[#1a4f4c] font-medium">
                {plan?.subscribers || 0}
              </p>
            </div>
            <div>
              <p className="text-[#1a4f4c] font-bold text-sm mb-1">
                Monthly Revenue
              </p>
              <p className="text-xl text-[#22c55e] font-medium">INR 70,151</p>
            </div>
          </div>

          <hr className="my-6 border-gray-100" />

          <div>
            <p className="text-gray-400 text-xs">Created on</p>
            <p className="text-[#1a4f4c] font-medium text-sm">
              {" "}
              {new Date(plan.createdAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Subscribed Users Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden w-full">
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-white">
          <h2 className="text-lg font-bold text-[#1a4f4c]">Subscribed Users</h2>
          <div className="relative border border-gray-300 rounded-lg">
            <select className="appearance-none bg-transparent py-1.5 pl-4 pr-8 focus:outline-none focus:ring-teal-500 focus:border-teal-500 text-sm font-medium text-gray-600">
              <option>Recent</option>
              <option>Oldest</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
              <FiChevronDown className="h-4 w-4" />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr className="border-b border-gray-100 text-[#1a4f4c]">
                <th className="py-4 px-6 font-bold text-sm bg-white">
                  User ID
                </th>
                <th className="py-4 px-6 font-bold text-sm bg-white">
                  User profile
                </th>
                <th className="py-4 px-6 font-bold text-sm bg-white text-center">
                  Current Plan
                </th>
                <th className="py-4 px-6 font-bold text-sm bg-white text-center">
                  Expiry date
                </th>
                <th className="py-4 px-6 font-bold text-sm bg-white text-center">
                  Status
                </th>
                <th className="py-4 px-6 font-bold text-sm bg-white text-center">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((user, index) => (
                <tr
                  key={index}
                  className="hover:bg-gray-50/50 transition-colors border-b-gray-50"
                >
                  <td className="py-5 px-6 text-sm text-gray-500 font-medium whitespace-nowrap bg-white">
                    {user.id}
                  </td>
                  <td className="py-5 px-6 bg-white">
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
                  <td className="py-5 px-6 bg-white text-center">
                    <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold bg-[#eef5f5] text-[#2c8a82]">
                      {user.plan}
                    </span>
                  </td>
                  <td className="py-5 px-6 text-sm text-gray-500 font-medium whitespace-nowrap bg-white text-center">
                    {user.expiry}
                  </td>
                  <td className="py-5 px-6 bg-white text-center">
                    <span className="inline-flex items-center px-6 py-1.5 rounded-full text-xs font-semibold bg-[#2a7a76] text-white shadow-sm">
                      {user.status}
                    </span>
                  </td>
                  <td className="py-5 px-6 bg-white">
                    <div className="flex items-center justify-center">
                      <button className="text-[#8c9eeb] hover:text-[#7285d8] transition-colors bg-[#f5f7ff] p-1.5 rounded-md border border-[#e6ebfa]">
                        <FiEdit className="w-4 h-4" />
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

export default PlanDeatils;
