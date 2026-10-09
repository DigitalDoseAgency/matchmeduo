import React from "react";
import { FaCrown } from "react-icons/fa";
import { useSubscription } from "../../hooks/useSubscription";

const PremiumBadge = ({ showPlanName = false }) => {
  const { isPremium, planName, isLoading } = useSubscription();

  if (isLoading || !isPremium) return null;

  return (
    <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-500 to-yellow-400 text-white font-bold text-xxs md:text-xs px-2.5 py-1 rounded-full shadow-sm select-none">
      <FaCrown size={10} className="text-white drop-shadow-sm" />
      {showPlanName && planName ? planName : "Premium"}
    </span>
  );
};

export default PremiumBadge;
