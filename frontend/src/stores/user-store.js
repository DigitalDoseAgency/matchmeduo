import { create } from "zustand";
const initialUser = JSON.parse(localStorage.getItem("user"));
const useUserStore = create((set) => ({
  user: initialUser,
  accessToken: localStorage.getItem("accessToken"),
  refreshToken: localStorage.getItem("refreshToken"),
  isAuthenticated: initialUser != null,
  login: (user, accessToken, refreshToken) => {
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    set({
      user,
      accessToken,
      refreshToken,
      isAuthenticated: true,
    });
  },
  logout: () => {
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
    });
  },
  updateUser: (userData) => {
    set({ user: userData });
  },
}));

export default useUserStore;
// to accesstoken aapde send karyu che tyare aapde set karyu ha ha
