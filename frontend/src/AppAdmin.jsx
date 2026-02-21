import React from "react";
import { Outlet } from "react-router";
import AdminSidebar from "./components/Admin/AdminSidebar";
import useAdminStore from "@stores/admin-store";

import { API_PATHS } from "@utils/config";

const AppAdmin = () => {
  const { admin } = useAdminStore();
  return (
    <div className="drawer drawer-open">
      <div className="drawer-content flex flex-col">
        <nav className="bg-white shadow p-4 flex justify-between items-center">
          <p className="font-semibold">Admin Panel</p>
          <div className="flex items-center gap-4">
            <span className="text-sm">{admin.adminname}</span>
          </div>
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
