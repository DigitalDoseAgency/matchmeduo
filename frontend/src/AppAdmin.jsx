import React from "react";
import { Outlet } from "react-router";
import AdminSidebar from "./components/Admin/AdminSidebar";
import useAdminStore from "@stores/admin-store";

const AppAdmin = () => {
  const { admin } = useAdminStore();
  return (
    <div className="flex h-screen overflow-hidden">
      <div className="fixed left-0 top-0 h-full">
        <AdminSidebar />
      </div>
      <div className="flex-1 ml-64 flex flex-col">
        <nav className="bg-white shadow p-4 flex justify-between items-center">
          <p className="font-semibold">Admin Panel</p>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
              {admin.adminname.slice(0, 1)}
            </div>
            <span className="text-sm">{admin.adminname}</span>
          </div>
        </nav>
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppAdmin;
