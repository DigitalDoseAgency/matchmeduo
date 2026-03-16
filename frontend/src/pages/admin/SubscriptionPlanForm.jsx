import { API_PATHS } from "@utils/config";
import axios, { AxiosError } from "axios";
import React, { useState, useEffect } from "react";
import { FiArrowLeft, FiPlus, FiX } from "react-icons/fi";
import { useNavigate, useLocation } from "react-router";
import useAdminStore from "@stores/admin-store";
import toast from "react-hot-toast";

const SubscriptionPlanForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { accessToken } = useAdminStore();
  const editPlan = location.state?.plan;

  const [formData, setFormData] = useState({
    planName: "",
    duration: "",
    priceINR: "",
    offerPriceINR: "",
    priceUSD: "",
    offerPriceUSD: "",
    subText: "",
    benefits: [""],
  });

  useEffect(() => {
    if (editPlan) {
      setFormData({
        planName: editPlan.planName,
        duration: editPlan.duration,
        priceINR: editPlan.price?.find((p) => p.currency === "INR")?.value,
        offerPriceINR: editPlan.offerPrice?.find((p) => p.currency === "INR")
          ?.value,
        priceUSD: editPlan.price?.find((p) => p.currency === "USD")?.value,
        offerPriceUSD: editPlan.offerPrice?.find((p) => p.currency === "USD")
          ?.value,
        subText: editPlan.subText,
        benefits: editPlan.benefits?.length > 0 ? editPlan.benefits : [""],
      });
    }
  }, [editPlan]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addBenefit = () => {
    setFormData((prev) => ({ ...prev, benefits: [...prev.benefits, ""] }));
  };

  const removeBenefit = (index) => {
    setFormData((prev) => ({
      ...prev,
      benefits: prev.benefits.filter((_, i) => i !== index),
    }));
  };

  const updateBenefit = (index, value) => {
    setFormData((prev) => {
      const newBenefits = [...prev.benefits];
      newBenefits[index] = value;
      return { ...prev, benefits: newBenefits };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        planName: formData.planName,
        duration: formData.duration,
        price: [
          { currency: "INR", value: formData.priceINR },
          { currency: "USD", value: formData.priceUSD },
        ],
        offerPrice: [
          { currency: "INR", value: formData.offerPriceINR },
          { currency: "USD", value: formData.offerPriceUSD },
        ],
        subText: formData.subText,
        benefits: formData.benefits,
      };

      if (editPlan) {
        const response = await axios.patch(
          API_PATHS.SUBSCRIPTION.UPDATE_PLAN(editPlan._id),
          payload,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );
        toast.success(response.data.message);
      } else {
        const response = await axios.post(
          API_PATHS.SUBSCRIPTION.CREATE_PLAN,
          payload,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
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

  return (
    <div className="bg-slate-50 min-h-screen p-6 md:p-8 font-sans w-full">
      {/* Header section */}
      <div className="mb-6 flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 bg-transparent hover:bg-gray-200 rounded-full transition-colors flex items-center justify-center -ml-2 text-[#1a4f4c]"
        >
          <FiArrowLeft size={25} />
        </button>
        <h1 className="text-2xl font-bold text-[#1a4f4c] tracking-tight">
          {editPlan ? "Edit plan" : "Create new plan"}
        </h1>
      </div>

      {/* Form Container */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Plan Name */}
            <div className="flex flex-col gap-2">
              <label className="text-[#1a4f4c] font-semibold text-sm">
                Plan name
              </label>
              <input
                type="text"
                value={formData.planName}
                onChange={(e) => handleChange("planName", e.target.value)}
                placeholder="Enter Your plan name"
                className="input input-bordered w-full text-sm border-gray-200 focus:outline-teal-500 rounded-lg bg-white placeholder-gray-300"
              />
            </div>

            {/* Duration */}
            <div className="flex flex-col gap-2">
              <label className="text-[#1a4f4c] font-semibold text-sm">
                Duration
              </label>
              <select
                value={formData.duration}
                onChange={(e) => handleChange("duration", e.target.value)}
                className="select select-bordered w-full text-sm border-gray-200 focus:outline-teal-500 rounded-lg bg-white text-gray-700 font-normal"
              >
                <option disabled value="">
                  Select duration
                </option>
                <option value="Monthly">Monthly</option>
                <option value="3Months">3 Months</option>
                <option value="6Months">6 Months</option>
                <option value="Yearly">Yearly</option>
              </select>
            </div>

            {/* Price */}
            <div className="flex flex-col gap-2">
              <label className="text-[#1a4f4c] font-semibold text-sm">
                priceINR
              </label>
              <input
                type="number"
                value={formData.priceINR}
                onChange={(e) => handleChange("priceINR", e.target.value)}
                placeholder="Plan price"
                className="input input-bordered w-full text-sm border-gray-200 focus:outline-teal-500 rounded-lg bg-white placeholder-gray-300"
              />
            </div>

            {/* Offer Price */}
            <div className="flex flex-col gap-2">
              <label className="text-[#1a4f4c] font-semibold text-sm">
                offerPriceINR
              </label>
              <input
                type="number"
                value={formData.offerPriceINR}
                onChange={(e) => handleChange("offerPriceINR", e.target.value)}
                placeholder="Offer price"
                className="input input-bordered w-full text-sm border-gray-200 focus:outline-teal-500 rounded-lg bg-white placeholder-gray-300"
              />
            </div>

            {/* Price USD */}
            <div className="flex flex-col gap-2">
              <label className="text-[#1a4f4c] font-semibold text-sm">
                PriceUSD
              </label>
              <input
                type="number"
                value={formData.priceUSD}
                onChange={(e) => handleChange("priceUSD", e.target.value)}
                placeholder="Plan price (USD)"
                className="input input-bordered w-full text-sm border-gray-200 focus:outline-teal-500 rounded-lg bg-white placeholder-gray-300"
              />
            </div>

            {/* Offer Price USD */}
            <div className="flex flex-col gap-2">
              <label className="text-[#1a4f4c] font-semibold text-sm">
                OfferPriceUSD
              </label>
              <input
                type="number"
                value={formData.offerPriceUSD}
                onChange={(e) => handleChange("offerPriceUSD", e.target.value)}
                placeholder="Offer price (USD)"
                className="input input-bordered w-full text-sm border-gray-200 focus:outline-teal-500 rounded-lg bg-white placeholder-gray-300"
              />
            </div>
          </div>

          {/* Subtext */}
          <div className="flex flex-col gap-2 mb-8">
            <label className="text-[#1a4f4c] font-semibold text-sm">
              SubText
            </label>
            <input
              type="text"
              value={formData.subText}
              onChange={(e) => handleChange("subText", e.target.value)}
              placeholder="Enter subtext for Plan"
              className="input input-bordered w-full text-sm border-gray-200 focus:outline-teal-500 rounded-lg bg-white placeholder-gray-300"
            />
          </div>

          {/* Benefits Section */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[#1a4f4c] font-semibold text-sm">Benefits</h3>
              <button
                type="button"
                onClick={addBenefit}
                className="p-1 border border-gray-300 text-[#1a4f4c] rounded-md hover:bg-gray-50 transition-colors"
              >
                <FiPlus className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {formData.benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#34d399] shrink-0"></div>
                  <input
                    type="text"
                    value={benefit}
                    onChange={(e) => updateBenefit(index, e.target.value)}
                    placeholder="Eg. Unlimited profile browsing"
                    className="input input-bordered w-full text-sm border-gray-200 focus:outline-teal-500 rounded-xl bg-white placeholder-gray-300"
                  />
                  <button
                    type="button"
                    onClick={() => removeBenefit(index)}
                    className="p-1 text-gray-400 hover:text-red-500 transition-colors shrink-0"
                  >
                    <FiX className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-center">
            <button
              type="submit"
              className="bg-[#2a7a76] hover:bg-[#20635f] text-white px-8 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              {editPlan ? "Update plan" : "Add new plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubscriptionPlanForm;
