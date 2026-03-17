import { create } from "zustand";

const getCookie = (name) => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(";").shift();
  return null;
};

const initialAdmin = JSON.parse(localStorage.getItem("adminData"));
const initialAccessToken = getCookie("accessToken");

const useAdminStore = create((set) => ({
  admin: initialAdmin,
  accessToken: initialAccessToken,
  isAuthenticated: initialAdmin != null && initialAccessToken != null,
  login: (admin, accessToken) => {
    localStorage.setItem("adminData", JSON.stringify(admin));
    set({ admin, accessToken, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem("adminData");

    set({ admin: null, accessToken: null, isAuthenticated: false });
  },
}));

export default useAdminStore;
