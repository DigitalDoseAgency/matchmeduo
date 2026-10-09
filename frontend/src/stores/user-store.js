import { create } from "zustand";
import { disconnectSocket } from "../hooks/useSocket";
import axios from "axios";
import { API_PATHS } from "../utils/config";

const getCookie = (name) => {
  const value = `; ${document.cookie}`;
  // console.log("All cookies:", document.cookie);
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    const token = parts.pop().split(";").shift();
    //console.log(`getCookie(${name}):`, token);
    return token;
  }
  // console.log(`getCookie(${name}): null`);
  return null;
};

const initialUser = JSON.parse(localStorage.getItem("user"));
const initialAccessToken = getCookie("accessToken");

const useUserStore = create((set, get) => ({
  user: initialUser,
  accessToken: initialAccessToken,
  isAuthenticated: initialUser != null,
  isValidating: false,
  notifications: [],
  activeSubscription: null,
  isSubscriptionLoading: false,

  fetchSubscription: async () => {
    const { user, accessToken } = get();
    if (!user?._id || !accessToken) {
      set({ activeSubscription: null });
      return;
    }
    set({ isSubscriptionLoading: true });
    try {
      const res = await axios.get(
        API_PATHS.USER_SUBSCRIPTIONS.GET_BY_USER(user._id),
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const subs = res.data.data || [];
      const latestSub = subs[0] || null;

      // Validate subscription status and expiry
      if (latestSub) {
        const isExpired = latestSub.endDate ? new Date(latestSub.endDate) < new Date() : true;
        const isActive = latestSub.status === "success" || latestSub.status === "cancelled";
        if (isActive && !isExpired) {
          set({ activeSubscription: latestSub });
        } else {
          set({ activeSubscription: { ...latestSub, isExpired: true } });
        }
      } else {
        set({ activeSubscription: null });
      }
    } catch (error) {
      console.error("Error loading subscription in store:", error);
      set({ activeSubscription: null });
    } finally {
      set({ isSubscriptionLoading: false });
    }
  },

  login: (user) => {
    localStorage.setItem("user", JSON.stringify(user));
    set({
      user,
      accessToken: getCookie("accessToken"),
      isAuthenticated: true,
    });
    // Fetch subscription details immediately after login
    get().fetchSubscription();
  },
  logout: () => {
    localStorage.removeItem("user");
    disconnectSocket();
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      notifications: [],
      activeSubscription: null,
    });
  },
  updateUser: (userData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    set({ user: userData });
    get().fetchSubscription();
  },
  setNotifications: (notifications) => set({ notifications }),
  addNotification: (notification) =>
    set((state) => ({ notifications: [notification, ...state.notifications] })),
  markRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n._id === id ? { ...n, isRead: true } : n
      ),
    })),
  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
    })),
}));

export default useUserStore;
