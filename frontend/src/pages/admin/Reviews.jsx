import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAdminStore from "@stores/admin-store";
import {
  FiCheckCircle,
  FiXCircle,
  FiTrash2,
  FiSearch,
  FiFilter,
  FiStar,
  FiMessageSquare,
  FiPercent,
  FiBarChart2,
  FiTrendingUp
} from "react-icons/fi";
import toast from "react-hot-toast";

export default function Reviews() {
  const { accessToken } = useAdminStore();
  const authHeader = { Authorization: `Bearer ${accessToken}` };

  const [reviews, setReviews] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("pending");
  const [ratingFilter, setRatingFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 15,
      };

      if (statusFilter !== "All") params.status = statusFilter;
      if (ratingFilter !== "All") params.rating = ratingFilter;
      if (categoryFilter !== "All") params.category = categoryFilter.toLowerCase();
      if (search.trim()) params.search = search;

      const res = await axios.get(API_PATHS.REVIEWS.ADMIN_QUEUE, {
        headers: authHeader,
        params,
      });

      if (res.data?.success) {
        setReviews(res.data.data);
        setTotalPages(res.data.pagination?.totalPages || 1);
      }
    } catch (err) {
      console.error("Failed to fetch reviews queue", err);
      toast.error("Failed to load review queue");
    } finally {
      setLoading(false);
    }
  }, [accessToken, statusFilter, ratingFilter, categoryFilter, search, page]);

  const fetchAnalytics = useCallback(async () => {
    try {
      setAnalyticsLoading(true);
      const res = await axios.get(API_PATHS.REVIEWS.ANALYTICS, {
        headers: authHeader,
      });
      if (res.data?.success) {
        setAnalytics(res.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch reviews analytics", err);
    } finally {
      setAnalyticsLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const handleUpdateStatus = async (reviewId, newStatus) => {
    try {
      const res = await axios.patch(
        API_PATHS.REVIEWS.ADMIN_STATUS(reviewId),
        { status: newStatus },
        { headers: authHeader }
      );

      if (res.data?.success) {
        toast.success(`Review status updated to ${newStatus}`);
        setReviews((prev) =>
          prev.map((r) => (r._id === reviewId ? { ...r, status: newStatus } : r))
        );
        fetchAnalytics(); // Refresh stats
      }
    } catch (err) {
      console.error("Failed to moderate review status", err);
      toast.error("Failed to update status");
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to permanently delete this review?")) return;

    try {
      const res = await axios.delete(
        API_PATHS.REVIEWS.ADMIN_DELETE(reviewId),
        { headers: authHeader }
      );

      if (res.data?.success) {
        toast.success("Review deleted successfully");
        setReviews((prev) => prev.filter((r) => r._id !== reviewId));
        fetchAnalytics(); // Refresh stats
      }
    } catch (err) {
      console.error("Failed to delete review", err);
      toast.error("Failed to delete review");
    }
  };

  const renderStars = (rating) => {
    return (
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <FiStar
            key={i}
            className={`w-3.5 h-3.5 ${
              i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="p-6 md:p-10 space-y-8 bg-[#f8fafc] min-h-screen text-slate-800 text-left">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 font-playfair mb-2">
          Review Moderation
        </h1>
        <p className="text-sm text-slate-500 font-medium">
          Approve or reject listing reviews, verify customer claims, and check ratings metrics.
        </p>
      </div>

      {/* Analytics Summary Panel */}
      {!analyticsLoading && analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Reviews</p>
              <h3 className="text-2xl font-extrabold text-slate-800">{analytics.volume?.total || 0}</h3>
              <p className="text-[10px] text-slate-400 font-bold">{analytics.volume?.pending || 0} pending moderation</p>
            </div>
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <FiMessageSquare className="w-6 h-6" />
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average Rating</p>
              <h3 className="text-2xl font-extrabold text-[#236b72] flex items-center gap-1">
                {analytics.overallAvgRating || 0} <FiStar className="fill-yellow-400 text-yellow-400 w-5 h-5 inline" />
              </h3>
              <p className="text-[10px] text-slate-400 font-bold">Across approved reviews</p>
            </div>
            <div className="w-12 h-12 bg-yellow-50 text-yellow-600 rounded-xl flex items-center justify-center">
              <FiStar className="w-6 h-6" />
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Most Reviewed Cat</p>
              <h3 className="text-lg font-extrabold text-slate-800 capitalize">{analytics.categories?.mostReviewed || "N/A"}</h3>
              <p className="text-[10px] text-slate-400 font-bold">Highest feedback volume</p>
            </div>
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
              <FiBarChart2 className="w-6 h-6" />
            </div>
          </div>

          {/* Card 4 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Highest Rated Cat</p>
              <h3 className="text-lg font-extrabold text-slate-800 capitalize">{analytics.categories?.highestRated || "N/A"}</h3>
              <p className="text-[10px] text-slate-400 font-bold">Top score category</p>
            </div>
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
              <FiTrendingUp className="w-6 h-6" />
            </div>
          </div>
        </div>
      )}

      {/* Filters Area */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <FiSearch className="absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, review keywords, email, or listing..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="input input-bordered w-full pl-10 rounded-xl bg-white border-slate-200 text-sm focus:outline-none focus:border-[#236b72]"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="select select-bordered select-sm bg-white rounded-xl border-slate-200 text-xs font-semibold focus:outline-none h-9 text-slate-700"
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="All">All Statuses</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase">Rating:</span>
            <select
              value={ratingFilter}
              onChange={(e) => {
                setRatingFilter(e.target.value);
                setPage(1);
              }}
              className="select select-bordered select-sm bg-white rounded-xl border-slate-200 text-xs font-semibold focus:outline-none h-9 text-slate-700"
            >
              <option value="All">All Ratings</option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} Stars
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase">Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="select select-bordered select-sm bg-white rounded-xl border-slate-200 text-xs font-semibold focus:outline-none h-9 text-slate-700"
            >
              <option value="All">All Categories</option>
              <option value="Travel">Travel</option>
              <option value="Hotel">Hotel</option>
              <option value="Restaurant">Restaurant</option>
              <option value="Activity">Activity</option>
            </select>
          </div>
        </div>
      </div>

      {/* Moderation List Container */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <span className="loading loading-spinner text-[#236b72] loading-lg"></span>
        </div>
      ) : reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((item) => (
            <div
              key={item._id}
              className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row gap-6 justify-between items-start"
            >
              {/* Review Content Info */}
              <div className="space-y-3 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  {renderStars(item.rating)}
                  <span className="text-xs text-slate-400 font-bold">
                    Submitted on: {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      item.status === "approved"
                        ? "bg-emerald-50 text-emerald-700"
                        : item.status === "rejected"
                        ? "bg-red-50 text-red-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {item.status}
                  </span>
                  {item.isVerifiedLead && (
                    <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-blue-100">
                      ✓ Verified Customer Inquiry
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <h4 className="font-extrabold text-slate-900 text-base">{item.title}</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.review}</p>
                </div>

                {/* Review Images */}
                {item.images && item.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {item.images.map((url, i) => (
                      <a
                        key={i}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-16 h-16 rounded-xl overflow-hidden border border-slate-100 hover:opacity-95"
                      >
                        <img src={url} className="w-full h-full object-cover" alt="Review attachment" />
                      </a>
                    ))}
                  </div>
                )}

                {/* Listing metadata info */}
                {item.listingId && (
                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl flex items-center justify-between text-xs mt-3">
                    <span className="font-bold text-slate-600 truncate max-w-sm">
                      Listing: {item.listingId.title || item.listingId.overview}
                    </span>
                    <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full uppercase text-[9px] font-bold">
                      {item.listingId.category}
                    </span>
                  </div>
                )}
              </div>

              {/* User details & Action panel */}
              <div className="lg:w-72 border-t lg:border-t-0 lg:border-l border-slate-150 pt-4 lg:pt-0 lg:pl-6 space-y-4 shrink-0 self-stretch flex flex-col justify-between">
                <div className="space-y-1">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wide">Submitted By</p>
                  <h5 className="font-bold text-slate-800 text-sm">
                    {item.userId ? `${item.userId.firstname} ${item.userId.lastname}` : "Anonymous"}
                  </h5>
                  <p className="text-xs text-slate-500 font-semibold">{item.userId?.email || "No email"}</p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {item.status !== "approved" && (
                    <button
                      onClick={() => handleUpdateStatus(item._id, "approved")}
                      className="btn btn-xs bg-emerald-600 hover:bg-emerald-700 text-white border-none rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <FiCheckCircle /> Approve
                    </button>
                  )}
                  {item.status !== "rejected" && (
                    <button
                      onClick={() => handleUpdateStatus(item._id, "rejected")}
                      className="btn btn-xs bg-amber-500 hover:bg-amber-600 text-white border-none rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <FiXCircle /> Reject
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteReview(item._id)}
                    className="btn btn-xs btn-outline border-red-200 hover:border-red-600 text-red-500 hover:bg-red-50 rounded-lg font-bold flex items-center gap-1 cursor-pointer ml-auto"
                  >
                    <FiTrash2 /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-6 select-none text-xs font-bold text-slate-500">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="btn btn-sm btn-outline border-slate-200 rounded-xl cursor-pointer disabled:opacity-40"
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="btn btn-sm btn-outline border-slate-200 rounded-xl cursor-pointer disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Empty queue state */
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
          <span className="text-5xl">📋</span>
          <h3 className="text-lg font-extrabold text-slate-800 mt-4 font-playfair">Review queue is empty</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto font-sans font-medium">
            There are no reviews matching the status "{statusFilter}" or category filters.
          </p>
        </div>
      )}
    </div>
  );
}
