export const SERVER_HOST = import.meta.env.VITE_SERVER_HOST || "localhost";
export const SERVER_PORT = import.meta.env.VITE_SERVER_PORT || 3000;
export const BASE_URL = import.meta.env.PROD
  ? "https://matchmeduo.com"
  : `http://${SERVER_HOST}:${SERVER_PORT}`;
export const API_PATHS = {
  AUTH: {
    LOGIN: `/api/v1/users/login`,
    LOGIN_VERIFY: `/api/v1/users/login-verification`,
    LOGOUT: `/api/v1/users/logout`,
    REGISTRATION: `/api/v1/users/register`,
  },
  TRIP: {
    CREATE: `/api/v1/trips`,
    GET_BY_ID: (id) => `/api/v1/trips/${id}`,
    UPDATE: (id) => `/api/v1/trips/${id}`,
    DELETE: (id) => `/api/v1/trips/${id}`,
    ALLTRIP: `/api/v1/trips/all`,
    SPECIFIC_USER_TRIP: (id) => `/api/v1/trips/user/${id}`,
    GET_TRIP_WITHREQUEST: (id) => `/api/v1/trips/tripwithrequests/${id}`,
    UPDATE_BUDDY: `/api/v1/trips`,
    GET_TRAVELLEDBUDDY: `/api/v1/trips/getTravelBuddy`,
  },
  USER_REQUEST: {
    CREATE: `/api/v1/userRequest`,
    GET_REQUESTS: (id) => `/api/v1/userRequest/${id}`,
    UPDATE_REQUESTS: (id) => `/api/v1/userRequest/${id}`,
  },
  USER: {
    USER_BY_ID: (id) => `/api/v1/users/user/${id}`,
    ALLUSERS: `/api/v1/users/allusers`,
    VERIFIED_USER: `/api/v1/users/verifiedUser`,
    UPDATE_KYCPROFILE_VERIFIED: `/api/v1/users/updateUserVerified`,
    GET_FOLLOWER_FOLLOWING: `/api/v1/users/followerfollowing`,
    GET_FAVOURITE_BUDDY: `/api/v1/users/favouritesBuddy`,
    UPDATE_IDDOC_VERIFICATION: `/api/v1/users/updateIDDocVerification`,
    UPDATE_PASSPORT_VERIFICATION: `/api/v1/users/updatePassportVerification`,
    UPDATE_PROFILE: `/api/v1/users/update-profile`,
    UPDATE_PASSWORD: `/api/v1/users/update-password`,
    UPDATE_PROFILE_IMAGE: `/api/v1/users/update-profile-image`,
    UPDATE_COVER_IMAGE: `/api/v1/users/update-cover-image`,
    UPDATE_TRAVELPREFERNCE: `/api/v1/users/update-travel-preferences`,
    UPDATE_FAVOURITE_BUDDY: `/api/v1/users/updateFavourites`,
    DELETE_ACCOUNT: (id) => `/api/v1/users/${id}`,
    TOGGLE_ACTIVE: (id) => `/api/v1/users/${id}/toggle-active`,
    EDIT_REGISTRATION: (id) => `/api/v1/users/edit-registration/${id}`,
  },
  DASHBOARD: {
    USER_DASHBOARD: `/api/v1/dashboard`,
    DASHBOARD_STATS: `/api/v1/dashboard/admin`,
  },
  TRIP_REQUEST: {
    CREATE: `/api/v1/tripRequests`,
    GET_BY_TRIP: (tripId) => `/api/v1/tripRequests/${tripId}`,
    UPDATE_STATUS: (id) => `/api/v1/tripRequests/${id}`,
  },
  ADMIN: {
    LOGIN: `/api/v1/admin/login`,
    LOGOUT: `/api/v1/admin/logout`,
    REGISTER: `/api/v1/admin/register`,
    GET_ALL: `/api/v1/admin/all`,
    GET_BY_ID: (id) => `/api/v1/admin/${id}`,
    UPDATE: (id) => `/api/v1/admin/${id}`,
    DELETE: (id) => `/api/v1/admin/${id}`,
  },
  COMMUNITY: {
    CREATE_POST: `/api/v1/communityPosts`,
    GET_ALL_POSTS: `/api/v1/communityPosts`,
    LIKE_POST: (id) => `/api/v1/communityPosts/${id}/like`,
    GUEST_LIKE_POST: (id) => `/api/v1/communityPosts/${id}/guest-like`,
    GET_POST_USER: (id) => `/api/v1/communityPosts/user/${id}`,
    GET_STATS: `/api/v1/communityPosts/stats`,
    GET_POST_BY_ID: (id) => `/api/v1/communityPosts/${id}`,
    DELETE_POST: (id) => `/api/v1/communityPosts/${id}`,
    UPDATE_POST: (id) => `/api/v1/communityPosts/${id}`,
    GET_LEADERBOARD: `/api/v1/communityPosts/leaderboard`,
  },
  BLOG: {
    CREATE_BLOG: `/api/v1/blog`,
    GET_ALL_BLOGS: `/api/v1/blog`,
    GET_BLOG_BY_ID: (id) => `/api/v1/blog/${id}`,
    UPDATE_BLOG: (id) => `/api/v1/blog/${id}`,
    DELETE_BLOG: (id) => `/api/v1/blog/${id}`,
  },
  TICKET: {
    CREATE_TICKET: `/api/v1/ticket`,
    GET_ALL_TICKETS: `/api/v1/ticket`,
    GET_MY_TICKETS: `/api/v1/ticket/myTickets`,
    UPDATE_STATUS: (id) => `/api/v1/ticket/status/${id}`,
    REOPEN_TICKET: `/api/v1/ticket/reopen`,
  },
  TICKETCHAT: {
    UPLOAD: `/api/v1/ticketChat/upload`,
  },
  SUBSCRIPTION: {
    CREATE_PLAN: `/api/v1/subscription`,
    GET_ALL_PLANS: `/api/v1/subscription`,
    GET_ACTIVE: `/api/v1/subscription/active`,
    GET_STATS: `/api/v1/subscription/stats`,
    UPDATE_PLAN: (id) => `/api/v1/subscription/${id}`,
    UPDATE_STATUS: (id) => `/api/v1/subscription/status/${id}`,
  },
  ADDONS: {
    CREATE_ADDON: `/api/v1/addons`,
    GET_ALL_ADDONS: `/api/v1/addons`,
    UPDATE_ADDON: (id) => `/api/v1/addons/${id}`,
    DELETE_ADDON: (id) => `/api/v1/addons/${id}`,
  },
  COUPONS: {
    CREATE_COUPON: `/api/v1/coupon`,
    GET_ALL: `/api/v1/coupon`,
    GET_STATS: `/api/v1/coupon/stats`,
    UPDATE_COUPON: (id) => `/api/v1/coupon/${id}`,
    DELETE_COUPON: (id) => `/api/v1/coupon/${id}`,
    GET_BY_ID: (id) => `/api/v1/coupon/${id}`,
    VALIDATE_COUPON: `/api/v1/coupon/validate`,
  },
  GALLERY: {
    ADD_IMAGE: `/api/v1/gallery`,
    GET_GALLERY: (id) => `/api/v1/gallery/${id}`,
    DELETE_IMAGE: `/api/v1/gallery/delete-image`,
  },
  NOTIFICATION: {
    BROADCAST_NOTIFICATION: `/api/v1/notification/broadcast`,
    ADMIN_GET: `/api/v1/notification/admin`,
    DELETE_NOTIFICATION: (id) => `/api/v1/notification/${id}`,
  },
  USER_SUBSCRIPTIONS: {
    CREATE_ORDER: `/api/v1/userSubscriptions/create-order`,
    VERIFY_PAYMENT: `/api/v1/userSubscriptions/verify-payment`,
    FREE_SUBSCRIPTION: `/api/v1/userSubscriptions/free-subscription`,
    GET_ALL: `/api/v1/userSubscriptions/all`,
    GET_BY_USER: (userId) => `/api/v1/userSubscriptions/user/${userId}`,
  },
  HERO_CMS: {
    GET: `/api/v1/heroCMS`,
    GET_BY_PAGE: (pageName) => `/api/v1/heroCMS/${pageName}`,
    UPSERT: `/api/v1/heroCMS`,
  },
  FEATURED_DESTINATIONS: {
    GET: `/api/v1/featuredDestination`,
    UPSERT: `/api/v1/featuredDestination`,
  },
  PARTNER: {
    CREATE: `/api/v1/partners`,
    GET_ALL: `/api/v1/partners`,
    GET_STATS: `/api/v1/partners/stats`,
    GET_BY_ID: (id) => `/api/v1/partners/${id}`,
    UPDATE: (id) => `/api/v1/partners/${id}`,
    DELETE: (id) => `/api/v1/partners/${id}`,
  },
  LISTING: {
    CREATE: `/api/v1/listings`,
    GET_ALL: `/api/v1/listings`,
    GET_BY_ID: (id) => `/api/v1/listings/${id}`,
    UPDATE: (id) => `/api/v1/listings/${id}`,
    DELETE: (id) => `/api/v1/listings/${id}`,
  },
};
export const getStatusColor = (status) => {
  switch (status) {
    case "verified":
      return "bg-green-100 text-green-700";
    case "pending":
      return "bg-yellow-100 text-yellow-700";
    case "rejected":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};
export const handleDownloadFile = async (url, filename) => {
  try {
    const response = await fetch(url, { mode: "cors" });
    if (!response.ok) throw new Error("Network response was not ok");
    const blob = await response.blob();
    const ext = url.split("?")[0].split(".").pop();
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.download = `${filename}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(link.href);
  } catch (error) {
    console.error("Download failed:", error);
    window.open(url, "_blank");
  }
};
