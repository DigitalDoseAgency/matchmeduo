import React, { useEffect, useState } from "react";
import useUserStore from "@stores/user-store";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import toast from "react-hot-toast";
import { FaStar, FaTrash, FaLock } from "react-icons/fa";
import { FiMapPin } from "react-icons/fi";

const SavedListings = () => {
  const { accessToken, isAuthenticated } = useUserStore();
  const [savedListings, setSavedListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchSavedListings = async () => {
    try {
      const response = await axios.get(API_PATHS.LISTING.GET_SAVED_ALL, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (response.data.success) {
        setSavedListings(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching saved listings:", error);
      toast.error("Failed to load saved listings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchSavedListings();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const handleRemove = async (listingId) => {
    // Optimistic update
    const previousSaved = [...savedListings];
    setSavedListings(prev => prev.filter(item => item.id !== listingId));
    
    try {
      const response = await axios.delete(API_PATHS.LISTING.SAVE(listingId), {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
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
          <h1 className="text-2xl font-playfair font-bold text-slate-800 mb-3">Saved Listings</h1>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            Please log in to view and manage your saved deals.
          </p>
          <button
            onClick={() => navigate("/auth", { state: { redirectTo: "/account/saved-listings" } })}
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

  return (
    <div className="bg-base-300 md:py-18 md:px-28 py-20 min-h-screen text-left">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-playfair font-bold text-slate-800 mb-2">Saved Listings</h1>
          <p className="text-sm text-slate-500 font-semibold">
            Manage your favorited travel packages, hotel stays, restaurant deals, and activities
          </p>
        </div>

        {/* Content */}
        {savedListings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedListings.map((item) => (
              <div 
                key={item.id} 
                className="bg-white rounded-[24px] border border-[#c6d7db] p-4 flex flex-col hover:shadow-md transition-shadow duration-200"
              >
                {/* Image & Status Badge */}
                <div className="relative w-full h-48 rounded-[18px] overflow-hidden mb-4 shrink-0 font-sans">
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

                {/* Listing Details */}
                <div className="flex flex-col flex-1 font-sans">
                  {/* Rating */}
                  <div className="flex items-center gap-1.5 mb-2">
                    <FaStar className="text-[#236b72] text-sm" />
                    <span className="text-sm font-bold text-[#236b72]">{item.rating}</span>
                  </div>

                  {/* Title (Overview) */}
                  <h4 className="font-bold text-[#0f4d54] text-lg leading-tight mb-2 tracking-tight line-clamp-2 min-h-[3rem]">
                    {item.desc.split(" | ")[1] || item.desc}
                  </h4>

                  {/* Location */}
                  <div className="flex items-center gap-1.5 text-[#236b72] text-sm mb-2">
                    <FiMapPin className="text-base shrink-0" />
                    <span className="font-medium truncate">{item.location}</span>
                  </div>

                  {/* Price */}
                  <div className="text-[#0f4d54] font-bold text-lg mb-3">
                    ${item.rawPrice}
                  </div>

                  {/* Category & Saved Date */}
                  <div className="flex justify-between items-center text-[10px] text-slate-500 mb-4 border-t border-slate-100 pt-3">
                    <span className="capitalize font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                      {item.category}
                    </span>
                    <span>
                      Saved on: {new Date(item.savedAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="mt-auto flex items-center gap-3">
                    <button
                      onClick={() => navigate(`/traveldeals/${item.id}`)}
                      className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none text-xs font-semibold rounded-xl h-10 min-h-0 flex-1 cursor-pointer"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => handleRemove(item.id)}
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
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/80 shadow-sm">
            <span className="text-5xl">❤️</span>
            <h3 className="text-lg font-bold text-slate-800 mt-4 font-playfair">No saved listings yet</h3>
            <p className="text-sm text-slate-500 mt-1 mb-8 max-w-sm mx-auto font-sans font-medium">
              Explore our B2B marketplace travel deals and save your favorites to view them later.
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

export default SavedListings;
