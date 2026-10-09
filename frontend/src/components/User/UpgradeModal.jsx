import React from "react";
import { useNavigate } from "react-router";
import { FaGem, FaLock, FaTimes } from "react-icons/fa";

const UpgradeModal = ({ isOpen, onClose, featureName = "Premium Features" }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-65 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden transition-all transform scale-100 p-6 flex flex-col items-center">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
        >
          <FaTimes size={18} />
        </button>

        {/* Premium Gem Icon */}
        <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mb-4 mt-2">
          <FaGem className="text-teal-600 text-3xl animate-bounce" />
        </div>

        {/* Headline */}
        <h3 className="text-2xl font-bold text-gray-800 text-center mb-2">
          Unlock {featureName}
        </h3>
        
        {/* Description */}
        <p className="text-sm text-gray-500 text-center mb-6 max-w-sm">
          This feature is only available to premium subscribers. Upgrade your membership to find matching travel buddies, access B2B deals, use advanced search filters, and chat without limits.
        </p>

        {/* Features Locked List */}
        <div className="w-full bg-gray-50 border border-gray-100 rounded-xl p-4 mb-6 space-y-2.5">
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <FaLock size={12} className="text-teal-500" />
            <span>Unlimited Buddy Matching & Chats</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <FaLock size={12} className="text-teal-500" />
            <span>Advanced Search Filters & Custom Feeds</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <FaLock size={12} className="text-teal-500" />
            <span>Priority 24/7 Customer Support</span>
          </div>
        </div>

        {/* Actions */}
        <div className="w-full flex flex-col gap-2.5">
          <button
            onClick={() => {
              onClose();
              navigate("/subscriptions");
            }}
            className="w-full bg-teal-700 hover:bg-teal-800 text-white font-bold py-3 rounded-xl transition text-sm shadow-md"
          >
            View Subscription Plans
          </button>
          <button
            onClick={onClose}
            className="w-full text-center text-xs text-gray-400 hover:text-gray-600 transition py-1"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpgradeModal;
