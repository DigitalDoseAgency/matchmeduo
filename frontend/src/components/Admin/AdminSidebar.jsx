import React from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  MdDashboard,
  MdPeople,
  MdVerifiedUser,
  MdGroup,
  MdBusiness,
  MdWeb,
  MdSettings,
  MdSubscriptions,
  MdLocalOffer,
  MdSupport,
  MdLogout,
} from "react-icons/md";
import axios, { AxiosError } from "axios";
import { API_PATHS } from "@utils/config";
import toast from "react-hot-toast";
import useAdminStore from "@stores/admin-store";

const AdminSidebar = () => {
  const location = useLocation();
  const { logout, accessToken } = useAdminStore();
  const navigate = useNavigate();

  const menuItems = [
    { path: "/admin", label: "Overview", icon: MdDashboard },
    { path: "/admin/accounts", label: "Accounts", icon: MdPeople },
    {
      path: "/admin/kycverification",
      label: "KYC verification",
      icon: MdVerifiedUser,
    },
    { path: "/admin/community", label: "Community", icon: MdGroup },
    { path: "#", label: "B2B", icon: MdBusiness },
    { path: "/admin/websiteCMS", label: "Website CMS", icon: MdWeb },
    { path: "/admin/settings", label: "Settings", icon: MdSettings },
    { path: "#", label: "Subscriptions", icon: MdSubscriptions },
    { path: "#", label: "Coupons", icon: MdLocalOffer },
    { path: "/admin/support", label: "Support", icon: MdSupport },
  ];
  const handleLogout = async () => {
    try {
      const res = await axios.post(API_PATHS.ADMIN.LOGOUT, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      logout();
      toast.success(res.data.message);
      navigate("/admin/auth");
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error(error.response.data.message);
      } else {
        console.log(error);
        toast.error("Logout failed");
      }
    }
  };

  return (
    <aside className="w-64 h-screen bg-primary text-white flex flex-col overflow-y-auto scrollbar-hide">
      {/* Logo Section */}
      <div className="p-6 flex items-center">
        <h2 className="text-xl font-bold">MatchMeDuo</h2>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 py-4 ">
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`flex font-urbanist items-center gap-3 px-4 py-3 text-sm rounded-xl mx-5 my-3 font-medium transition-colors hover:bg-white hover:text-accent ${
                  location.pathname === item.path
                    ? "bg-white text-teal-700 "
                    : "text-white"
                }`}
              >
                <item.icon className="text-lg" />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-teal-600">
        <button
          className="flex items-center gap-3 px-6 py-3 text-sm font-medium text-white hover:bg-white hover:text-primary transition-colors w-full rounded"
          onClick={handleLogout}
        >
          <MdLogout className="text-lg" />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
