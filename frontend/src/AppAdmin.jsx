import React from "react";
import { Outlet } from "react-router";
import AdminSidebar from "./components/Admin/AdminSidebar";

const AppAdmin = () => {
  return (
    <div className="drawer drawer-open">
      <div className="drawer-content flex flex-col">
        {/* Navbar */}
        <nav className="bg-white shadow p-4">
          <p>Admin</p>
        </nav>
        <main>
          <Outlet />
        </main>
      </div>
      <AdminSidebar />
    </div>
  );
};

export default AppAdmin;
