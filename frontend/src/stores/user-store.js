import { create } from "zustand";

const getCookie = (name) => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(";").shift();
  return null;
};

window.onload = () => {
  if (getCookie("accessToken") == null) {
    localStorage.removeItem("user");
  }
};

const initialUser = JSON.parse(localStorage.getItem("user"));
const useUserStore = create((set) => ({
  user: initialUser,
  accessToken: getCookie("accessToken"),
  refreshToken: getCookie("refreshToken"),
  isAuthenticated: initialUser != null,
  isValidating: false,
  login: (user) => {
    localStorage.setItem("user", JSON.stringify(user));
    set({
      user,
      accessToken: getCookie("accessToken"),
      refreshToken: getCookie("refreshToken"),
      isAuthenticated: true,
    });
  },
  logout: () => {
    localStorage.removeItem("user");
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
