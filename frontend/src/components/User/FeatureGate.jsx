import React, { useState } from "react";
import { useFeature, usePlan } from "../../hooks/useSubscription";
import { FaLock } from "react-icons/fa";
import UpgradeModal from "./UpgradeModal";

const FeatureGate = ({
  children,
  feature = null,
  plan = null,
  fallback = null,
  blur = false,
  title = "Premium Feature"
}) => {
  const { hasFeature, isLoading: featureLoading } = useFeature(feature || "");
  const { hasPlan, isLoading: planLoading } = usePlan(plan || "");
  const [showUpgrade, setShowUpgrade] = useState(false);

  const isLoading = (feature && featureLoading) || (plan && planLoading);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <span className="loading loading-spinner loading-md text-teal-600"></span>
      </div>
    );
  }

  // Check access conditions
  const hasAccess = (!feature || hasFeature) && (!plan || hasPlan);

  if (hasAccess) {
    return <>{children}</>;
  }

  // Access denied - Option 1: Custom Fallback component
  if (fallback) {
    return <>{fallback}</>;
  }

  // Access denied - Option 2: Blur effect with premium lock overlay
  if (blur) {
    return (
      <div className="relative overflow-hidden group select-none">
        <div className="filter blur-md pointer-events-none transition duration-300">
          {children}
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/15 group-hover:bg-black/25 transition p-4">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-lg mb-2">
            <FaLock className="text-teal-700" size={14} />
          </div>
          <button
            onClick={() => setShowUpgrade(true)}
            className="px-4 py-1.5 bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs rounded-full transition shadow-md"
          >
            Unlock {title}
          </button>
        </div>
        <UpgradeModal
          isOpen={showUpgrade}
          onClose={() => setShowUpgrade(false)}
          featureName={title}
        />
      </div>
    );
  }

  // Access denied - Option 3: Lock overlay on the element
  return (
    <div className="relative group">
      <div className="pointer-events-none opacity-40">
        {children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-transparent">
        <button
          onClick={() => setShowUpgrade(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-900 text-white text-xs font-semibold rounded-lg shadow-lg border border-gray-700 transition"
        >
          <FaLock size={10} className="text-yellow-400" />
          <span>Unlock Feature</span>
        </button>
      </div>
      <UpgradeModal
        isOpen={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        featureName={title}
      />
    </div>
  );
};

export default FeatureGate;
