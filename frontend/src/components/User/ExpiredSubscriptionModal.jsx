import React from "react";
import { useNavigate } from "react-router";
import { FaClock, FaTimes } from "react-icons/fa";

const ExpiredSubscriptionModal = ({ isOpen, onClose }) => {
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

        {/* Warning Icon */}
        <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mb-4 mt-2">
          <FaClock className="text-orange-500 text-3xl animate-pulse" />
        </div>

        {/* Headline */}
        <h3 className="text-2xl font-bold text-gray-800 text-center mb-2">
          Subscription Expired
        </h3>
        
        {/* Description */}
        <p className="text-sm text-gray-500 text-center mb-6 max-w-xs">
          Your travel buddy subscription plan has expired. Renew your plan now to regain full access to chats, matching filters, and premium travel B2B deals.
        </p>

        {/* Actions */}
        <div className="w-full flex flex-col gap-2.5">
          <button
            onClick={() => {
              onClose();
              navigate("/subscriptions");
            }}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition text-sm shadow-md"
          >
            Renew Subscription
          </button>
          <button
            onClick={onClose}
            className="w-full text-center text-xs text-gray-400 hover:text-gray-600 transition py-1"
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExpiredSubscriptionModal;
