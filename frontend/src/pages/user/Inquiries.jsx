import React, { useEffect, useState } from "react";
import useUserStore from "@stores/user-store";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS, BASE_URL } from "@utils/config";
import toast from "react-hot-toast";
import { FaLock, FaCalendarAlt, FaUserFriends, FaMoneyBillWave, FaClock } from "react-icons/fa";
import { FiMapPin, FiMessageSquare } from "react-icons/fi";

const Inquiries = () => {
  const { accessToken, isAuthenticated } = useUserStore();
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const navigate = useNavigate();

  const fetchInquiries = async () => {
    try {
      const response = await axios.get(API_PATHS.LEAD.MY, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (response.data.success) {
        setInquiries(response.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching inquiries:", error);
      toast.error("Failed to load your inquiries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchInquiries();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="bg-base-300 min-h-screen py-20 px-4 flex flex-col justify-center items-center text-center">
        <div className="bg-white rounded-3xl p-10 max-w-md shadow-md border border-slate-100 flex flex-col items-center">
          <div className="w-16 h-16 bg-[#236b72]/10 rounded-full flex items-center justify-center mb-6">
            <FaLock className="text-[#236b72] text-2xl" />
          </div>
          <h1 className="text-2xl font-playfair font-bold text-slate-800 mb-3">Inquiry Center</h1>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            Please log in to view and track your submitted marketplace inquiries.
          </p>
          <button
            onClick={() => navigate("/auth", { state: { redirectTo: "/account/inquiries" } })}
            className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-xl w-full py-3 font-semibold cursor-pointer"
          >
            Log In Now
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-base-300">
        <div className="loading loading-spinner loading-xl text-[#236b72]"></div>
      </div>
    );
  }

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "new":
        return "bg-blue-50 border border-blue-100 text-blue-700";
      case "contacted":
        return "bg-yellow-50 border border-yellow-100 text-yellow-700";
      case "qualified":
        return "bg-purple-50 border border-purple-100 text-purple-700";
      case "closed":
        return "bg-green-50 border border-green-100 text-green-700";
      case "rejected":
        return "bg-red-50 border border-red-100 text-red-700";
      default:
        return "bg-slate-50 border border-slate-100 text-slate-700";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "new":
        return "New Inquiry";
      case "contacted":
        return "Consulting";
      case "qualified":
        return "Qualified Deal";
      case "closed":
        return "Confirmed & Closed";
      case "rejected":
        return "Closed (No Deal)";
      default:
        return status;
    }
  };

  const filteredInquiries = inquiries.filter((item) => {
    if (filter === "All") return true;
    return item.status.toLowerCase() === filter.toLowerCase();
  });

  return (
    <div className="bg-base-300 md:py-18 md:px-28 py-20 min-h-screen text-left">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-playfair font-bold text-slate-800 mb-2">My Inquiries</h1>
          <p className="text-sm text-slate-500 font-semibold">
            Track and monitor the status of your guide, stay, dining, and activity inquiries
          </p>
        </div>

        {/* Tabs / Filters */}
        <div className="flex flex-wrap gap-2 mb-8 bg-white p-2.5 rounded-2xl border border-slate-150 shadow-sm font-sans text-xs">
          {["All", "New", "Contacted", "Qualified", "Closed"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${
                filter === tab
                  ? "bg-[#236b72] text-white"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Inquiries List */}
        {filteredInquiries.length > 0 ? (
          <div className="space-y-6 font-sans">
            {filteredInquiries.map((item) => {
              const deal = item.listingId || {};
              let imageUrl = deal.listingImage;
              if (imageUrl && !imageUrl.startsWith("http")) {
                imageUrl = imageUrl.startsWith("/") ? `${BASE_URL}${imageUrl}` : `${BASE_URL}/${imageUrl}`;
              }
              const defaultImg = "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=220&fit=crop";

              return (
                <div key={item._id} className="bg-white rounded-3xl p-6 border border-[#c6d7db] shadow-sm flex flex-col md:flex-row gap-6 justify-between items-start">
                  {/* Left Column - Deal Details */}
                  <div className="flex gap-4 items-start flex-1 min-w-0">
                    <img 
                      src={imageUrl || defaultImg} 
                      alt={deal.title || deal.overview} 
                      className="w-20 h-20 rounded-2xl object-cover bg-slate-200 border border-slate-150 shrink-0" 
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = defaultImg;
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap gap-2 items-center mb-1">
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${getStatusBadgeClass(item.status)}`}>
                          {getStatusLabel(item.status)}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold">
                          Inquired on: {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <h3 className="text-base font-extrabold text-[#0f4d54] truncate">
                        {deal.title || deal.overview || "Deal Details"}
                      </h3>
                      
                      <div className="flex items-center gap-1.5 text-slate-400 text-xs mt-1">
                        <FiMapPin className="shrink-0" />
                        <span className="truncate">{deal.city ? `${deal.city}, ${deal.country}` : "Various Locations"}</span>
                      </div>

                      {/* Submitted details summary */}
                      <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                        {item.travelDates && (
                          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-150 px-2.5 py-1 rounded-xl">
                            <FaCalendarAlt className="text-[#236b72]" />
                            <span>{item.travelDates}</span>
                          </div>
                        )}
                        {item.travelersCount && (
                          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-150 px-2.5 py-1 rounded-xl">
                            <FaUserFriends className="text-[#236b72]" />
                            <span>{item.travelersCount} traveler{item.travelersCount > 1 ? 's' : ''}</span>
                          </div>
                        )}
                        {item.budgetRange && (
                          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-150 px-2.5 py-1 rounded-xl">
                            <FaMoneyBillWave className="text-[#236b72]" />
                            <span>Budget: {item.budgetRange}</span>
                          </div>
                        )}
                      </div>

                      {/* Customer Inquiry Message */}
                      <div className="mt-3 bg-slate-50 border border-slate-150/70 p-3 rounded-2xl text-xs text-slate-600">
                        <p className="font-bold text-slate-700 mb-1 flex items-center gap-1">
                          <FiMessageSquare className="text-sm" /> Message:
                        </p>
                        <p className="italic leading-relaxed">{item.message}</p>
                      </div>

                      {/* Admin Updates / Feedback */}
                      {item.adminNotes && (
                        <div className="mt-3.5 bg-green-50/50 border border-green-150 p-3.5 rounded-2xl text-xs text-green-800">
                          <p className="font-extrabold text-green-900 mb-1.5 flex items-center gap-1">
                            <FaClock className="text-xs shrink-0" /> Response from Consultant:
                          </p>
                          <p className="leading-relaxed font-semibold">{item.adminNotes}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column - Navigation/Actions */}
                  <div className="shrink-0 self-stretch flex flex-col justify-between items-end gap-4 min-w-[120px]">
                    <div className="text-right">
                      <p className="text-[10px] text-slate-400 font-extrabold uppercase">Deal Price</p>
                      <h4 className="text-lg font-black text-slate-800">${deal.offerPrice || deal.price || "N/A"}</h4>
                    </div>

                    <Link
                      to={`/traveldeals/${deal._id}`}
                      className="btn btn-sm btn-outline border-slate-350 hover:bg-slate-50 text-slate-650 hover:text-slate-800 rounded-xl w-full text-xs font-semibold cursor-pointer py-2 h-9 flex items-center justify-center"
                    >
                      View Deal
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/80 shadow-sm">
            <span className="text-5xl">📩</span>
            <h3 className="text-lg font-bold text-slate-800 mt-4 font-playfair">No inquiries matching filter</h3>
            <p className="text-sm text-slate-500 mt-1 mb-8 max-w-sm mx-auto font-sans font-medium">
              You haven't submitted any inquiry requests matching the "{filter}" status yet.
            </p>
            <Link
              to="/traveldeals"
              className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-xl px-8 cursor-pointer"
            >
              Browse Deals
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Inquiries;
