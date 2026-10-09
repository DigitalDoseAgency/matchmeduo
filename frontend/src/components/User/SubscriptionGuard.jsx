import React from "react";
import { Navigate, Outlet } from "react-router";
import useUserStore from "../../stores/user-store";
import { useSubscription } from "../../hooks/useSubscription";
import { FaGem, FaClock, FaLock } from "react-icons/fa";
import { useNavigate } from "react-router";

const SubscriptionGuard = ({ requiredPlan = null, requiredFeature = null }) => {
  const { isAuthenticated } = useUserStore();
  const { isPremium, planName, benefits, status, isLoading } = useSubscription();
  const navigate = useNavigate();

  // 1. Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <span className="loading loading-spinner loading-lg text-teal-600"></span>
        <p className="text-gray-400 mt-2 text-sm">Validating subscription...</p>
      </div>
    );
  }

  // 2. Auth check
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  // 3. Plan validity checks
  const isExpired = status === "expired";
  const hasAccess = isPremium && 
    (!requiredPlan || planName?.toLowerCase() === requiredPlan.toLowerCase()) &&
    (!requiredFeature || benefits.some(b => b.toLowerCase().includes(requiredFeature.toLowerCase())));

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-[#dce8e8] flex items-center justify-center px-4 py-20">
        <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden p-8 flex flex-col items-center border border-gray-100">
          {/* Header Icon */}
          <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mb-6">
            {isExpired ? (
              <FaClock className="text-orange-500 text-3xl animate-pulse" />
            ) : (
              <FaLock className="text-teal-600 text-3xl" />
            )}
          </div>

          {/* Message */}
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-800 text-center mb-3">
            {isExpired ? "Subscription Expired" : "Premium Feature Locked"}
          </h2>
          <p className="text-gray-500 text-center text-sm mb-8 leading-relaxed max-w-sm">
            {isExpired
              ? "Your premium travel buddy plan has expired. Renew now to unlock full access to travel request matching, direct chats, and exclusive listings."
              : `To access this feature ${requiredFeature ? `(${requiredFeature})` : ""}, you need a valid subscription plan. Upgrade today and experience travel companionship without limits.`}
          </p>

          {/* Premium Locked Feature List */}
          <div className="w-full bg-gray-50 rounded-xl p-5 mb-8 space-y-3">
            <div className="flex items-center gap-3.5 text-sm text-gray-600">
              <FaGem className="text-teal-500 text-xs shrink-0" />
              <span>Unlimited travel matching & chats</span>
            </div>
            <div className="flex items-center gap-3.5 text-sm text-gray-600">
              <FaGem className="text-teal-500 text-xs shrink-0" />
              <span>Priority 24/7 support & notifications</span>
            </div>
          </div>

          {/* Call-to-actions */}
          <div className="w-full flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate("/")}
              className="w-full sm:w-auto px-6 py-3 border border-gray-300 rounded-full hover:bg-gray-50 text-sm font-semibold transition"
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => navigate("/subscriptions")}
              className="w-full sm:w-auto px-8 py-3 bg-teal-700 hover:bg-teal-800 text-white font-semibold rounded-full transition shadow-md"
            >
              {isExpired ? "Renew Plan" : "Upgrade Membership"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. Allowed
  return <Outlet />;
};

export default SubscriptionGuard;
