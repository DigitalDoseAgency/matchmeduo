import React from "react";
import { Outlet, useNavigate } from "react-router";
import AdminSidebar from "./components/Admin/AdminSidebar";
import useAdminStore from "@stores/admin-store";
import { MdLogout } from "react-icons/md";
import axios, { AxiosError } from "axios";
import { API_PATHS } from "@utils/config";
import toast from "react-hot-toast";

const AppAdmin = () => {
  const { admin, logout, accessToken } = useAdminStore();
  const navigate = useNavigate();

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
    <div className="flex h-screen overflow-hidden">
      <div className="fixed left-0 top-0 h-full">
        <AdminSidebar />
      </div>

      <div className="flex-1 ml-64 flex flex-col min-w-0">
        {/* Navbar */}
        <nav className="bg-white shadow p-4 flex justify-between items-center">
          <p className="font-semibold text-primary ml-4">Admin Panel</p>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center text-white text-sm font-medium">
              {admin.adminname.slice(0, 1)}
            </div>
            <span className=" text-accent">{admin.adminname}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <MdLogout size={18} />
              Logout
            </button>
          </div>
        </nav>
        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppAdmin;
