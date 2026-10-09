import { useEffect } from "react";
import useUserStore from "../stores/user-store";

/**
 * Reusable hook to access active subscription details.
 */
export const useSubscription = () => {
  const {
    activeSubscription,
    isSubscriptionLoading,
    fetchSubscription,
    isAuthenticated,
    user
  } = useUserStore();

  useEffect(() => {
    // Automatically trigger fetch if logged in and cache is empty
    if (isAuthenticated && user?._id && !activeSubscription && !isSubscriptionLoading) {
      fetchSubscription();
    }
  }, [isAuthenticated, user?._id, activeSubscription, isSubscriptionLoading, fetchSubscription]);

  const isPremium = !!activeSubscription && !activeSubscription.isExpired;
  
  let status = "none";
  if (activeSubscription) {
    if (activeSubscription.isExpired) {
      status = "expired";
    } else {
      status = activeSubscription.status || "active"; // "success", "cancelled", etc.
    }
  }

  return {
    subscription: activeSubscription,
    isLoading: isSubscriptionLoading,
    isPremium,
    status,
    planName: activeSubscription?.subscriptions?.planName || null,
    endDate: activeSubscription?.endDate || null,
    benefits: activeSubscription?.subscriptions?.benefits || [],
    fetchSubscription
  };
};

/**
 * Reusable hook to check if a specific benefit keyword is enabled.
 * @param {string} benefitKeyword 
 */
export const useFeature = (benefitKeyword) => {
  const { benefits, isLoading, isPremium } = useSubscription();

  if (!isPremium) {
    return { hasFeature: false, isLoading };
  }

  const hasFeature = benefits.some((b) =>
    b.toLowerCase().includes(benefitKeyword.toLowerCase())
  );

  return { hasFeature, isLoading };
};

/**
 * Reusable hook to check if the user belongs to a specific plan (e.g. "Elite Globetrotter", "Premium Duo").
 * @param {string|string[]} planNames 
 */
export const usePlan = (planNames) => {
  const { planName, isLoading, isPremium } = useSubscription();

  if (!isPremium || !planName) {
    return { hasPlan: false, isLoading };
  }

  const namesToCheck = Array.isArray(planNames) ? planNames : [planNames];
  const hasPlan = namesToCheck.some(
    (name) => name.toLowerCase() === planName.toLowerCase()
  );

  return { hasPlan, isLoading };
};
