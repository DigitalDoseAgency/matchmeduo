import { API_PATHS } from "@utils/config";
import axios from "axios";
import React, { useState } from "react";
import toast from "react-hot-toast";
import {
  MdSearch,
  MdVisibility,
  MdEdit,
  MdDelete,
  MdAdd,
} from "react-icons/md";

const tabs = [
  "Platform",
  "Admin management",
  "Email & SMS templates",
  "Security",
  "Notifications",
];

const admins = [
  { id: "AD-4532", name: "John Doe", role: "Super Admin", status: "Active" },
  {
    id: "AD-4532",
    name: "Sarah Smith",
    role: "Content Manager",
    status: "Active",
  },
  {
    id: "AD-4532",
    name: "Mike John",
    role: "KYC Reviewer",
    status: "Inactive",
  },
  { id: "AD-4532", name: "Lisa brown", role: "B2B manager", status: "Active" },
  {
    id: "AD-4532",
    name: "Kylie Doe",
    role: "User manager",
    status: "Inactive",
  },
];

const permissionsList = [
  { key: "superAdmin", label: "Super admin" },
  { key: "userManagement", label: "User management" },
  { key: "kycManagement", label: "KYC management" },
  { key: "websiteCMS", label: "Website CMS" },
  { key: "contentManagement", label: "Content management" },
];

const Settings = () => {
  const [activeTab, setActiveTab] = useState("Admin management");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("Role");
  const [sort, setSort] = useState("Recent");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    adminname: "",
    email: "",
    password: "",
    role: "",
  });

  const togglePermission = (key) =>
    setNewAdmin((prev) => ({
      ...prev,
      permissions: { ...prev.permissions, [key]: !prev.permissions[key] },
    }));

  const handleCreateAdmin = async () => {
    try {
      const response = await axios.post(API_PATHS.ADMIN.REGISTER, {
        ...newAdmin,
      });
      // console.log(response.data);
      toast.success(response.data.message);
      setNewAdmin({
        adminname: "",
        email: "",
        password: "",
        role: "",
      });
      setIsModalOpen(false);
    } catch (error) {
      // console.log(error);
      toast.error(error.response.data.message);
    }
  };

  const filtered = admins.filter((a) => {
    const matchSearch =
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.id.toLowerCase().includes(search.toLowerCase());
    const matchRole = role === "Role" || a.role === role;
    return matchSearch && matchRole;
  });

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Page Header */}
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Manage system configurations, admin controls, and platform-wide
          settings
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        {tabs.map((tab, idx) => (
          <button
            key={idx}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-150 ${
              activeTab === tab
                ? "bg-white text-gray-800 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Admin Management Panel */}
      {activeTab === "Admin management" && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          {/* Panel header */}
          <div className="flex items-start justify-between mb-1">
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Admin Management
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Manage all partner listings, onboard new partners, review
                content, and maintain marketplace quality.
              </p>
            </div>
            <button
              className="btn btn-sm text-white flex items-center gap-1.5 px-4"
              style={{ backgroundColor: "#1a6b6b" }}
              onClick={() => setIsModalOpen(true)} // Wire up button to open modal
            >
              <MdAdd size={16} />
              Add new admin
            </button>
          </div>

          {/* Search & Filters */}
          <div className="flex items-center justify-end gap-3 mt-5 mb-4">
            {/* Search */}
            <label className="input input-bordered input-sm flex items-center gap-2 w-56">
              <MdSearch className="text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search for admin"
                className="grow text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>

            {/* Role filter */}
            <div className="relative">
              <select
                className="select select-bordered select-sm pr-8 appearance-none text-sm"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Role">Role</option>
                <option value="Super Admin">Super Admin</option>
                <option value="Content Manager">Content Manager</option>
                <option value="KYC Reviewer">KYC Reviewer</option>
                <option value="B2B manager">B2B manager</option>
                <option value="User manager">User manager</option>
              </select>
            </div>

            {/* Sort */}
            <div className="relative">
              <select
                className="select select-bordered select-sm appearance-none text-sm"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="Recent">Recent</option>
                <option value="Oldest">Oldest</option>
                <option value="A-Z">A-Z</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="table w-full text-sm">
              <thead>
                <tr className="text-gray-500 font-medium border-b border-gray-100">
                  <th className="py-3 px-4 text-left font-medium">Admin-ID</th>
                  <th className="py-3 px-4 text-left font-medium">
                    Admin Name
                  </th>
                  <th className="py-3 px-4 text-left font-medium">Role</th>
                  <th className="py-3 px-4 text-left font-medium">
                    Listing Title
                  </th>
                  <th className="py-3 px-4 text-left font-medium">
                    Created on
                  </th>
                  <th className="py-3 px-4 text-center font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((admin, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-gray-50 hover:bg-gray-50"
                  >
                    <td className="py-3 px-4 text-gray-600">{admin.id}</td>
                    <td className="py-3 px-4 text-gray-700 font-medium">
                      {admin.name}
                    </td>
                    <td className="py-3 px-4 text-gray-600">{admin.role}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-4 py-1 rounded-full text-xs font-medium text-white ${
                          admin.status === "Active"
                            ? "bg-teal-600"
                            : "bg-gray-300 text-gray-600"
                        }`}
                      >
                        {admin.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500">12, Aug 2025</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <button className="text-gray-400 hover:text-blue-500 transition-colors">
                          <MdVisibility size={18} />
                        </button>
                        <button className="text-teal-500 hover:text-teal-700 transition-colors">
                          <MdEdit size={18} />
                        </button>
                        <button className="text-red-400 hover:text-red-600 transition-colors">
                          <MdDelete size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Placeholder for other tabs */}
      {activeTab !== "Admin management" && (
        <div className="bg-white rounded-xl shadow-sm p-10 flex items-center justify-center text-gray-400 text-sm">
          {activeTab} settings coming soon...
        </div>
      )}

      {/* Add New Admin Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Title */}
            <h2 className="text-xl font-bold text-gray-800 text-center mb-6">
              Add New Admin
            </h2>

            {/* Full Name */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Admin Name
              </label>
              <input
                type="text"
                placeholder="Enter full name"
                className="input input-bordered w-full text-sm"
                value={newAdmin.adminname}
                onChange={(e) =>
                  setNewAdmin({ ...newAdmin, adminname: e.target.value })
                }
              />
            </div>

            {/* Email */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                placeholder="admin@matchmeduo.com"
                className="input input-bordered w-full text-sm"
                value={newAdmin.email}
                onChange={(e) =>
                  setNewAdmin({ ...newAdmin, email: e.target.value })
                }
              />
            </div>

            {/* Password */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                placeholder="Enter password"
                className="input input-bordered w-full text-sm"
                value={newAdmin.password}
                onChange={(e) =>
                  setNewAdmin({ ...newAdmin, password: e.target.value })
                }
              />
            </div>

            {/* Role */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <select
                className="select select-bordered w-full text-sm"
                value={newAdmin.role}
                onChange={(e) =>
                  setNewAdmin({ ...newAdmin, role: e.target.value })
                }
              >
                <option value="" hidden>
                  Select role
                </option>
                <option value="Super Admin">Super Admin</option>
                <option value="Content Manager">Content Manager</option>
                <option value="KYC Reviewer">KYC Reviewer</option>
                <option value="B2B manager">B2B manager</option>
                <option value="User manager">User manager</option>
              </select>
            </div>

            {/* Submit */}
            <div className="flex justify-center">
              <button
                className="btn text-white px-10"
                style={{ backgroundColor: "#1a6b6b" }}
                onClick={handleCreateAdmin}
              >
                Create Admin
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
