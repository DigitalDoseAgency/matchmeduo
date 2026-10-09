import React, { useState, useEffect } from "react";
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
  MdAssignment,
  MdQueryStats,
  MdRateReview,
  MdCardGiftcard,
  MdExpandMore,
  MdChevronRight,
  MdHistory,
} from "react-icons/md";
import AdminLogo from "@assets/AdminLogo.png";
import useAdminStore from "@stores/admin-store";

const AdminSidebar = () => {
  const location = useLocation();
  const [openMenus, setOpenMenus] = useState({});
  const { admin } = useAdminStore();

  const menuItems = [
    { path: "/admin", label: "Overview", icon: MdDashboard },
    { path: "/admin/accounts", label: "Accounts", icon: MdPeople },
    {
      path: "/admin/kycverification",
      label: "KYC verification",
      icon: MdVerifiedUser,
    },
    { path: "/admin/community", label: "Community", icon: MdGroup },
    {
      path: "/admin/b2b",
      label: "B2B",
      icon: MdBusiness,
      subItems: [
        { path: "/admin/leads", label: "Leads", icon: MdAssignment },
        { path: "/admin/reviews", label: "Reviews", icon: MdRateReview },
      ],
    },
    { path: "/admin/websiteCMS", label: "Website CMS", icon: MdWeb },
    { path: "/admin/settings", label: "Settings", icon: MdSettings },
    {
      path: "/admin/subscriptions",
      label: "Subscriptions",
      icon: MdSubscriptions,
      subItems: [
        { path: "/admin/subscriptions", label: "Overview", icon: MdDashboard },
        { path: "/admin/subscriptionsplan", label: "Plans", icon: MdLocalOffer },
        { path: "/admin/usersubscriptionlist", label: "Subscribers", icon: MdPeople },
        { path: "/admin/subscriptionsbilling", label: "Activity Log", icon: MdHistory },
      ],
    },
    { path: "/admin/coupons", label: "Coupons", icon: MdLocalOffer },
    { path: "/admin/AddOns", label: "AddOns", icon: MdSell },
    { path: "/admin/support", label: "Support", icon: MdSupport },
  ];

  if (admin?.role === "super_admin") {
    menuItems.push({ path: "/admin/activity-logs", label: "Activity Logs", icon: MdHistory });
  }

  // Filter menu items by role
  const getFilteredMenuItems = () => {
    const role = admin?.role;
    if (role === "super_admin" || role === "admin") {
      // Admin gets everything except activity logs (already handled since we only push to super_admin)
      return menuItems;
    }
    if (role === "KYC_manager") {
      return menuItems.filter((item) =>
        ["/admin", "/admin/accounts", "/admin/kycverification"].includes(item.path)
      );
    }
    if (role === "B2B_manager") {
      return menuItems.filter((item) =>
        ["/admin", "/admin/b2b"].includes(item.path)
      );
    }
    if (role === "content_manager") {
      return menuItems.filter((item) =>
        ["/admin", "/admin/websiteCMS", "/admin/settings"].includes(item.path)
      );
    }
    return [];
  };

  const filteredMenuItems = getFilteredMenuItems();

  useEffect(() => {
    filteredMenuItems.forEach((item) => {
      if (item.subItems) {
        const hasActiveSubItem = item.subItems.some(
          (sub) => location.pathname === sub.path
        ) || location.pathname === item.path || (item.path === "/admin/b2b" && location.pathname === "/admin/listingForm") || (item.path === "/admin/subscriptions" && location.pathname === "/admin/subscriptionplanform");

        if (hasActiveSubItem) {
          setOpenMenus((prev) => ({ ...prev, [item.path]: true }));
        }
      }
    });
  }, [location.pathname, admin]);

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
          {filteredMenuItems.map((item) => {
            const hasSubItems = !!item.subItems;
            const isOpen = !!openMenus[item.path];
            const isParentActive = location.pathname === item.path;

            return (
              <li key={item.path || item.label}>
                {hasSubItems ? (
                  <div className="flex flex-col">
                    <div className={`flex items-center justify-between mx-5 my-1.5 rounded-xl transition-colors ${
                      isParentActive ? "bg-white text-teal-700" : "text-white"
                    }`}>
                      <Link
                        to={item.path}
                        className={`flex-1 flex font-urbanist items-center gap-3 px-4 py-3 text-sm rounded-l-xl font-medium transition-colors ${
                          isParentActive
                            ? "text-teal-700 font-semibold"
                            : "hover:bg-white/15 hover:text-white rounded-xl"
                        }`}
                      >
                        <item.icon className="text-lg" />
                        {item.label}
                      </Link>
                      <button
                        onClick={() =>
                          setOpenMenus((prev) => ({
                            ...prev,
                            [item.path]: !prev[item.path],
                          }))
                        }
                        className={`p-3 cursor-pointer rounded-r-xl transition-colors ${
                          isParentActive
                            ? "text-teal-700 hover:bg-teal-50"
                            : "hover:bg-white/15 hover:text-white rounded-xl"
                        }`}
                      >
                        {isOpen ? (
                          <MdExpandMore className="text-lg" />
                        ) : (
                          <MdChevronRight className="text-lg" />
                        )}
                      </button>
                    </div>
                    {isOpen && (
                      <ul className="pl-9 pr-5 space-y-1 mb-2">
                        {item.subItems.map((subItem) => {
                          const isSubActive = location.pathname === subItem.path;
                          return (
                            <li key={subItem.path}>
                              <Link
                                to={subItem.path}
                                className={`flex font-urbanist items-center gap-2.5 px-4 py-2 text-xs rounded-xl font-medium transition-colors ${
                                  isSubActive
                                    ? "bg-white/20 text-white font-semibold"
                                    : "text-gray-300 hover:bg-white/10 hover:text-white"
                                }`}
                              >
                                <subItem.icon className="text-sm" />
                                {subItem.label}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                ) : (
                  <Link
                    to={item.path}
                    className={`flex font-urbanist items-center gap-3 px-4 py-3 text-sm rounded-xl mx-5 my-1.5 font-medium transition-colors hover:bg-white hover:text-accent ${
                      location.pathname === item.path
                        ? "bg-white text-teal-700"
                        : "text-white"
                    }`}
                  >
                    <item.icon className="text-lg" />
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};

export default AdminSidebar;
