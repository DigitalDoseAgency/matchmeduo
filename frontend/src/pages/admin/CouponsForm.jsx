import { API_PATHS } from "@utils/config";
import axios, { AxiosError } from "axios";
import React, { useState, useEffect } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate, useLocation } from "react-router";
import useAdminStore from "@stores/admin-store";
import toast from "react-hot-toast";

const CouponsForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { accessToken } = useAdminStore();
  const [plans, setPlans] = useState([]);
  const editCoupon = location.state?.coupon;
  const [form, setForm] = useState({
    couponName: "",
    couponCode: "",
    description: "",
    discountType: "percentage",
    discountValue: "",
    INRPrice: "",
    USDPrice: "",
    selectedPlans: [],
    totalUsageLimit: "",
    perUserLimit: "",

    newUsersOnly: false,
    neverExpiry: false,
    startDate: "",
    expiryDate: "",
  });

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const togglePlan = (id) =>
    set(
      "selectedPlans",
      form.selectedPlans.includes(id)
        ? form.selectedPlans.filter((p) => p !== id)
        : [...form.selectedPlans, id],
    );

  const fetchActivePlans = async () => {
    try {
      const response = await axios.get(API_PATHS.SUBSCRIPTION.GET_ACTIVE);
      setPlans(response.data.data);
    } catch (error) {
      console.error("Error fetching plans:", error);
    }
  };

  useEffect(() => {
    fetchActivePlans();
  }, []);

  useEffect(() => {
    if (editCoupon) {
      console.log(editCoupon);
      setForm({
        couponName: editCoupon.couponName,
        couponCode: editCoupon.couponCode,
        description: editCoupon.description,
        discountType: editCoupon.discountType,
        discountValue: editCoupon.discountValue,
        INRPrice: editCoupon.INRPrice,
        USDPrice: editCoupon.USDPrice,
        selectedPlans: editCoupon.selectedPlans.map((p) => p._id ?? p),
        totalUsageLimit: editCoupon.totalUsageLimit,
        perUserLimit: editCoupon.perUserLimit,

        newUsersOnly: editCoupon.newUsersOnly,
        neverExpiry: editCoupon.neverExpiry,
        startDate: new Date(editCoupon.startDate).toISOString().slice(0, 10),
        expiryDate: new Date(editCoupon.expiryDate).toISOString().slice(0, 10),
      });
    }
  }, [editCoupon]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editCoupon) {
        const response = await axios.patch(
          API_PATHS.COUPONS.UPDATE_COUPON(editCoupon._id),
          form,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          },
        );
        if (response) {
          toast.success(response.data.message);
        }
      } else {
        const response = await axios.post(
          API_PATHS.COUPONS.CREATE_COUPON,
          form,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          },
        );
        toast.success(response.data.message);
      }
      navigate(-1);
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Error", error);
      }
    }
  };

  const sectionClass =
    "bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-4";
  const labelClass = "text-xs font-semibold text-primary mb-1 block";
  const inputClass =
    "input input-bordered w-full text-sm bg-white placeholder-gray-300 focus:outline-none focus:border-primary";

  return (
    <div className="bg-slate-50 min-h-screen p-6 md:p-8 w-full">
      {/* Header */}
      <div className="flex items-center gap-3 mb-1">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-gray-200 rounded-full transition-colors text-primary"
        >
          <FiArrowLeft size={22} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-primary tracking-tight">
            {editCoupon ? "Edit Coupon" : " Create Coupon"}
          </h1>
          <p className="text-gray-400 text-xs">
            Set discounts exclusively for MatchMeDuo subscription plans.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {/* Basic Details */}
        <div className={sectionClass}>
          <p className="text-sm font-semibold text-primary mb-1">
            Basic Details
          </p>
          <p className="text-xs text-gray-400 mb-4">
            Coupon name and other details
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className={labelClass}>Coupon name</label>
              <input
                className={inputClass}
                placeholder="Eg: Title: Welcome Offer"
                value={form.couponName}
                onChange={(e) => set("couponName", e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Coupon code</label>
              <input
                className={inputClass}
                placeholder="Eg: SLITRO0"
                value={form.couponCode}
                onChange={(e) => set("couponCode", e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <input
              className={inputClass}
              placeholder="Used during onboarding push for 1M subscription"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>
        </div>

        {/* Discount Settings */}
        <div className={sectionClass}>
          <p className="text-sm font-semibold text-primary mb-1">
            Discount Settings
          </p>
          <p className="text-xs text-gray-400 mb-4">
            Set the discount type and value
          </p>
          <div className="mb-4">
            <label className={labelClass}>Coupon name</label>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                <input
                  type="radio"
                  name="discountType"
                  className="radio radio-sm radio-primary"
                  value="percentage"
                  checked={form.discountType === "percentage"}
                  onChange={() => set("discountType", "percentage")}
                />
                Percentage (in %)
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                <input
                  type="radio"
                  name="discountType"
                  className="radio radio-sm radio-primary"
                  value="flat"
                  checked={form.discountType === "flat"}
                  onChange={() => set("discountType", "flat")}
                />
                Flat Amount (In INR)
              </label>
            </div>
          </div>
          <div>
            <label className={labelClass}>
              Discount value{" "}
              {form.discountType === "percentage" ? "(in %)" : ""}
            </label>
            {form.discountType === "percentage" ? (
              <input
                className={inputClass}
                placeholder="50"
                type="number"
                value={form.discountValue}
                onChange={(e) => set("discountValue", e.target.value)}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">
                    INR Amount
                  </label>
                  <input
                    className={inputClass}
                    placeholder="500"
                    type="number"
                    value={form.INRPrice}
                    onChange={(e) => set("INRPrice", e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">
                    USD Amount
                  </label>
                  <input
                    className={inputClass}
                    placeholder="6"
                    type="number"
                    value={form.USDPrice}
                    onChange={(e) => set("USDPrice", e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Subscription Plan Selection */}
        <div className={sectionClass}>
          <p className="text-sm font-semibold text-primary mb-1">
            Subscription Plan Selection
          </p>
          <p className="text-xs text-gray-400 mb-4">
            Select which plans this coupon applies to
          </p>
          <div className="space-y-3">
            {plans.map((plan) => (
              <label
                key={plan._id}
                className="flex items-start gap-3 p-3 border border-gray-100 rounded-xl cursor-pointer hover:bg-base-200 transition-colors"
              >
                <input
                  type="checkbox"
                  className="checkbox checkbox-sm checkbox-primary mt-0.5"
                  checked={form.selectedPlans.includes(plan._id)}
                  onChange={() => togglePlan(plan._id)}
                />
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    {plan.planName}
                  </p>
                  <p className="text-xs text-gray-400">{plan.subText}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Usage Rules */}
        <div className={sectionClass}>
          <p className="text-sm font-semibold text-primary mb-1">Usage Rules</p>
          <p className="text-xs text-gray-400 mb-4">
            Set up how this coupon can be used
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className={labelClass}>Total Usage Limit (Optional)</label>
              <input
                className={inputClass}
                placeholder="Eg: 1000"
                value={form.totalUsageLimit}
                onChange={(e) => set("totalUsageLimit", e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Per User Limit</label>
              <input
                className={inputClass}
                placeholder=""
                value={form.perUserLimit}
                onChange={(e) => set("perUserLimit", e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-3 border border-gray-100 rounded-xl">
            <div>
              <p className="text-sm font-medium text-gray-700">
                New Users Only
              </p>
              <p className="text-xs text-gray-400">
                Coupon works only for users who never bought any subscription
              </p>
            </div>
            <input
              type="checkbox"
              className="toggle toggle-primary toggle-sm"
              checked={form.newUsersOnly}
              onChange={(e) => set("newUsersOnly", e.target.checked)}
            />
          </div>
        </div>

        {/* Validity Settings */}
        <div className={sectionClass}>
          <p className="text-sm font-semibold text-primary mb-1">
            Validity Settings
          </p>
          <p className="text-xs text-gray-400 mb-4">
            Set when the coupon is active
          </p>
          <div className="flex items-center justify-between p-3 border border-gray-100 rounded-xl mb-4">
            <div>
              <p className="text-sm font-medium text-gray-700">Never Expiry</p>
              <p className="text-xs text-gray-400">
                Coupon remains valid forever and never expires
              </p>
            </div>
            <input
              type="checkbox"
              className="toggle toggle-primary toggle-sm"
              checked={form.neverExpiry}
              onChange={(e) => set("neverExpiry", e.target.checked)}
            />
          </div>
          {!form.neverExpiry && (
            <div>
              <p className="text-xs font-semibold text-primary mb-3">
                Set Validity Date
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Cover date</label>
                  <input
                    type="date"
                    className={inputClass}
                    value={form.startDate}
                    onChange={(e) => set("startDate", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass}>Expiry date</label>
                  <input
                    type="date"
                    className={inputClass}
                    value={form.expiryDate}
                    onChange={(e) => set("expiryDate", e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-1 pb-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn btn-outline btn-sm rounded-lg border-gray-300 text-gray-600 hover:bg-gray-100 hover:border-gray-300 hover:text-gray-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-sm bg-primary text-white hover:bg-accent rounded-lg px-6"
          >
            {editCoupon ? "Update Coupon" : "  Create Coupon"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CouponsForm;
