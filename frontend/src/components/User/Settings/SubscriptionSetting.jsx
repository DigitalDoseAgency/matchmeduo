import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useUserStore from "@stores/user-store";
import { useNavigate } from "react-router";

const faqs = [
  {
    q: "Can I cancel anytime ?",
    a: "Yes! You can cancel your subscription anytime. Your benefits will continue until the end of your current billing period.",
  },
  {
    q: "What happens after my plan expires?",
    a: "After your plan expires, you will lose access to premium features.",
  },
  {
    q: "Is MatchMeDuo Elite safe for women solo travellers?",
    a: "Yes, we prioritize safety with verified profiles and secure features.",
  },
  {
    q: "Can I upgrade or downgrade my plan?",
    a: "Yes, you can change your plan at any time from the plan management section.",
  },
];

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

const SubscriptionSetting = () => {
  const { user, accessToken } = useUserStore();
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState(null);
  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        API_PATHS.USER_SUBSCRIPTIONS.GET_BY_USER(user._id),
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      console.log(res);
      setSubscriptions(res.data.data || []);
    } catch (error) {
      console.error("Error fetching subscriptions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?._id) return;
    fetchData();
  }, [user?._id]);

  const [cancelLoading, setCancelLoading] = useState(false);

  const handleCancelSubscription = async () => {
    try {
      setCancelLoading(true);
      const res = await axios.post(
        "/api/v1/userSubscriptions/cancel",
        { immediate: false },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      alert(res.data?.message || "Subscription cancelled successfully!");
      setShowCancelModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to cancel subscription.");
    } finally {
      setCancelLoading(false);
    }
  };

  const currentPlan = subscriptions[0] ?? null;
  const isExpired = currentPlan ? new Date(currentPlan.endDate) < new Date() : true;
  const hasActivePlan = currentPlan && !isExpired && (currentPlan.status === "success" || currentPlan.status === "cancelled");
  const planDetails = hasActivePlan ? currentPlan?.subscriptions : null;

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="loading loading-spinner loading-lg"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6">
      {/* Current Plan */}
      <div className="bg-white rounded-lg p-4 md:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-5">
          <h3 className="text-lg font-semibold m-0">Current Plan</h3>
          {planDetails ? (
            <span className="bg-accent text-white px-3 py-1 rounded text-xs font-medium">
              {planDetails.planName} {currentPlan.status === "cancelled" && "(Cancelled)"}
            </span>
          ) : (
            <span className="bg-gray-200 text-gray-600 px-3 py-1 rounded text-xs font-medium">
              No Active Plan
            </span>
          )}
        </div>

        {currentPlan ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 mb-6">
              <div className="bg-gray-50 border border-base-300 rounded-lg p-4">
                <span className="text-sm text-teal-600 font-medium">Price</span>
                <div className="mt-2">
                  <span className="text-2xl font-bold text-teal-800">
                    {currentPlan.currency} {currentPlan.amount}
                  </span>
                </div>
              </div>
              <div className="bg-gray-50 border border-base-300 rounded-lg p-4">
                <span className="text-sm text-teal-600 font-medium">
                  Package type
                </span>
                <div className="mt-2">
                  <span className="text-2xl font-bold text-teal-800">
                    {planDetails?.duration ?? "—"}
                  </span>
                </div>
              </div>
              <div className="bg-gray-50 border border-base-300 rounded-lg p-4">
                <span className="text-sm text-teal-600 font-medium">
                  Expiring on
                </span>
                <div className="mt-2">
                  <span className="text-2xl font-bold text-teal-800">
                    {formatDate(currentPlan.endDate)}
                  </span>
                </div>
              </div>
            </div>

            {planDetails?.benefits?.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold mb-3">Plan Benefits</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {planDetails.benefits.map((benefit, i) => (
                    <div key={i} className="text-sm text-accent">
                      ✓ {benefit}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-gray-500 mb-4">
            You don't have an active subscription.
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-end mt-4">
          <button
            className="px-5 py-2 border border-gray-300 bg-white rounded hover:bg-gray-50 text-sm font-medium transition"
            onClick={() => navigate("/subscriptions")}
          >
            Change Plan
          </button>
          <button
            className="px-5 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 text-sm font-medium transition"
            onClick={() => navigate("/subscriptions")}
          >
            Upgrade
          </button>
        </div>
      </div>

      {/* Billing History */}
      <div className="bg-white rounded-lg p-4 md:p-6 shadow-sm">
        <h3 className="text-base font-semibold mb-4">
          Billing & Payment History
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {[
                  "Date",
                  "Plan",
                  "Payment Mode",
                  "Amount",
                  "Expiry Date",
                  "Status",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left p-2 md:p-3 text-xs md:text-sm font-semibold text-gray-600 border-b-2 border-gray-100"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {subscriptions.length > 0 ? (
                subscriptions.map((item) => (
                  <tr key={item._id}>
                    <td className="p-2 md:p-3 text-xs md:text-sm text-gray-800 border-b border-gray-100">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="p-2 md:p-3 text-xs md:text-sm text-gray-800 border-b border-gray-100">
                      {item.subscriptions?.planName ?? "—"}
                    </td>
                    <td className="p-2 md:p-3 text-xs md:text-sm text-gray-800 border-b border-gray-100 capitalize">
                      {item.paymentMethod ?? "—"}
                    </td>
                    <td className="p-2 md:p-3 text-xs md:text-sm text-gray-800 border-b border-gray-100">
                      {item.currency} {item.amount}
                    </td>
                    <td className="p-2 md:p-3 text-xs md:text-sm text-gray-800 border-b border-gray-100">
                      {formatDate(item.endDate)}
                    </td>
                    <td className="p-2 md:p-3 text-xs md:text-sm border-b border-gray-100">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium text-white ${item.status === "success" ? "bg-green-500" : "bg-red-400"}`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center text-sm text-gray-500 py-6"
                  >
                    No billing history found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Plan Management */}
      <div className="bg-white rounded-lg p-4 md:p-6 shadow-sm">
        <h3 className="text-base font-semibold mb-4">Plan Management</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            className="px-5 py-2 border border-gray-300 bg-white rounded hover:bg-gray-50 text-sm font-medium transition"
            onClick={() => navigate("/subscriptions")}
          >
            Change Plan
          </button>
          {hasActivePlan && currentPlan.status !== "cancelled" && (
            <button
              className="px-5 py-2 bg-red-500 text-white rounded hover:bg-red-600 text-sm font-medium transition"
              onClick={() => setShowCancelModal(true)}
            >
              Cancel Subscription
            </button>
          )}
        </div>
      </div>

      {/* FAQ */}
      <div className="bg-white rounded-lg p-4 md:p-6 shadow-sm">
        <h3 className="text-base font-semibold mb-4">
          Frequently Asked Questions
        </h3>
        {faqs.map((faq, idx) => (
          <div key={idx} className="border-b border-gray-100">
            <div
              className="flex justify-between items-center py-4 cursor-pointer text-sm font-medium"
              onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
            >
              <span>{faq.q}</span>
              <span className="text-xl text-gray-600">
                {expandedFaq === idx ? "−" : "+"}
              </span>
            </div>
            {expandedFaq === idx && (
              <div className="pb-4 text-sm text-gray-600 leading-relaxed">
                {faq.a}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-5"
          onClick={() => setShowCancelModal(false)}
        >
          <div
            className="bg-white rounded-lg p-6 md:p-8 max-w-lg w-full shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold mb-4">Cancel Subscription</h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-6">
              Are you sure you want to cancel your subscription? You will still
              have access until{" "}
              <strong>{formatDate(currentPlan?.endDate)}</strong>. After which
              you will lose access to all premium features.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-end">
              <button
                className="px-5 py-2 border border-gray-300 bg-white rounded hover:bg-gray-50 text-sm font-medium transition"
                onClick={() => setShowCancelModal(false)}
              >
                Keep Subscription
              </button>
              <button
                className="px-5 py-2 bg-red-500 text-white rounded hover:bg-red-600 text-sm font-medium transition disabled:opacity-50"
                onClick={handleCancelSubscription}
                disabled={cancelLoading}
              >
                {cancelLoading ? "Cancelling..." : "Cancel Subscription"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionSetting;
