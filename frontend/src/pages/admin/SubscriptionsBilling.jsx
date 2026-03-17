import React from 'react';
import { FiSearch, FiChevronDown, FiArrowLeft } from 'react-icons/fi';
import { useNavigate } from 'react-router';

const SubscriptionsBilling = () => {
  const navigate = useNavigate();

  const transactions = [
    {
      id: "TID-1001",
      name: "Priya Sharma",
      username: "@priya_123",
      initials: "PS",
      plan: "DuoX Elite",
      date: "12, Aug 2025",
      paymentMode: "UPI",
      amount: "Rs 1499",
      status: "Success",
    },
    {
      id: "TID-1001",
      name: "Priya Sharma",
      username: "@priya_123",
      initials: "PS",
      plan: "DuoX Elite",
      date: "12, Aug 2025",
      paymentMode: "Credit Card",
      amount: "Rs 1499",
      status: "Success",
    },
    {
      id: "TID-1001",
      name: "Priya Sharma",
      username: "@priya_123",
      initials: "PS",
      plan: "Duo+ Travel",
      date: "12, Aug 2025",
      paymentMode: "Debit Card",
      amount: "Rs 499",
      status: "Failed",
    },
    {
      id: "TID-1001",
      name: "Priya Sharma",
      username: "@priya_123",
      initials: "PS",
      plan: "Duo+ Travel",
      date: "12, Aug 2025",
      paymentMode: "UPI",
      amount: "Rs 499",
      status: "Success",
    },
    {
      id: "TID-1001",
      name: "Priya Sharma",
      username: "@priya_123",
      initials: "PS",
      plan: "DuoX Elite",
      date: "12, Aug 2025",
      paymentMode: "Credit Card",
      amount: "Rs 1499",
      status: "Failed",
    },
    {
      id: "TID-1001",
      name: "Priya Sharma",
      username: "@priya_123",
      initials: "PS",
      plan: "DuoX Elite",
      date: "12, Aug 2025",
      paymentMode: "Debit Card",
      amount: "Rs 1499",
      status: "Success",
    },
    {
      id: "TID-1001",
      name: "Priya Sharma",
      username: "@priya_123",
      initials: "PS",
      plan: "Duo+ Travel",
      date: "12, Aug 2025",
      paymentMode: "UPI",
      amount: "Rs 499",
      status: "Failed",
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
      case "Success":
        return "bg-[#22c55e] text-white"; // Green
      case "Failed":
        return "bg-[#ef4444] text-white"; // Red
      default:
        return "bg-gray-500 text-white";
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen p-6 md:p-8 font-sans w-full">
      {/* Header section */}
      <div className="mb-6 flex items-start gap-4">
        <button 
          onClick={() => navigate('/admin/subscriptions')}
          className="mt-1 p-2 bg-transparent hover:bg-gray-200 rounded-full transition-colors flex items-center justify-center text-[#1a4f4c]"
        >
          <FiArrowLeft size={25} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[#1a4f4c] mb-1 tracking-tight">
            Billing & Transactions
          </h1>
          <p className="text-gray-400 text-sm">
            Track payments, invoices, and transaction history
          </p>
        </div>
      </div>

      {/* Top Value Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Card 1 */}
        <div className="bg-[#eef5f5] rounded-xl p-5 border border-[#c1dbd9]">
          <h3 className="text-[#2c8a82] font-semibold text-sm mb-1">Total Revenue</h3>
          <p className="text-[#1a4f4c] text-2xl font-bold">Rs 4,52,350</p>
        </div>

        {/* Card 2 */}
        <div className="bg-[#eef5f5] rounded-xl p-5 border border-[#c1dbd9]">
          <h3 className="text-[#2c8a82] font-semibold text-sm mb-1">Successful Transaction</h3>
          <p className="text-[#1a4f4c] text-2xl font-bold">1245</p>
        </div>

        {/* Card 3 */}
        <div className="bg-[#eef5f5] rounded-xl p-5 border border-[#c1dbd9]">
          <h3 className="text-[#2c8a82] font-semibold text-sm mb-1">Average Order Value</h3>
          <p className="text-[#1a4f4c] text-2xl font-bold">Rs 1249</p>
        </div>

        {/* Card 4 */}
        <div className="bg-[#eef5f5] rounded-xl p-5 border border-[#c1dbd9]">
          <h3 className="text-[#2c8a82] font-semibold text-sm mb-1">Failed Transactions</h3>
          <p className="text-[#1a4f4c] text-2xl font-bold">23</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        {/* Search */}
        <div className="flex-1">
          <label className="input input-bordered flex items-center gap-2 bg-gray-50 border-gray-200 w-full focus-within:outline-teal-500">
            <FiSearch className="h-5 w-5 text-gray-400" />
            <input type="text" className="grow text-sm" placeholder="Search by username or transaction ID" />
          </label>
        </div>
        
        {/* Filters */}
        <div className="flex gap-4">
          <select className="select select-bordered bg-gray-50 border-gray-200 text-gray-500 focus:outline-teal-500 text-sm font-medium w-full max-w-xs min-w-[140px]">
            <option>All Plans</option>
            <option>DuoX Elite</option>
            <option>Duo+ Travel</option>
            <option>Explorer</option>
          </select>
          
          <select className="select select-bordered bg-gray-50 border-gray-200 text-gray-500 focus:outline-teal-500 text-sm font-medium w-full max-w-xs min-w-[140px]">
            <option>All Status</option>
            <option>Success</option>
            <option>Failed</option>
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
        {/* Table Header Area */}
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-white">
          <h2 className="text-lg font-bold text-[#1a4f4c]">Transaction History</h2>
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
                <th className="py-4 px-6 font-bold text-sm bg-white">Transaction ID</th>
                <th className="py-4 px-6 font-bold text-sm bg-white">User profile</th>
                <th className="py-4 px-6 font-bold text-sm bg-white">Current Plan</th>
                <th className="py-4 px-6 font-bold text-sm bg-white text-center">Date</th>
                <th className="py-4 px-6 font-bold text-sm bg-white text-center">Payment Mode</th>
                <th className="py-4 px-6 font-bold text-sm bg-white">Amount</th>
                <th className="py-4 px-6 font-bold text-sm bg-white text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {transactions.map((txn, index) => (
                <tr key={index} className="hover:bg-gray-50/50 transition-colors border-b-gray-50">
                  <td className="py-4 px-6 text-sm text-gray-500 font-medium whitespace-nowrap bg-white">
                    {txn.id}
                  </td>
                  <td className="py-4 px-6 bg-white">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center font-semibold text-sm">
                        {txn.initials}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#1a4f4c]">
                          {txn.name}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          {txn.username}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 bg-white">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold ${getPlanStyles(
                        txn.plan
                      )}`}
                    >
                      {txn.plan}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-500 font-medium whitespace-nowrap bg-white text-center">
                    {txn.date}
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-500 font-medium whitespace-nowrap bg-white text-center">
                    {txn.paymentMode}
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-500 font-medium whitespace-nowrap bg-white">
                    {txn.amount}
                  </td>
                  <td className="py-4 px-6 bg-white text-center">
                    <span
                      className={`inline-flex items-center px-6 py-1.5 rounded-full text-xs font-semibold ${getStatusStyles(
                        txn.status
                      )}`}
                    >
                      {txn.status}
                    </span>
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

export default SubscriptionsBilling;
