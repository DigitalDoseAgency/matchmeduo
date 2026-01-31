export const API_PATHS = {
  AUTH: {
    LOGIN: `/api/v1/users/login`,
    LOGIN_VERIFY: `/api/v1/users/login-verification`,
    LOGOUT: `/api/v1/users/logout`,
    REGISTRATION: `/api/v1/users/register`,
  },
  TRIP: {
    CREATE: `/api/v1/trips`,
    LIST: `/api/v1/trips`,
    GET_BY_ID: (id) => `/api/v1/trips/${id}`,
    UPDATE: `/api/v1/trips`,
    DELETE: (id) => `/api/v1/trips/${id}`,
  },
  USER: {
    USER_BY_ID: (id) => `/api/v1/users/user/${id}`,
    ALLUSERS: `/api/v1/users/allusers`,
  },
  DASHBOARD: {
    USER_DASHBOARD: `/api/v1/userDashboard`,
  },
};
