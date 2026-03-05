import React, { useState } from "react";
import { FiUser, FiArrowRight, FiSearch, FiChevronDown, FiEye, FiUpload, FiArrowLeft } from "react-icons/fi";

const HelpSetting = () => {
  const [activeView, setActiveView] = useState("home");

  const cards = [
    {
      title: "Raise a Ticket",
      description: "Report a issue or ask for help",
      link: "/raise-ticket",
      onClick: () => setActiveView("raise"),
    },
    {
      title: "My Tickets",
      description: "Track status of your raised tickets",
      link: "/my-tickets",
      onClick: () => setActiveView("tickets"),
    },
    {
      title: "FAQs / Help Articles",
      description: "Common issues and quick fixes",
      link: "/faqs",
    },
  ];

  const tickets = [
    { id: "TKD-1001", category: "Payment Issue", title: "Payment deducted but subscription", date: "12, Aug 2025", status: "Resolved" },
    { id: "TKD-1001", category: "Profile creation", title: "Payment deducted but subscription", date: "12, Aug 2025", status: "In process" },
    { id: "TKD-1001", category: "Trip creation", title: "Payment deducted but subscription", date: "12, Aug 2025", status: "Open" },
    { id: "TKD-1001", category: "Report traveler", title: "Payment deducted but subscription", date: "12, Aug 2025", status: "Resolved" },
    { id: "TKD-1001", category: "Login Issue", title: "Payment deducted but subscription", date: "12, Aug 2025", status: "In process" },
    { id: "TKD-1001", category: "Profile creation", title: "Payment deducted but subscription", date: "12, Aug 2025", status: "Open" },
    { id: "TKD-1001", category: "Profile creation", title: "Payment deducted but subscription", date: "12, Aug 2025", status: "Resolved" },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "Resolved": return "bg-green-500 text-white";
      case "In process": return "bg-yellow-500 text-white";
      case "Open": return "bg-red-500 text-white";
      default: return "bg-gray-500 text-white";
    }
  };

  if (activeView === "raise") {
    return (
      <div className="flex-1 space-y-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm p-6">
            {/* Header */}
            <div className="mb-6">
              <button 
                onClick={() => setActiveView("home")}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-3"
              >
                <FiArrowLeft className="w-5 h-5" />
                <span className="text-sm font-medium">Back</span>
              </button>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">Create a Support Ticket</h2>
              <p className="text-sm text-teal-600">Report a issue or ask for a help.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Form */}
              <div className="lg:col-span-2 space-y-6">
                {/* Issue Category */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Issue Category</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select className="select select-bordered w-full bg-white border-gray-300 focus:border-teal-500 focus:ring-teal-500">
                      <option>Select category</option>
                      <option>Payment Issue</option>
                      <option>Profile creation</option>
                      <option>Trip creation</option>
                      <option>Login Issue</option>
                    </select>
                  </div>
                </div>

                {/* Issue Details */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Issue Details</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Issue Subject*</label>
                      <input
                        type="text"
                        placeholder="Eg. Payment deducted but play not upgraded"
                        className="input input-bordered w-full bg-white border-gray-300 focus:border-teal-500 focus:ring-teal-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description*</label>
                      <textarea
                        placeholder="Please explain your issue in details"
                        rows="6"
                        className="textarea textarea-bordered w-full bg-white border-gray-300 focus:border-teal-500 focus:ring-teal-500 resize-none"
                      ></textarea>
                    </div>
                  </div>
                </div>

                {/* Attachments */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Attachments (optional)</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-teal-500 transition-colors cursor-pointer">
                    <FiUpload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500 mb-1">Click to Upload or Drag & drop</p>
                    <p className="text-xs text-gray-400">PDF, JPG upto 5MB</p>
                  </div>
                </div>
              </div>

              {/* Right Column - Ticket Settings */}
              <div className="lg:col-span-1">
                <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Ticket settings</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Contact Mode</label>
                    <select className="select select-bordered w-full bg-white border-gray-300 focus:border-teal-500 focus:ring-teal-500">
                      <option>Email</option>
                      <option>Phone</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Enter contact detail</label>
                    <input
                      type="email"
                      placeholder="priyasharma@gmail.com"
                      className="input input-bordered w-full bg-white border-gray-300 focus:border-teal-500 focus:ring-teal-500"
                    />
                  </div>
                  <button className="btn bg-teal-600 hover:bg-teal-700 text-white w-full border-0 normal-case">
                    Submit ticket
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeView === "tickets") {
    return (
      <div className="flex-1 space-y-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm p-6">
            {/* Header */}
            <div className="mb-6">
              <button 
                onClick={() => setActiveView("home")}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-3"
              >
                <FiArrowLeft className="w-5 h-5" />
                <span className="text-sm font-medium">Back</span>
              </button>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">My Tickets</h2>
              <p className="text-sm text-gray-600">Track and manage your support tickets</p>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search for ID, issue or description"
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="flex gap-3">
                <div className="dropdown">
                  <button className="btn btn-outline border-gray-300 bg-white hover:bg-gray-50 text-gray-700 normal-case font-normal">
                    Status <FiChevronDown className="ml-1" />
                  </button>
                </div>
                <div className="dropdown">
                  <button className="btn btn-outline border-gray-300 bg-white hover:bg-gray-50 text-gray-700 normal-case font-normal">
                    Recent <FiChevronDown className="ml-1" />
                  </button>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="bg-white text-gray-700 font-semibold text-sm">Ticket ID</th>
                    <th className="bg-white text-gray-700 font-semibold text-sm">Category</th>
                    <th className="bg-white text-gray-700 font-semibold text-sm">Issue title</th>
                    <th className="bg-white text-gray-700 font-semibold text-sm">Submitted on</th>
                    <th className="bg-white text-gray-700 font-semibold text-sm">Status</th>
                    <th className="bg-white text-gray-700 font-semibold text-sm">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((ticket, index) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="text-gray-900 text-sm">{ticket.id}</td>
                      <td className="text-gray-900 text-sm">{ticket.category}</td>
                      <td className="text-gray-900 text-sm">{ticket.title}</td>
                      <td className="text-gray-900 text-sm">{ticket.date}</td>
                      <td>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                          {ticket.status}
                        </span>
                      </td>
                      <td>
                        <button className="text-gray-400 hover:text-gray-600">
                          <FiEye className="w-5 h-5" />
                        </button>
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
  }

  return (
    <div className="flex-1 space-y-6">
      <div className="max-w-7xl mx-auto">
        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {cards.map((card, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center">
                  <FiUser className="w-5 h-5 text-teal-600" />
                </div>
                <button 
                  onClick={card.onClick}
                  className="text-teal-600 text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all"
                >
                  Open
                  <FiArrowRight className="w-4 h-4" />
                </button>
              </div>
              <h3 className="text-gray-900 font-semibold text-lg mb-2">
                {card.title}
              </h3>
              <p className="text-gray-600 text-sm">{card.description}</p>
            </div>
          ))}
        </div>

        {/* Immediate Help Section */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center flex-shrink-0">
              <FiUser className="w-5 h-5 text-teal-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-gray-900 font-semibold text-lg mb-2">
                Need Immediate Help?
              </h3>
              <p className="text-gray-700 text-sm mb-2">
                Our support team is available 24/7 to help you with any issues.
                Premium users can also request a phone callback for urgent
                matters.
              </p>
              <p className="text-teal-600 text-xs">
                Average response time: 2 hours | 5 open tickets limit
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpSetting;
