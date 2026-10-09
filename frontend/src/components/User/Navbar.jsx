import logolight from "@assets/logolight.png";
import logodark from "@assets/logodark.png";
import { Link, useNavigate } from "react-router";
import {
  TbBrandWechat,
  TbCrown,
  TbLogout,
  TbPlaneDeparture,
  TbSettings,
  TbTag,
  TbUserCircle,
  TbUsers,
} from "react-icons/tb";
import { RiNotificationLine } from "react-icons/ri";
import { useEffect, useState, useRef } from "react";
import { IoMdClose, IoMdMenu } from "react-icons/io";
import { FaChevronDown } from "react-icons/fa";
import useUserStore from "@stores/user-store.js";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import toast from "react-hot-toast";
import { useSocket } from "@hooks/useSocket";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isMobileProfileOpen, setIsMobileProfileOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const {
    isAuthenticated,
    user,
    accessToken,
    logout,
    notifications,
    setNotifications,
    addNotification,
  } = useUserStore();
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const socket = useSocket();
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.emit("notifications:load");
    socket.on("notifications:initial", (data) => setNotifications(data));
    socket.on("notification:new", (notif) => addNotification(notif));
    return () => {
      socket.off("notifications:initial");
      socket.off("notification:new");
    };
  }, [socket]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Discover Buddy", path: "/discover" },
    { name: "Trips", path: "/trips" },
    { name: "Travel Deals", path: "/traveldeals" },
    { name: "Community", path: "/community" },
  ];
  const btnClass = `btn shadow-none ${
    isScrolled ? "bg-accent text-white" : "bg-white text-primary"
  }`;
  const closeMenu = () => setIsOpen(false);

  const handleLogout = async () => {
    try {
      const response = await axios.post(API_PATHS.AUTH.LOGOUT, user._id, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (response.status === 200) {
        logout();
        toast.success(response.data.message);
        navigate("/");
      }
    } catch (error) {
      toast.error(error.response.data.message);
    }
    setShowLogoutModal(false);
  };

  return (
    <div
      className={`fixed top-0 left-0 w-full duration-200 ${
        isScrolled ? "bg-white" : "bg-primary/70"
      } ${isOpen ? "bg-white" : ""} z-100`}
    >
      <nav
        className={`flex lg:grid lg:grid-cols-3 items-center justify-between px-4 md:px-8 py-2 w-full ${
          isScrolled ? "text-accent" : "text-white"
        }`}
      >
        <Link to="/" className="ml-4">
          <img
            src={isScrolled || isOpen ? logodark : logolight}
            alt="Logo"
            className="h-12 w-auto md:h-8"
          />
        </Link>

        <div className="hidden lg:flex items-center justify-center gap-8 pt-4">
          {navLinks.map((link) => (
            <Link key={link.name} to={link.path} className="whitespace-nowrap">
              {link.name}
            </Link>
          ))}
        </div>

        <div className="hidden lg:flex items-center justify-end gap-4 pt-4">
          <Link to="/subscriptions" className={btnClass}>
            <TbCrown />
            Go Premium
          </Link>
          {isAuthenticated && (
            <Link to="/notifications" className="relative">
              <RiNotificationLine size={22} />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
          )}
          {isAuthenticated ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center space-x-1  transition-colors"
              >
                <span>Profile</span>
                <FaChevronDown
                  className={`text-xs transition-transform ${isProfileDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>
              {isProfileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-50">
                  <div className="py-1 text-primary">
                    <Link
                      to={`/myprofile`}
                      className="flex gap-2 px-4 py-2 text-sm  hover:bg-gray-100"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <TbUserCircle size={18} />
                      View Profile
                    </Link>
                    <Link
                      to="/myTrips"
                      className="  flex gap-2 px-4 py-2 text-sm  hover:bg-gray-100"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <TbPlaneDeparture size={18} />
                      My Trips
                    </Link>
                    <Link
                      to="/account/b2b"
                      className="  flex gap-2 px-4 py-2 text-sm  hover:bg-gray-100"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <TbTag size={18} />
                      Travel Deals
                    </Link>
                    <Link
                      to="/chat"
                      className=" flex gap-2 px-4 py-2 text-sm  hover:bg-gray-100"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <TbBrandWechat size={18} />
                      Chat
                    </Link>
                    <Link
                      to="/mybuddies"
                      className="flex gap-2 px-4 py-2 text-sm  hover:bg-gray-100"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <TbUsers size={18} />
                      My Buddies
                    </Link>
                    <Link
                      to="/userSetting"
                      className="flex gap-2 px-4 py-2 text-sm  hover:bg-gray-100"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <TbSettings size={18} />
                      Settings
                    </Link>
                    <button
                      className="w-full flex gap-2  px-4 py-2 text-sm text-red-600 hover:bg-gray-200"
                      onClick={() => setShowLogoutModal(true)}
                    >
                      <TbLogout size={18} />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link to="/auth" className={btnClass}>
              Login
            </Link>
          )}
        </div>
        {/* Mobile Menu */}
        <div className="lg:hidden col-span-2 flex items-center justify-end space-x-4">
          {isAuthenticated && (
            <Link
              to="/notifications"
              className={`relative ${isOpen ? "hidden" : "block"}`}
            >
              <RiNotificationLine className="text-xl" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
          )}
          <button onClick={() => setIsOpen(!isOpen)} className="text-2xl">
            {isOpen ? (
              <IoMdClose className="bg-white text-accent" />
            ) : (
              <IoMdMenu />
            )}
          </button>
          {isOpen && (
            <div className="absolute top-full left-0 w-full bg-white text-primary shadow-lg max-h-[calc(100vh-64px)] overflow-y-auto">
              <div className="flex flex-col p-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={closeMenu}
                    className="p-2 hover:bg-accent hover:text-white rounded-sm transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
                {isAuthenticated && (
                  <Link
                    to="/notifications"
                    onClick={closeMenu}
                    className="p-2 hover:bg-accent hover:text-white rounded-sm transition-colors"
                  >
                    Notifications
                  </Link>
                )}
                {isAuthenticated && (
                  <>
                    <button
                      onClick={() =>
                        setIsMobileProfileOpen(!isMobileProfileOpen)
                      }
                      className="flex items-center justify-between p-2 hover:bg-accent hover:text-white rounded-sm transition-colors w-full"
                    >
                      <span className="flex items-center gap-2">
                        <TbUserCircle size={18} />
                        Profile
                      </span>
                      <FaChevronDown
                        className={`text-xs transition-transform ${isMobileProfileOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {isMobileProfileOpen && (
                      <div className="ml-4 border-l-2 border-gray-200 pl-4 space-y-1">
                        <Link
                          to={`/myprofile`}
                          onClick={closeMenu}
                          className="flex gap-2 p-2 hover:bg-accent hover:text-white rounded-sm transition-colors"
                        >
                          <TbUserCircle size={18} />
                          View Profile
                        </Link>
                        <Link
                          to="/myTrips"
                          onClick={closeMenu}
                          className="flex gap-2 p-2 hover:bg-accent hover:text-white rounded-sm transition-colors"
                        >
                          <TbPlaneDeparture size={18} />
                          My Trips
                        </Link>
                        <Link
                          to="/account/b2b"
                          onClick={closeMenu}
                          className="flex gap-2 p-2 hover:bg-accent hover:text-white rounded-sm transition-colors"
                        >
                          <TbTag size={18} />
                          Travel Deals
                        </Link>
                        <Link
                          to="/chat"
                          onClick={closeMenu}
                          className="flex gap-2 p-2 hover:bg-accent hover:text-white rounded-sm transition-colors"
                        >
                          <TbBrandWechat size={18} />
                          Chat
                        </Link>
                        <Link
                          to="/mybuddies"
                          onClick={closeMenu}
                          className="flex gap-2 p-2 hover:bg-accent hover:text-white rounded-sm transition-colors"
                        >
                          <TbUsers size={18} />
                          My Buddies
                        </Link>
                        <Link
                          to="/userSetting"
                          onClick={closeMenu}
                          className="flex gap-2 p-2 hover:bg-accent hover:text-white rounded-sm transition-colors"
                        >
                          <TbSettings size={18} />
                          Settings
                        </Link>
                        <button
                          className="w-full flex gap-2 p-2 text-red-600 hover:bg-red-100 rounded-sm transition-colors"
                          onClick={() => {
                            setShowLogoutModal(true);
                            closeMenu();
                          }}
                        >
                          <TbLogout size={18} />
                          Logout
                        </button>
                      </div>
                    )}
                  </>
                )}
                <div className="pt-4 space-y-2">
                  {!isAuthenticated && (
                    <Link
                      to="/auth"
                      className="btn bg-accent text-white w-full"
                      onClick={closeMenu}
                    >
                      Login
                    </Link>
                  )}
                  <Link
                    to="/subscriptions"
                    className="btn bg-white text-accent border-accent w-full"
                    onClick={closeMenu}
                  >
                    <TbCrown />
                    Go Premium
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-transparent backdrop-brightness-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 transform transition-all">
            <div className="p-6">
              <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
                <TbLogout className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 text-center mb-2">
                Confirm Logout
              </h3>
              <p className="text-gray-600 text-center mb-6">
                Are you sure you want to logout? You'll need to sign in again to
                access your account.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogout}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Navbar;
