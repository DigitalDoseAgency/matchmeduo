import React from "react";
import { Outlet } from "react-router";
import AdminSidebar from "./components/Admin/AdminSidebar";

const AppAdmin = () => {
  return (
    <div className="drawer lg:drawer-open">
      <input id="admin-drawer" type="checkbox" className="drawer-toggle" />
      <div className="drawer-content flex flex-col">
        {/* Navbar */}
        <div className="navbar bg-base-300 lg:hidden">
          <div className="flex-none">
            <label htmlFor="admin-drawer" className="btn btn-square btn-ghost">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                ></path>
              </svg>
            </label>
          </div>
          <div className="flex-1">
            <span className="text-xl font-bold">Admin Dashboard</span>
          </div>
        </div>
        {/* Page content */}
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
      <AdminSidebar />
    </div>
  );
};

export default AppAdmin;
