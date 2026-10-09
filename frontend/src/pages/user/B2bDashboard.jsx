import React, { useEffect, useState } from "react";
import useUserStore from "@stores/user-store";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS, BASE_URL } from "@utils/config";
import toast from "react-hot-toast";
import { 
  FaStar, 
  FaTrash, 
  FaLock, 
  FaCalendarAlt, 
  FaUserFriends, 
  FaMoneyBillWave, 
  FaClock,
  FaBookmark,
  FaPaperPlane,
  FaCheckCircle
} from "react-icons/fa";
import { FiMapPin, FiMessageSquare } from "react-icons/fi";

const B2bDashboard = () => {
  const { accessToken, isAuthenticated, user } = useUserStore();
  const [savedListings, setSavedListings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [listingRequests, setListingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("saved"); // "saved", "inquiries" or "invites"
  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch Saved Listings
      const savedRes = await axios.get(API_PATHS.LISTING.GET_SAVED_ALL, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      
      // Fetch Inquiries
      const inquiriesRes = await axios.get(API_PATHS.LEAD.MY, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      // Fetch Listing Requests
      const requestsRes = await axios.get(API_PATHS.LISTING_REQUEST.GET_ALL, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (savedRes.data.success) {
        setSavedListings(savedRes.data.data || []);
      }
      if (inquiriesRes.data.success) {
        setInquiries(inquiriesRes.data.data || []);
      }
      if (requestsRes.data.success) {
        setListingRequests(requestsRes.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching B2B dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateInviteStatus = async (requestId, status) => {
    try {
      const response = await axios.patch(API_PATHS.LISTING_REQUEST.UPDATE(requestId), { status }, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (response.data.success) {
        toast.success(`Invitation ${status} successfully`);
        // Update local listingRequests state
        setListingRequests(prev =>
          prev.map(r => r._id === requestId ? { ...r, status } : r)
        );
      }
    } catch (error) {
      console.error("Error updating invite status:", error);
      toast.error(error.response?.data?.message || "Failed to update invitation status");
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardData();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const handleRemoveSaved = async (listingId) => {
    // Optimistic update
    const previousSaved = [...savedListings];
    setSavedListings(prev => prev.filter(item => item.id !== listingId));
    
    try {
      const response = await axios.delete(API_PATHS.LISTING.SAVE(listingId), {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (response.data.success) {
        toast.success("Listing removed from saved");
      } else {
        setSavedListings(previousSaved);
        toast.error("Failed to remove saved listing");
      }
    } catch (error) {
      console.error("Error removing saved listing:", error);
      setSavedListings(previousSaved);
      toast.error("Error removing listing");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-base-300 min-h-screen py-20 px-4 flex flex-col justify-center items-center text-center">
        <div className="bg-white rounded-3xl p-10 max-w-md shadow-md border border-slate-100 flex flex-col items-center">
          <div className="w-16 h-16 bg-[#236b72]/10 rounded-full flex items-center justify-center mb-6">
            <FaLock className="text-[#236b72] text-2xl" />
          </div>
          <h1 className="text-2xl font-playfair font-bold text-slate-800 mb-3">Travel Deals Portal</h1>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            Please log in to access your B2B dashboard, view saved travel packages, and track inquiries.
          </p>
          <button
            onClick={() => navigate("/auth", { state: { redirectTo: "/account/b2b" } })}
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

  // Stats calculation
  const totalSaved = savedListings.length;
  const totalInquiries = inquiries.length;
  const activeInquiries = inquiries.filter(i => ["new", "contacted", "qualified"].includes(i.status)).length;
  const closedInquiries = inquiries.filter(i => i.status === "closed").length;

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

  return (
    <div className="bg-base-300 md:py-18 md:px-28 py-20 min-h-screen text-left">
      <div className=" mx-auto px-4">
        {/* Header */}
        <div className="my-8 text-center">
          <h1 className="text-3xl font-playfair font-bold text-slate-800 mb-2 ">My Travel Deals </h1>
          <p className="text-sm text-slate-500 font-semibold">
            Consolidated space to manage your favorited travel packages, hotels, and track submitted inquiries.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-3xl p-5 border border-[#c6d7db] shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 text-xl shrink-0">
              <FaBookmark />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase">Saved Deals</p>
              <h3 className="text-2xl font-black text-slate-800">{totalSaved}</h3>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#c6d7db] shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 text-xl shrink-0">
              <FaPaperPlane />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase">Total Inquiries</p>
              <h3 className="text-2xl font-black text-slate-800">{totalInquiries}</h3>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#c6d7db] shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 text-xl shrink-0">
              <FaClock />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase">Active Consulting</p>
              <h3 className="text-2xl font-black text-slate-800">{activeInquiries}</h3>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#c6d7db] shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-green-600 text-xl shrink-0">
              <FaCheckCircle />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase">Confirmed Deals</p>
              <h3 className="text-2xl font-black text-slate-800">{closedInquiries}</h3>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#c6d7db] shadow-sm flex items-center gap-4 col-span-2 md:col-span-1">
            <div className="w-12 h-12 bg-teal-50 rounded-2xl flex items-center justify-center text-[#236b72] text-xl shrink-0">
              <FaUserFriends />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase">Deal Invites</p>
              <h3 className="text-2xl font-black text-slate-800">{listingRequests.length}</h3>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 mb-8 font-sans overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab("saved")}
            className={`pb-4 px-6 font-bold text-sm transition-all border-b-2 whitespace-nowrap cursor-pointer ${
              activeTab === "saved"
                ? "border-[#236b72] text-[#236b72]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Saved Deals ({totalSaved})
          </button>
          <button
            onClick={() => setActiveTab("inquiries")}
            className={`pb-4 px-6 font-bold text-sm transition-all border-b-2 whitespace-nowrap cursor-pointer ${
              activeTab === "inquiries"
                ? "border-[#236b72] text-[#236b72]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            My Inquiries ({totalInquiries})
          </button>
          <button
            onClick={() => setActiveTab("invites")}
            className={`pb-4 px-6 font-bold text-sm transition-all border-b-2 whitespace-nowrap cursor-pointer ${
              activeTab === "invites"
                ? "border-[#236b72] text-[#236b72]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Deal Invites ({listingRequests.length})
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "saved" && (
          <div>
            {savedListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 font-sans">
                {savedListings.map((item) => (
                  <div 
                    key={item.id} 
                    className="bg-white rounded-[24px] border border-[#c6d7db] p-4 flex flex-col hover:shadow-md transition-shadow duration-200"
                  >
                    <div className="relative w-full h-48 rounded-[18px] overflow-hidden mb-4 shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      <span className="absolute top-3 left-3 bg-[#236b72] text-white text-xs font-semibold px-3 py-1 rounded-[10px]">
                        {item.badge}
                      </span>
                      {item.status && (
                        <span className={`absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-[10px] uppercase ${
                          item.status === "published" 
                            ? "bg-green-500 text-white" 
                            : item.status === "paused"
                            ? "bg-yellow-500 text-white"
                            : "bg-red-500 text-white"
                        }`}>
                          {item.status === "published" ? "Active" : item.status}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col flex-1">
                      <div className="flex items-center gap-1.5 mb-2">
                        <FaStar className="text-[#236b72] text-sm" />
                        <span className="text-sm font-bold text-[#236b72]">{item.rating}</span>
                      </div>

                      <h4 className="font-bold text-[#0f4d54] text-base leading-tight mb-2 tracking-tight line-clamp-2 min-h-[2.5rem]">
                        {item.desc?.split(" | ")[1] || item.desc}
                      </h4>

                      <div className="flex items-center gap-1.5 text-[#236b72] text-xs mb-2">
                        <FiMapPin className="text-base shrink-0" />
                        <span className="font-medium truncate">{item.location}</span>
                      </div>

                      <div className="text-[#0f4d54] font-bold text-base mb-3">
                        ${item.rawPrice}
                      </div>

                      <div className="flex justify-between items-center text-[10px] text-slate-500 mb-4 border-t border-slate-100 pt-3 mt-auto">
                        <span className="capitalize font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                          {item.category}
                        </span>
                        <span>
                          Saved on: {new Date(item.savedAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => navigate(`/traveldeals/${item.id}`)}
                          className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none text-xs font-semibold rounded-xl h-10 min-h-0 flex-1 cursor-pointer"
                        >
                          View Details
                        </button>
                        <button
                          onClick={() => handleRemoveSaved(item.id)}
                          className="btn btn-outline border-red-200 hover:border-red-500 text-red-500 hover:bg-red-50 rounded-xl w-10 h-10 min-h-0 p-0 flex items-center justify-center cursor-pointer"
                          title="Remove from Saved"
                        >
                          <FaTrash className="text-sm" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 shadow-sm font-sans">
                <span className="text-5xl">❤️</span>
                <h3 className="text-lg font-bold text-slate-800 mt-4 font-playfair">No saved deals yet</h3>
                <p className="text-sm text-slate-500 mt-1 mb-8 max-w-sm mx-auto font-medium">
                  Explore our B2B marketplace travel packages and save your favorites to see them here.
                </p>
                <Link
                  to="/traveldeals"
                  className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-xl px-8 cursor-pointer font-bold"
                >
                  Browse Travel Deals
                </Link>
              </div>
            )}
          </div>
        )}

        {activeTab === "inquiries" && (
          <div className="space-y-6 font-sans">
            {inquiries.length > 0 ? (
              inquiries.map((item) => {
                const deal = item.listingId || {};
                let imageUrl = deal.listingImage;
                if (imageUrl && !imageUrl.startsWith("http")) {
                  imageUrl = imageUrl.startsWith("/") ? `${BASE_URL}${imageUrl}` : `${BASE_URL}/${imageUrl}`;
                }
                const defaultImg = "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=220&fit=crop";

                return (
                  <div key={item._id} className="bg-white rounded-3xl p-6 border border-[#c6d7db] shadow-sm flex flex-col md:flex-row gap-6 justify-between items-start">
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

                        <div className="mt-3 bg-slate-50 border border-slate-150/70 p-3 rounded-2xl text-xs text-slate-600">
                          <p className="font-bold text-slate-700 mb-1 flex items-center gap-1">
                            <FiMessageSquare className="text-sm" /> Message:
                          </p>
                          <p className="italic leading-relaxed">{item.message}</p>
                        </div>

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

                    <div className="shrink-0 self-stretch flex flex-col justify-between items-end gap-4 min-w-[120px]">
                      <div className="text-right">
                        <p className="text-[10px] text-slate-400 font-extrabold uppercase">Price</p>
                        <h4 className="text-base font-black text-slate-800">${deal.offerPrice || deal.price || "N/A"}</h4>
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
              })
            ) : (
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 shadow-sm font-sans">
                <span className="text-5xl">📩</span>
                <h3 className="text-lg font-bold text-slate-800 mt-4 font-playfair">No inquiries submitted yet</h3>
                <p className="text-sm text-slate-500 mt-1 mb-8 max-w-sm mx-auto font-medium font-sans">
                  You haven't submitted any inquiry requests for marketplace deals yet.
                </p>
                <Link
                  to="/traveldeals"
                  className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-xl px-8 cursor-pointer font-bold"
                >
                  Browse Deals
                </Link>
              </div>
            )}
          </div>
        )}

        {activeTab === "invites" && (
          <div className="space-y-6 font-sans">
            {listingRequests.length > 0 ? (
              listingRequests.map((item) => {
                const deal = item.listingId || {};
                let imageUrl = deal.listingImage;
                if (imageUrl && !imageUrl.startsWith("http")) {
                  imageUrl = imageUrl.startsWith("/") ? `${BASE_URL}${imageUrl}` : `${BASE_URL}/${imageUrl}`;
                }
                const defaultImg = "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=220&fit=crop";

                const isSender = item.senderId?._id === user?._id;
                const buddy = isSender ? item.receiverId : item.senderId;
                const buddyName = buddy ? `${buddy.firstname || ""} ${buddy.lastname || ""}`.trim() : "Travel Buddy";
                const dealTitle = deal.overview ? (deal.overview.length > 45 ? deal.overview.substring(0, 45) + "..." : deal.overview) : (deal.category || "Travel Deal");

                return (
                  <div key={item._id} className="bg-white rounded-3xl p-6 border border-[#c6d7db] shadow-sm flex flex-col md:flex-row gap-6 justify-between items-start">
                    <div className="flex gap-4 items-start flex-1 min-w-0">
                      <img 
                        src={imageUrl || defaultImg} 
                        alt={dealTitle} 
                        className="w-20 h-20 rounded-2xl object-cover bg-slate-200 border border-slate-150 shrink-0" 
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = defaultImg;
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap gap-2 items-center mb-1">
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                            item.status === "accepted" ? "bg-green-50 border border-green-100 text-green-700" :
                            item.status === "rejected" ? "bg-red-50 border border-red-100 text-red-700" :
                            "bg-yellow-50 border border-yellow-100 text-yellow-700"
                          }`}>
                            {item.status}
                          </span>
                          <span className="text-[10px] text-slate-400 font-semibold">
                            Date: {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        
                        <h3 className="text-base font-extrabold text-[#0f4d54] truncate">
                          {dealTitle}
                        </h3>

                        <div className="flex items-center gap-2 mt-3 bg-slate-50 border border-slate-150/70 p-3 rounded-2xl w-fit">
                          <img 
                            src={buddy?.profilephoto || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"} 
                            alt={buddyName}
                            className="w-8 h-8 rounded-full object-cover border border-[#c6d7db]/40 shrink-0"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100";
                            }}
                          />
                          <p className="text-xs text-slate-600 font-medium">
                            {isSender ? (
                              <span>Sent Invite to: <strong className="text-slate-800">{buddyName}</strong></span>
                            ) : (
                              <span>Received Invite from: <strong className="text-slate-800">{buddyName}</strong></span>
                            )}
                          </p>
                        </div>

                        {/* Received & Pending Action Buttons */}
                        {!isSender && item.status === "pending" && (
                          <div className="mt-4 flex gap-2">
                            <button
                              onClick={() => handleUpdateInviteStatus(item._id, "accepted")}
                              className="btn btn-xs bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-lg cursor-pointer px-4 py-1.5 font-bold"
                            >
                              Accept Invitation
                            </button>
                            <button
                              onClick={() => handleUpdateInviteStatus(item._id, "rejected")}
                              className="btn btn-xs btn-outline border-red-400 hover:bg-red-50 text-red-500 rounded-lg cursor-pointer px-4 py-1.5 font-bold"
                            >
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 self-stretch flex flex-col justify-between items-end gap-4 min-w-[120px]">
                      <div className="text-right w-full">
                        <p className="text-[10px] text-slate-400 font-extrabold uppercase">Deal Category</p>
                        <h4 className="text-xs font-black text-slate-800 uppercase bg-[#eef5f6] border border-[#c6d7db] px-2.5 py-1 rounded-lg mt-1 w-full text-center inline-block">{deal.category || "Travel"}</h4>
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
              })
            ) : (
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 shadow-sm font-sans">
                <span className="text-5xl">👥</span>
                <h3 className="text-lg font-bold text-slate-800 mt-4 font-playfair">No invites yet</h3>
                <p className="text-sm text-slate-500 mt-1 mb-8 max-w-sm mx-auto font-medium font-sans">
                  You haven't sent or received any travel deal buddy invites yet.
                </p>
                <Link
                  to="/traveldeals"
                  className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-xl px-8 cursor-pointer font-bold"
                >
                  Browse Deals
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default B2bDashboard;
