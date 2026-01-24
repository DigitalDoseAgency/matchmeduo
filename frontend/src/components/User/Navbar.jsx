import logolight from "../../assets/logolight.png";
import logodark from "../../assets/logodark.png";
import { Link, useNavigate } from "react-router";
import {
  TbBrandWechat,
  TbCrown,
  TbLogout,
  TbPlaneDeparture,
  TbSettings,
  TbUserCircle,
  TbUsers,
} from "react-icons/tb";
import { RiNotificationLine } from "react-icons/ri";
import { useEffect, useState, useRef } from "react";
import { IoMdClose, IoMdMenu } from "react-icons/io";
import { FaChevronDown } from "react-icons/fa";
import useUserStore from "../../stores/user-store.js";
import axios from "axios";
import { API_PATHS } from "../../utils/config";
import toast from "react-hot-toast";
import Model from "../shared/Model.jsx";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const { isAuthenticated, user, accessToken, logout } = useUserStore();
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
    { name: "Travel Deals", path: "#" },
    { name: "Community", path: "#" },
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
        isScrolled ? "bg-white" : "bg-transparent"
      } ${isOpen ? "bg-white" : ""} z-100`}
    >
      <nav
        className={`flex items-center justify-between px-8 py-2 mx-auto ${
          isScrolled ? "text-accent" : "text-white"
        }`}
      >
        <Link to="/" className="ml-4">
          <img src={isScrolled || isOpen ? logodark : logolight} alt="Logo" />
        </Link>

        <div className="hidden md:flex items-center space-x-8 pt-4">
          {navLinks.map((link) => (
            <Link key={link.name} to={link.path}>
              {link.name}
            </Link>
          ))}
          <Link to="/" className={btnClass}>
            <TbCrown />
            Go Premium
          </Link>
          <Link to="/notifications">
            <RiNotificationLine />
          </Link>
          {isAuthenticated ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center space-x-1 hover:text-accent transition-colors"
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
                      to={`/profile/${user._id}`}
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
                      to="/chat"
                      className=" flex gap-2 px-4 py-2 text-sm  hover:bg-gray-100"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <TbBrandWechat size={18} />
                      Chat
                    </Link>
                    <Link
                      to="/my-buddies"
                      className="flex gap-2 px-4 py-2 text-sm  hover:bg-gray-100"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <TbUsers size={18} />
                      My Buddies
                    </Link>
                    <Link
                      to="/settings"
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
        <div className="md:hidden flex items-center space-x-4">
          <Link
            to="/notifications"
            className={`${isOpen ? "hidden" : "block"}`}
          >
            <RiNotificationLine className="text-xl" />
          </Link>
          <button onClick={() => setIsOpen(!isOpen)} className="text-2xl">
            {isOpen ? (
              <IoMdClose className="bg-white text-accent" />
            ) : (
              <IoMdMenu />
            )}
          </button>
          {isOpen && (
            <div className="absolute top-full left-0 w-full bg-white text-primary shadow-lg">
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
                <Link
                  to="/notifications"
                  onClick={closeMenu}
                  className="p-2 hover:bg-accent hover:text-white rounded-sm transition-colors"
                >
                  Notifications
                </Link>
                {isAuthenticated && (
                  <Link
                    to="/profile"
                    onClick={closeMenu}
                    className="p-2 hover:bg-accent hover:text-white rounded-sm transition-colors"
                  >
                    Profile
                  </Link>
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
                    to="/premium"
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

      <Model
        title="Are you sure want to logout"
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
      >
        <p>You'll need to sign in again to access your account.</p>
        <button className="btn">cancel</button>
        <button className="btn btn-primary justify-end" onClick={handleLogout}>
          Logout
        </button>
      </Model>
    </div>
  );
};

export default Navbar;
