import { User } from "../models/user.model.js";
import { UserSubscriptions } from "../models/userSubscriptions.model.js";

// In-memory set to lock user operations and prevent race conditions
const activeLocks = new Set();

/**
 * Acquires a non-blocking lock for a user.
 * Returns true if lock was successfully acquired, false if already locked.
 * @param {string} userId 
 * @returns {boolean}
 */
export const acquireLock = (userId) => {
  const key = userId.toString();
  if (activeLocks.has(key)) {
    return false;
  }
  activeLocks.add(key);
  return true;
};

/**
 * Releases the lock for a user.
 * @param {string} userId 
 */
export const releaseLock = (userId) => {
  activeLocks.delete(userId.toString());
};

/**
 * Checks if a user has an active, unexpired subscription.
 * @param {string} userId 
 * @returns {Promise<Object|null>} The active subscription document, or null if none active.
 */
export const getActiveSubscription = async (userId) => {
  const user = await User.findById(userId);
  if (!user || !user.subscription) {
    return null;
  }

  const sub = await UserSubscriptions.findById(user.subscription);
  if (!sub) {
    return null;
  }

  const now = new Date();
  const isExpired = sub.endDate && new Date(sub.endDate) < now;
  const isActiveStatus = sub.status === "success" || sub.status === "cancelled";

  if (isActiveStatus && !isExpired) {
    return sub;
  }

  return null;
};

/**
 * Determines whether a user can purchase a specific plan.
 * Returns { allowed: true } or { allowed: false, reason: string, code: number }
 * @param {string} userId 
 * @param {string} planId 
 * @returns {Promise<Object>}
 */
export const canPurchasePlan = async (userId, planId) => {
  const activeSub = await getActiveSubscription(userId);
  if (!activeSub) {
    return { allowed: true };
  }

  // If there is an active subscription, check if they are trying to purchase the SAME plan
  const currentPlanId = activeSub.subscriptions ? activeSub.subscriptions.toString() : null;
  const targetPlanId = planId ? planId.toString() : null;

  if (currentPlanId === targetPlanId) {
    return {
      allowed: false,
      code: 409,
      reason: "You already have an active subscription to this plan."
    };
  }

  // If different plans, it is considered an upgrade or downgrade, which is allowed.
  return { allowed: true };
};

/**
 * Validates a subscription purchase, handling checks and acquiring/releasing locks.
 * Throws an error object with status and message if validation fails.
 * @param {string} userId 
 * @param {string} planId 
 */
export const validateSubscriptionPurchase = async (userId, planId) => {
  // Acquire lock to handle simultaneous race conditions
  if (!acquireLock(userId)) {
    const error = new Error("Another transaction is currently processing for this user.");
    error.status = 429;
    throw error;
  }

  try {
    const check = await canPurchasePlan(userId, planId);
    if (!check.allowed) {
      const error = new Error(check.reason);
      error.status = check.code || 409;
      throw error;
    }
  } catch (error) {
    // Release lock on error
    releaseLock(userId);
    throw error;
  }
};
