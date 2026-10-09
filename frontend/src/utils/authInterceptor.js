import axios from "axios";
import useUserStore from "../stores/user-store";
import useAdminStore from "../stores/admin-store";

// Helper to get a cookie value by name
const getCookie = (name) => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(";").shift();
  return null;
};

// Helper to clear all cookies accessible via client JavaScript
const clearAllCookies = () => {
  const cookies = document.cookie.split(";");
  for (let i = 0; i < cookies.length; i++) {
    const cookie = cookies[i];
    const eqPos = cookie.indexOf("=");
    const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
    document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
    document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=" + window.location.hostname;
    document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=." + window.location.hostname.replace(/^www\./, "");
  }
};

// Main function to perform cleanup and logout redirection
export const handleAutomaticLogout = () => {
  // Clear all cookies
  clearAllCookies();

  // Clear all local and session storage
  localStorage.clear();
  sessionStorage.clear();

  // Update stores to clear memory state and close socket connection
  useUserStore.getState().logout();
  useAdminStore.getState().logout();

  // Determine redirect path
  const currentPath = window.location.pathname;
  if (currentPath.startsWith("/admin")) {
    if (currentPath !== "/admin/auth") {
      window.location.href = "/admin/auth";
    }
  } else {
    // List of public user paths that guests are allowed to view
    const publicPaths = ["/", "/trips", "/community", "/travelguide", "/blogs", "/contactus", "/traveldeals","/discover","/traveldeals","/subscriptions"];
    const isPublicPath = publicPaths.includes(currentPath) || 
                         currentPath.startsWith("/users/") || 
                         currentPath.startsWith("/blog/") || 
                         currentPath.startsWith("/traveldeals/");
                         
    if (!isPublicPath && currentPath !== "/auth") {
      window.location.href = "/auth";
    }
  }
};

// Immediate check on script load (runs on app bootstrap)
const initializeAuthValidation = () => {
  const hasUserSession = localStorage.getItem("user") !== null || localStorage.getItem("adminData") !== null;
  const hasToken = getCookie("accessToken") !== null;

  // If a session exists in localStorage but the accessToken cookie is missing/expired, clean up
  if (hasUserSession && !hasToken) {
    handleAutomaticLogout();
  }
};

// Run the immediate validation check
initializeAuthValidation();

// Helper to determine if a 401 response is due to an invalid token (rather than bad password)
const isTokenError = (error) => {
  if (!error.response || error.response.status !== 401) {
    return false;
  }
  const message = error.response.data?.message;
  // If there's no message, we default to treating it as an invalid/missing token 401
  if (!message) {
    return true;
  }
  
  const nonTokenMessages = [
    "invalid credentials",
    "current password is incorrect",
    "password wrong",
    "you are not verified user"
  ];
  return !nonTokenMessages.includes(message.toLowerCase());
};

// Configure Axios Response Interceptor
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (isTokenError(error)) {
      handleAutomaticLogout();
    }
    return Promise.reject(error);
  }
);
