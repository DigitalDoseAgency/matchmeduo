import React from "react";
import { Link, useLocation } from "react-router";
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
  MdSell,
} from "react-icons/md";
import AdminLogo from "@assets/AdminLogo.png";

const AdminSidebar = () => {
  const location = useLocation();

  const menuItems = [
    { path: "/admin", label: "Overview", icon: MdDashboard },
    { path: "/admin/accounts", label: "Accounts", icon: MdPeople },
    {
      path: "/admin/kycverification",
      label: "KYC verification",
      icon: MdVerifiedUser,
    },
    { path: "/admin/community", label: "Community", icon: MdGroup },
    { path: "/admin/b2b", label: "B2B", icon: MdBusiness },
    { path: "/admin/websiteCMS", label: "Website CMS", icon: MdWeb },
    { path: "/admin/settings", label: "Settings", icon: MdSettings },
    {
      path: "/admin/subscriptions",
      label: "Subscriptions",
      icon: MdSubscriptions,
    },
    { path: "/admin/coupons", label: "Coupons", icon: MdLocalOffer },
    { path: "/admin/AddOns", label: "AddOns", icon: MdSell },
    { path: "/admin/support", label: "Support", icon: MdSupport },
  ];
  return (
    <aside className="w-64 h-screen bg-primary text-white flex flex-col overflow-y-auto scrollbar-hide">
      {/* Logo Section */}
      <div className="p-6 flex items-center">
        {/* <h2 className="text-xl font-bold">MatchMeDuo</h2> */}
        <img src={AdminLogo} alt="Logo" />
      </div>

      {/* Menu Items */}
      <nav className="flex-1 pb-4 ">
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
    </aside>
  );
};

export default AdminSidebar;
