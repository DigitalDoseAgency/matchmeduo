import React, { useState, useEffect } from "react";
import {
  FiArrowLeft,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiEye,
} from "react-icons/fi";
import { useNavigate } from "react-router";
import { API_PATHS } from "@utils/config";
import axios from "axios";
import useAdminStore from "@stores/admin-store";

const statusColors = {
  Active: "bg-green-500",
  Expired: "bg-red-400",
  Inactive: "bg-gray-400",
};

const Row = ({ label, value }) => (
  <div className="flex justify-between items-center py-2 border-b border-gray-50">
    <span className="text-xs text-gray-400 w-36 shrink-0">{label}</span>
    <span className="text-xs text-gray-700 font-medium text-right">
      {value}
    </span>
  </div>
);

const CouponsList = () => {
  const navigate = useNavigate();
  const [coupons, setCoupons] = useState([]);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [viewCoupon, setViewCoupon] = useState(null);

  const handleDelete = async () => {
    try {
      await axios.delete(API_PATHS.COUPONS.DELETE_COUPON(deleteId), {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setCoupons((prev) => prev.filter((c) => c._id !== deleteId));
    } catch (error) {
      console.error("Error deleting coupon:", error);
    } finally {
      setDeleteId(null);
    }
  };
  const { accessToken } = useAdminStore();

  const fetchCoupons = async () => {
    try {
      const response = await axios.get(API_PATHS.COUPONS.GET_ALL, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setCoupons(response.data.data);
    } catch (error) {
      console.error("Error fetching coupons:", error);
    }
  };
  useEffect(() => {
    fetchCoupons();
  }, []);

  const formatDiscount = (coupon) => {
    if (coupon.discountType === "percentage") return `${coupon.discountValue}%`;
    return `₹${coupon.INRPrice} / $${coupon.USDPrice}`;
  };

  const getStatus = (coupon) => {
    if (!coupon.isActive) return "Inactive";
    if (!coupon.neverExpiry && new Date(coupon.expiryDate) < new Date())
      return "Expired";
    return "Active";
  };

  const filtered = coupons.filter((c) => {
    return (
      c.couponCode.toLowerCase().includes(search.toLowerCase()) ||
      c.couponName.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="bg-slate-50 min-h-screen p-6 md:p-8 w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors text-primary"
          >
            <FiArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-primary tracking-tight">
              All Coupons
            </h1>
            <p className="text-xs text-gray-400">
              manage subscription discount coupons
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate("/admin/couponForm")}
          className="btn btn-sm bg-primary text-white hover:bg-accent rounded-lg px-5"
        >
          Add New Coupon
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <FiSearch
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={15}
          />
          <input
            className="input input-bordered w-full pl-9 text-sm bg-white placeholder-gray-400 focus:outline-none focus:border-primary"
            placeholder="Search by coupon code or name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-primary">
            Coupons ({filtered.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {[
                  "Coupon Code",
                  "Coupon Name",
                  "Discount",
                  "Valid Till",
                  "Usage",
                  "Status",
                  "Date Created",
                  "Action",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left text-xs font-semibold  px-6 py-3 whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((coupon) => {
                const couponStatus = getStatus(coupon);
                return (
                  <tr
                    key={coupon._id}
                    className="border-b border-gray-50 hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-4 text-primary font-medium text-xs whitespace-nowrap">
                      {coupon.couponCode}
                    </td>
                    <td className="px-6 py-4 text-primary text-xs whitespace-nowrap underline underline-offset-2 cursor-pointer">
                      {coupon.couponName}
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-xs whitespace-nowrap">
                      {formatDiscount(coupon)}
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-xs whitespace-nowrap">
                      {coupon.neverExpiry
                        ? "Never"
                        : new Date(coupon.expiryDate).toLocaleDateString(
                            "en-GB",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-xs whitespace-nowrap">
                      {coupon.usageCount ?? 0} / {coupon.totalUsageLimit || "∞"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium text-white ${statusColors[couponStatus]}`}
                      >
                        {couponStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-xs whitespace-nowrap">
                      {new Date(coupon.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setViewCoupon(coupon)}
                          className="text-gray-400 hover:text-primary transition-colors"
                        >
                          <FiEye size={15} />
                        </button>
                        <button
                          className="text-gray-400 hover:text-blue-700 transition-colors"
                          onClick={() =>
                            navigate("/admin/couponForm", {
                              state: { coupon },
                            })
                          }
                        >
                          <FiEdit2 size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteId(coupon._id)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center text-gray-400 text-sm py-10"
                  >
                    No coupons found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* View Coupon Modal */}
      {viewCoupon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-primary">
                Coupon Details
              </h3>
              <button
                onClick={() => setViewCoupon(null)}
                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
              >
                &times;
              </button>
            </div>
            <div className="space-y-3">
              <Row label="Coupon Name" value={viewCoupon.couponName} />
              <Row label="Coupon Code" value={viewCoupon.couponCode} />
              <Row label="Description" value={viewCoupon.description || "—"} />
              <Row
                label="Discount Type"
                value={
                  viewCoupon.discountType === "percentage"
                    ? "Percentage"
                    : "Flat Amount"
                }
              />
              <Row label="Discount" value={formatDiscount(viewCoupon)} />
              <Row
                label="Status"
                value={
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs text-white ${statusColors[getStatus(viewCoupon)]}`}
                  >
                    {getStatus(viewCoupon)}
                  </span>
                }
              />
              <Row
                label="Usage"
                value={`${viewCoupon.usageCount ?? 0} / ${viewCoupon.totalUsageLimit || "∞"}`}
              />
              <Row
                label="Per User Limit"
                value={viewCoupon.perUserLimit || "∞"}
              />

              <Row
                label="New Users Only"
                value={viewCoupon.newUsersOnly ? "Yes" : "No"}
              />
              <Row
                label="Never Expiry"
                value={viewCoupon.neverExpiry ? "Yes" : "No"}
              />
              {!viewCoupon.neverExpiry && (
                <>
                  <Row
                    label="Start Date"
                    value={
                      viewCoupon.startDate
                        ? new Date(viewCoupon.startDate).toLocaleDateString(
                            "en-GB",
                            { day: "numeric", month: "short", year: "numeric" },
                          )
                        : "—"
                    }
                  />
                  <Row
                    label="Expiry Date"
                    value={
                      viewCoupon.expiryDate
                        ? new Date(viewCoupon.expiryDate).toLocaleDateString(
                            "en-GB",
                            { day: "numeric", month: "short", year: "numeric" },
                          )
                        : "—"
                    }
                  />
                </>
              )}
              <Row
                label="Date Created"
                value={new Date(viewCoupon.createdAt).toLocaleDateString(
                  "en-GB",
                  { day: "numeric", month: "short", year: "numeric" },
                )}
              />
              {viewCoupon.selectedPlans?.length > 0 && (
                <Row
                  label="Applicable Plans"
                  value={viewCoupon.selectedPlans.map((p) => p.planName).join(", ")}
                />
              )}
            </div>
            <div className="flex justify-end mt-5">
              <button
                onClick={() => setViewCoupon(null)}
                className="btn btn-sm btn-outline border-gray-300 text-gray-600 hover:bg-gray-100 hover:border-gray-300 rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-80">
            <h3 className="text-base font-semibold text-primary mb-2">
              Delete Coupon
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Are you sure you want to delete this coupon? This action cannot be
              undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="btn btn-sm btn-outline border-gray-300 text-gray-600 hover:bg-gray-100 hover:border-gray-300 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="btn btn-sm bg-red-500 text-white hover:bg-red-600 rounded-lg"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CouponsList;
