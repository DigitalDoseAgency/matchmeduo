import React, { useState } from "react";

const SubscriptionSetting = () => {
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState(null);

  const billingHistory = [
    {
      date: "12-Aug-2025",
      description: "Dazal Elite",
      mode: "UPI",
      amount: "Rs 1499",
      expiry: "12-Aug-2025",
      status: "success",
    },
    {
      date: "11-Aug-2025",
      description: "Dazal Elite",
      mode: "Debit Card",
      amount: "Rs 1499",
      expiry: "11-Aug-2025",
      status: "success",
    },
    {
      date: "11-Aug-2025",
      description: "Dazal Travel",
      mode: "Debit Card",
      amount: "Rs 499",
      expiry: "11-Aug-2025",
      status: "success",
    },
    {
      date: "12-Aug-2025",
      description: "Dazal Travel",
      mode: "UPI",
      amount: "Rs 499",
      expiry: "12-Aug-2025",
      status: "success",
    },
  ];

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
      q: "Is Dazal Elite safe for women solo travellers?",
      a: "Yes, we prioritize safety with verified profiles and secure features.",
    },
    {
      q: "Can I upgrade or downgrade my plan?",
      a: "Yes, you can change your plan at any time from the plan management section.",
    },
  ];

  return (
    <div className="flex-1 space-y-6">
      {/* Current Plan Section */}
      <div className="bg-white rounded-lg p-4 md:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-5">
          <h3 className="text-lg font-semibold m-0">Current Plan</h3>
          <span className="bg-accent text-white px-3 py-1 rounded text-xs font-medium">
            Dazal Elite
          </span>
        </div>

        <div className="mb-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 mb-6">
            {/* current plan boxes */}
            <div className="bg-gray-50 border border-base-300 rounded-lg p-4">
              <span className="text-sm text-teal-600 font-medium">Price</span>
              <div className="mt-2">
                <span className="text-2xl font-bold text-teal-800">
                  INR 499
                </span>
                <span className="text-sm text-gray-500 ml-1">/month</span>
              </div>
            </div>
            <div className="bg-gray-50 border border-base-300 rounded-lg p-4">
              <span className="text-sm text-teal-600 font-medium">
                Package type
              </span>
              <div className="mt-2">
                <span className="text-2xl font-bold text-teal-800">
                  Monthly
                </span>
              </div>
            </div>
            <div className="bg-gray-50 border border-base-300 rounded-lg p-4">
              <span className="text-sm text-teal-600 font-medium">
                Expiring on
              </span>
              <div className="mt-2">
                <span className="text-2xl font-bold text-teal-800">
                  January 15, 2026
                </span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-3">Your Current Plan</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
              <div className="flex flex-col gap-2">
                <div className="text-sm text-accent">
                  ✓ Unlimited profile browsing
                </div>
                <div className="text-sm text-accent">✓ Unlimited matches</div>
                <div className="text-sm text-accent">✓ AI Match unlocked</div>
                <div className="text-sm text-accent">✓ AI Match Score</div>
                <div className="text-sm text-accent">
                  ✓ Unlimited Swipe/Super
                </div>
                <div className="text-sm text-accent">
                  ✓ See who viewed your profile
                </div>
                <div className="text-sm text-accent">
                  ✓ 1 Vipvibes AI Photoshoot/month
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <div className="text-sm text-accent">
                  ✓ Nice background/Nods
                </div>
                <div className="text-sm text-accent">
                  ✓ Travel Partner agreement template
                </div>
                <div className="text-sm text-accent">✓ SOS Integration</div>
                <div className="text-sm text-accent">
                  ✓ Priority match Recommendations
                </div>
                <div className="text-sm text-accent">✓ Verified Badge</div>
                <div className="text-sm text-accent">✓ 1 Free Boost/month</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-end">
          <button className="px-5 py-2 border border-gray-300 bg-white rounded hover:bg-gray-50 text-sm font-medium transition">
            Change Plan
          </button>
          <button className="px-5 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 text-sm font-medium transition">
            Upgrade
          </button>
        </div>
      </div>

      {/* Billing History */}
      <div className="bg-white rounded-lg p-4 md:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
          <h3 className="text-base font-semibold m-0">
            Billing & Payment History
          </h3>
          <button className="px-3 py-1.5 border border-gray-300 bg-white rounded text-sm cursor-pointer">
            All Filter ▼
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="text-left p-2 md:p-3 text-xs md:text-sm font-semibold text-gray-600 border-b-2 border-gray-100">
                  Date
                </th>
                <th className="text-left p-2 md:p-3 text-xs md:text-sm font-semibold text-gray-600 border-b-2 border-gray-100">
                  Description
                </th>
                <th className="text-left p-2 md:p-3 text-xs md:text-sm font-semibold text-gray-600 border-b-2 border-gray-100">
                  Payment Mode
                </th>
                <th className="text-left p-2 md:p-3 text-xs md:text-sm font-semibold text-gray-600 border-b-2 border-gray-100">
                  Amount
                </th>
                <th className="text-left p-2 md:p-3 text-xs md:text-sm font-semibold text-gray-600 border-b-2 border-gray-100">
                  Expiry date
                </th>
                <th className="text-left p-2 md:p-3 text-xs md:text-sm font-semibold text-gray-600 border-b-2 border-gray-100">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {billingHistory.map((item, idx) => (
                <tr key={idx}>
                  <td className="p-2 md:p-3 text-xs md:text-sm text-gray-800 border-b border-gray-100">
                    {item.date}
                  </td>
                  <td className="p-2 md:p-3 text-xs md:text-sm text-gray-800 border-b border-gray-100">
                    {item.description}
                  </td>
                  <td className="p-2 md:p-3 text-xs md:text-sm text-gray-800 border-b border-gray-100">
                    {item.mode}
                  </td>
                  <td className="p-2 md:p-3 text-xs md:text-sm text-gray-800 border-b border-gray-100">
                    {item.amount}
                  </td>
                  <td className="p-2 md:p-3 text-xs md:text-sm text-gray-800 border-b border-gray-100">
                    {item.expiry}
                  </td>
                  <td className="p-2 md:p-3 text-xs md:text-sm text-gray-800 border-b border-gray-100">
                    <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Plan Management */}
      <div className="bg-white rounded-lg p-4 md:p-6 shadow-sm">
        <h3 className="text-base font-semibold mb-4">Plan management</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <button className="px-5 py-2 border border-gray-300 bg-white rounded hover:bg-gray-50 text-sm font-medium transition">
            Change Plan
          </button>
          <button
            className="px-5 py-2 bg-red-500 text-white rounded hover:bg-red-600 text-sm font-medium transition"
            onClick={() => setShowCancelModal(true)}
          >
            Cancel Subscription
          </button>
        </div>
      </div>

      {/* FAQ Section */}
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
            <h3 className="text-lg font-semibold mb-4 lowercase">
              cancel subscription
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-6">
              Are you sure you want to cancel your subscription? You will still
              have access until Jan 15, 2026. After which you will lose access
              to all premium features.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-end">
              <button
                className="px-5 py-2 border border-gray-300 bg-white rounded hover:bg-gray-50 text-sm font-medium transition"
                onClick={() => setShowCancelModal(false)}
              >
                Keep Subscription
              </button>
              <button className="px-5 py-2 bg-red-500 text-white rounded hover:bg-red-600 text-sm font-medium transition">
                Cancel Subscription
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionSetting;
