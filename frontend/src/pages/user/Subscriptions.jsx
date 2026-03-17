import React, { useState, useEffect } from "react";
import { FaCheck, FaTimes } from "react-icons/fa";
import { API_PATHS } from "../../utils/config";
import { useNavigate } from "react-router";
import axios from "axios";
import useUserStore from "@stores/user-store";

const Subscriptions = () => {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const { accessToken, user } = useUserStore();

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await axios.get(API_PATHS.SUBSCRIPTION.GET_ACTIVE);
      setPlans(response.data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgradeClick = (plan) => {
    if (!accessToken) {
      navigate("/auth");
    } else {
      navigate("/subscriptionPayment", { state: { plan } });
    }
  };

  const getVisiblePlans = () => {
    if (plans.length <= 3) return plans;
    return Array.from(
      { length: 3 },
      (_, i) => plans[(currentSlide + i) % plans.length],
    );
  };

  const comparisonData = [
    { feature: "Daily Profile Browsing", key: "dailyBrowsing" },
    { feature: "Daily swiping", key: "dailySwiping" },
    { feature: "Advanced Filters", key: "advancedFilters" },
    { feature: "AI Match Itinerary", key: "aiMatchItinerary" },
    { feature: "AI Companionship", key: "aiCompanionship" },
    { feature: "Background Check", key: "backgroundCheck" },
    { feature: "RSVP Integration", key: "rsvpIntegration" },
    { feature: "In-app Calls", key: "inAppCalls" },
    { feature: "Priority Support", key: "prioritySupport" },
    { feature: "Verified Undo Badge", key: "verifiedUndoBadge" },
    { feature: "Video verification", key: "videoVerification" },
    { feature: "Exclusive Events", key: "exclusiveEvents" },
  ];

  const getComparisonValue = (plan, key) => {
    const benefitMap = {
      dailyBrowsing: plan.planName === "Explorer" ? "₹0-15" : "Unlimited",
      dailySwiping: plan.planName === "Explorer" ? true : "Unlimited",
      advancedFilters: plan.planName !== "Explorer",
      aiMatchItinerary: plan.planName !== "Explorer",
      aiCompanionship:
        plan.planName === "Explorer"
          ? "Basic"
          : plan.planName === "Duo+ Traveller"
            ? "1 Advanced"
            : "Unlimited",
      backgroundCheck:
        plan.planName === "Explorer"
          ? false
          : plan.planName === "Duo+ Traveller"
            ? "Basic"
            : "Comprehensive",
      rsvpIntegration: plan.planName !== "Explorer",
      inAppCalls: plan.planName !== "Explorer",
      prioritySupport: plan.planName === "Duo6 Elite Traveller",
      verifiedUndoBadge: plan.planName === "Duo6 Elite Traveller",
      videoVerification: plan.planName === "Duo6 Elite Traveller",
      exclusiveEvents: plan.planName === "Duo6 Elite Traveller",
    };
    return benefitMap[key];
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200 py-16 px-4 mt-18">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-extrabold text-primary mb-4">
          Choose the Perfect Plan for Your Travel Journey
        </h1>
        <p className="text-lg text-accent max-w-3xl mx-auto">
          Find the right partner, plan unforgettable trips, and explore your
          world.
        </p>
      </div>

      <div className="max-w-7xl mx-auto mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {getVisiblePlans().map((plan) => {
            const isUSD = user && user.country?.toLowerCase() !== "india";
            const currency = isUSD ? "USD" : "INR";
            const symbol = isUSD ? "$" : "₹";

            const price =
              plan.price.find((p) => p.currency === currency)?.value || 0;
            const offerPrice =
              plan.offerPrice.find((p) => p.currency === currency)?.value || 0;
            const discount = price - offerPrice;

            return (
              <div
                key={plan._id}
                className="bg-white shadow-xl rounded-2xl transition-all hover:scale-105 hover:shadow-2xl"
              >
                <div className="p-6">
                  <h2 className="text-center text-3xl font-bold text-gray-800 mb-2">
                    {plan.planName}
                  </h2>
                  <p className="text-center text-sm text-gray-500 mb-4">
                    {plan.subText}
                  </p>

                  <div className="text-center mb-6">
                    <div className="flex items-center justify-center gap-3">
                      <span className="text-5xl font-extrabold text-teal-600">
                        {symbol}
                        {offerPrice}
                      </span>
                      {discount > 0 && (
                        <span className="text-xl line-through text-gray-400">
                          {symbol}
                          {price}
                        </span>
                      )}
                      <span>/ {plan.duration}</span>
                    </div>
                    {discount > 0 && (
                      <span className="inline-block mt-2 bg-yellow-400 text-gray-900 px-3 py-1 rounded-full text-xs font-bold">
                        Save {symbol}
                        {discount}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleUpgradeClick(plan)}
                    className={`btn w-full mb-6 text-white ${
                      plan.isBestseller
                        ? "bg-teal-600 hover:bg-teal-700"
                        : "bg-gray-600 hover:bg-gray-700"
                    }`}
                  >
                    {price === 0 ? "Get Started Free" : "Upgrade Now"}
                  </button>

                  <div>
                    <h3 className="font-bold text-gray-800 text-sm uppercase mb-4">
                      What's Included
                    </h3>
                    <ul className="space-y-3 max-h-80 overflow-y-auto">
                      {plan.benefits.map((benefit, i) => (
                        <li
                          key={i}
                          className="flex items-start text-sm text-gray-600"
                        >
                          <div className="w-5 h-5 rounded-full bg-teal-500 flex items-center justify-center mr-3 mt-0.5">
                            <FaCheck className="text-white" size={10} />
                          </div>
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {plans.length > 3 && (
          <div className="flex justify-center gap-2 mt-8">
            {plans.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === currentSlide
                    ? "bg-teal-600 w-8"
                    : "bg-gray-300 hover:bg-gray-400"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-gray-800 mb-3">
            Compare Plans
          </h2>
          <p className="text-gray-600">
            Choose the plan that fits your travel needs
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr className="border-b-2">
                <th className="text-gray-700 font-semibold">Features</th>
                {plans.map((plan) => (
                  <th
                    key={plan._id}
                    className="text-gray-700 font-semibold text-center"
                  >
                    {plan.planName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparisonData.map((row, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="text-gray-700">{row.feature}</td>
                  {plans.map((plan) => {
                    const value = getComparisonValue(plan, row.key);
                    return (
                      <td key={plan._id} className="text-center">
                        {typeof value === "boolean" ? (
                          value ? (
                            <FaCheck className="text-teal-600 mx-auto" />
                          ) : (
                            <FaTimes className="text-red-500 mx-auto" />
                          )
                        ) : (
                          <span className="text-teal-600 font-medium">
                            {value}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;
