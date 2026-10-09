import { UserSubscriptions } from "../models/userSubscriptions.model.js";

export const PAYMENT_STATES = {
  PENDING: "pending",
  AUTHORIZED: "authorized",
  CAPTURED: "success", // Map 'captured' to 'success' for backward compatibility
  COMPLETED: "success", // Map 'completed' to 'success'
  FAILED: "failed",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
  EXPIRED: "expired",
};

// Define valid transitions: state -> array of allowed next states
const VALID_TRANSITIONS = {
  [PAYMENT_STATES.PENDING]: [
    PAYMENT_STATES.AUTHORIZED,
    PAYMENT_STATES.CAPTURED,
    PAYMENT_STATES.COMPLETED,
    PAYMENT_STATES.FAILED,
    PAYMENT_STATES.CANCELLED,
  ],
  [PAYMENT_STATES.AUTHORIZED]: [
    PAYMENT_STATES.CAPTURED,
    PAYMENT_STATES.COMPLETED,
    PAYMENT_STATES.FAILED,
    PAYMENT_STATES.CANCELLED,
  ],
  [PAYMENT_STATES.CAPTURED]: [
    PAYMENT_STATES.COMPLETED,
    PAYMENT_STATES.REFUNDED,
    PAYMENT_STATES.FAILED,
  ],
  [PAYMENT_STATES.COMPLETED]: [
    PAYMENT_STATES.REFUNDED,
  ],
  [PAYMENT_STATES.FAILED]: [],
  [PAYMENT_STATES.CANCELLED]: [],
  [PAYMENT_STATES.REFUNDED]: [],
  [PAYMENT_STATES.EXPIRED]: [],
};

/**
 * Validates whether a state transition is allowed.
 * @param {string} currentState 
 * @param {string} nextState 
 * @returns {boolean}
 */
export const isValidStateTransition = (currentState, nextState) => {
  // If no current state, allow transition to pending or success
  if (!currentState) return true;

  const allowedNext = VALID_TRANSITIONS[currentState] || [];
  return allowedNext.includes(nextState);
};

/**
 * Performs a safe state transition on a UserSubscriptions document.
 * @param {string} subscriptionId 
 * @param {string} targetState 
 * @returns {Promise<any>}
 */
export const transitionPaymentState = async (subscriptionId, targetState) => {
  const sub = await UserSubscriptions.findById(subscriptionId);
  if (!sub) {
    throw new Error(`Subscription not found with ID: ${subscriptionId}`);
  }

  const currentState = sub.status || PAYMENT_STATES.PENDING;

  if (!isValidStateTransition(currentState, targetState)) {
    console.warn(`[Payment State Warning] Invalid transition from ${currentState} to ${targetState} requested for sub ID: ${subscriptionId}`);
    return sub; // Return unchanged to prevent out-of-order event corruptions
  }

  sub.status = targetState;
  await sub.save();
  console.log(`[Payment State Machine] Transitioned sub ID ${subscriptionId} from ${currentState} to ${targetState}`);
  return sub;
};
