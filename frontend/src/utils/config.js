export const SERVER_HOST = import.meta.env.VITE_SERVER_HOST || "localhost";
export const SERVER_PORT = import.meta.env.VITE_SERVER_PORT || 3000;
export const BASE_URL = `http://${SERVER_HOST}:${SERVER_PORT}`;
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
    UPDATE: `/api/v1/trips`,
    DELETE: (id) => `/api/v1/trips/${id}`,
    ALLTRIP: `/api/v1/trips/all`,
    SPECIFIC_USER_TRIP: (id) => `/api/v1/trips/user/${id}`,
    GET_TRIP_WITHREQUEST: `/api/v1/trips/tripwithrequests`,
    UPDATE_BUDDY: `/api/v1/trips`,
  },
  USER: {
    USER_BY_ID: (id) => `/api/v1/users/user/${id}`,
    ALLUSERS: `/api/v1/users/allusers`,
    UPDATE_KYC: (id) => `/api/v1/users/updateVerified/${id}`,
    GET_FOLLOWER_FOLLOWING: `/api/v1/users/followerfollowing`,
  },
  DASHBOARD: {
    USER_DASHBOARD: `/api/v1/userDashboard`,
  },
  TRIP_REQUEST: {
    CREATE: `/api/v1/tripRequests`,
    GET_BY_TRIP: (tripId) => `/api/v1/tripRequests/${tripId}`,
    UPDATE_STATUS: `/api/v1/tripRequests`,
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
