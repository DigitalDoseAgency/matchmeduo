import { create } from "zustand";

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

window.onload = () => {
  if (getCookie("accessToken") === null) {
    localStorage.removeItem("user");
  }
};

const initialUser = JSON.parse(localStorage.getItem("user"));
const initialAccessToken = getCookie("accessToken");
const initialRefreshToken = getCookie("refreshToken");

// console.log("Store initialization:", {
//   initialUser,
//   initialAccessToken,
//   initialRefreshToken,
// });

const useUserStore = create((set) => ({
  user: initialUser,
  accessToken: initialAccessToken,
  refreshToken: initialRefreshToken,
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
