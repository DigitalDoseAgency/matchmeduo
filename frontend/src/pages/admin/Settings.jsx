import { API_PATHS } from "@utils/config";
import axios from "axios";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  MdSearch,
  MdVisibility,
  MdEdit,
  MdDelete,
  MdAdd,
  MdPeople,
  MdNotifications,
  MdClose,
  MdDeleteOutline,
} from "react-icons/md";
import useAdminStore from "@stores/admin-store";

const Settings = () => {
  const { accessToken, admin } = useAdminStore();

  const filteredTabs = admin?.role === "content_manager"
    ? ["Notifications"]
    : [
        "Platform",
        "Admin management",
        "Email & SMS templates",
        "Security",
        "Notifications",
      ];

  const [activeTab, setActiveTab] = useState(
    admin?.role === "content_manager" ? "Notifications" : "Admin management"
  );

  useEffect(() => {
    if (admin) {
      const allowed = admin.role === "content_manager"
        ? ["Notifications"]
        : [
            "Platform",
            "Admin management",
            "Email & SMS templates",
            "Security",
            "Notifications",
          ];
      if (!allowed.includes(activeTab)) {
        setActiveTab(allowed[0] || "Notifications");
      }
    }
  }, [admin, activeTab]);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("Role");
  const [sort, setSort] = useState("Recent");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [admins, setAdmins] = useState([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);

  const [newAdmin, setNewAdmin] = useState({
    adminname: "",
    email: "",
    password: "",
    role: "",
  });
  const [creating, setCreating] = useState(false);

  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingAdminData, setEditingAdminData] = useState({
    adminname: "",
    email: "",
    role: "",
    password: "",
  });
  const [updating, setUpdating] = useState(false);

  const [isNotifModalOpen, setIsNotifModalOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifMessage, setNotifMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleDeleteNotification = async (id) => {
    try {
      const res = await axios.delete(
        API_PATHS.NOTIFICATION.DELETE_NOTIFICATION(id),
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      toast.success(res.data.message);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to delete notification",
      );
    }
  };

  const handleAddNotification = async () => {
    if (!notifMessage.trim()) {
      toast.error("Message is required");
      return;
    }
    setSending(true);
    try {
      const response = await axios.post(
        API_PATHS.NOTIFICATION.BROADCAST_NOTIFICATION,
        { message: notifMessage },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      const saved = response.data.data;
      setNotifications((prev) => [
        { id: saved._id, message: notifMessage, createdAt: saved.createdAt },
        ...prev,
      ]);
      setNotifMessage("");
      setIsNotifModalOpen(false);
      toast.success("Notification sent to all users");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to send notification",
      );
    } finally {
      setSending(false);
    }
  };

  // ── Fetch all admins ────────────────────────────────────────────
  const fetchAdmins = async () => {
    setLoadingAdmins(true);
    try {
      const response = await axios.get(API_PATHS.ADMIN.GET_ALL, {
        headers: { Authorization: `Bearer ${accessToken}` },
        withCredentials: true,
      });
      setAdmins(response.data?.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load admins");
    } finally {
      setLoadingAdmins(false);
    }
  };

  const fetchNotification = async () => {
    try {
      const response = await axios.get(API_PATHS.NOTIFICATION.ADMIN_GET, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setNotifications(response.data.data || []);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    }
  };

  useEffect(() => {
    if (activeTab === "Admin management") fetchAdmins();
    if (activeTab === "Notifications") fetchNotification();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // ── Create admin ────────────────────────────────────────────────
  const handleCreateAdmin = async () => {
    if (
      !newAdmin.adminname ||
      !newAdmin.email ||
      !newAdmin.password ||
      !newAdmin.role
    ) {
      toast.error("All fields are required");
      return;
    }
    setCreating(true);
    try {
      const response = await axios.post(API_PATHS.ADMIN.REGISTER, {
        ...newAdmin,
      });
      toast.success(response.data.message);
      setNewAdmin({ adminname: "", email: "", password: "", role: "" });
      setIsModalOpen(false);
      fetchAdmins(); // refresh list
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create admin");
    } finally {
      setCreating(false);
    }
  };

  // ── Delete admin ────────────────────────────────────────────────
  const handleDeleteAdmin = async (id) => {
    if (!window.confirm("Are you sure you want to delete this admin?")) return;

    try {
      const response = await axios.delete(API_PATHS.ADMIN.DELETE(id), {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      toast.success(response.data.message);
      setAdmins((prev) => prev.filter((a) => a._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete admin");
    }
  };

  // ── View/Edit Admin Handlers ────────────────────────────────────
  const handleOpenViewModal = (admin) => {
    setSelectedAdmin(admin);
    setIsViewModalOpen(true);
  };

  const handleOpenEditModal = (admin) => {
    setSelectedAdmin(admin);
    setEditingAdminData({
      adminname: admin.adminname || "",
      email: admin.email || "",
      role: admin.role || "",
      password: "",
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateAdmin = async () => {
    if (
      !editingAdminData.adminname ||
      !editingAdminData.email ||
      !editingAdminData.role
    ) {
      toast.error("All fields are required");
      return;
    }
    setUpdating(true);
    try {
      const payload = {
        adminname: editingAdminData.adminname,
        email: editingAdminData.email,
        role: editingAdminData.role,
      };
      if (editingAdminData.password) {
        payload.password = editingAdminData.password;
      }

      const response = await axios.patch(
        API_PATHS.ADMIN.UPDATE(selectedAdmin._id),
        payload,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      toast.success(response.data.message || "Admin updated successfully");
      setIsEditModalOpen(false);
      fetchAdmins(); // Refresh admin list
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update admin");
    } finally {
      setUpdating(false);
    }
  };

  // ── Filter & sort ───────────────────────────────────────────────
  const filtered = admins
    .filter((a) => {
      const nameMatch = a.adminname
        ?.toLowerCase()
        .includes(search.toLowerCase());
      const emailMatch = a.email?.toLowerCase().includes(search.toLowerCase());
      const idMatch = a._id
        .slice(-4)
        .toUpperCase()
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchSearch = nameMatch || emailMatch || idMatch;
      const matchRole = roleFilter === "Role" || a.role === roleFilter;
      return matchSearch && matchRole;
    })
    .sort((a, b) => {
      if (sort === "A-Z") return a.adminname.localeCompare(b.adminname);
      if (sort === "Oldest")
        return new Date(a.createdAt) - new Date(b.createdAt);
      return new Date(b.createdAt) - new Date(a.createdAt); // Recent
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
        {filteredTabs.map((tab, idx) => (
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
      {activeTab === "Admin management" && admin?.role !== "content_manager" && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          {/* Panel header */}
          <div className="flex items-start justify-between mb-1">
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Admin Management
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Manage all admins, onboard new members, and control access
                roles.
              </p>
            </div>
            <button
              className="btn btn-sm text-white flex items-center gap-1.5 px-4"
              style={{ backgroundColor: "#1a6b6b" }}
              onClick={() => setIsModalOpen(true)}
            >
              <MdAdd size={16} />
              Add new admin
            </button>
          </div>

          {/* Search & Filters */}
          <div className="flex items-center  gap-3 mt-5 mb-4">
            <label className="input input-bordered input-sm flex items-center gap-2 w-56">
              <MdSearch className="text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search by name, email or ID"
                className="grow text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>

            <select
              className="select select-bordered select-sm pr-8 appearance-none text-sm"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="Role">Role</option>
              <option value="Super Admin">Super Admin</option>
              <option value="Content Manager">Content Manager</option>
              <option value="KYC Reviewer">KYC Reviewer</option>
              <option value="B2B manager">B2B manager</option>
              <option value="User manager">User manager</option>
              <option value="admin">Admin</option>
            </select>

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

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="table w-full text-sm">
              <thead>
                <tr className="text-gray-500 font-medium border-b border-gray-100">
                  <th className="py-3 px-4 text-left font-medium">Admin-ID</th>
                  <th className="py-3 px-4 text-left font-medium">
                    Admin Name
                  </th>
                  <th className="py-3 px-4 text-left font-medium">Email</th>
                  <th className="py-3 px-4  font-medium text-center">Role</th>
                  <th className="py-3 px-4 text-left font-medium">
                    Created on
                  </th>
                  <th className="py-3 px-4 text-center font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {/* Loading skeleton */}
                {loadingAdmins &&
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i} className="border-b border-gray-50">
                      {Array.from({ length: 6 }).map((_, j) => (
                        <td key={j} className="py-3 px-4">
                          <div className="h-4 bg-gray-100 rounded animate-pulse w-3/4" />
                        </td>
                      ))}
                    </tr>
                  ))}

                {/* Empty state */}
                {!loadingAdmins && filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-gray-400">
                      <MdPeople size={40} className="mx-auto mb-2 opacity-30" />
                      <p className="text-sm">No admins found</p>
                    </td>
                  </tr>
                )}

                {/* Rows */}
                {!loadingAdmins &&
                  filtered.map((admin) => (
                    <tr
                      key={admin._id}
                      className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-3 px-4 text-gray-500 font-mono text-xs">
                        AD-{admin._id.slice(-4).toUpperCase()}
                      </td>
                      <td className="py-3 px-4 text-gray-700 font-medium">
                        {admin.adminname}
                      </td>
                      <td className="py-3 px-4 text-gray-500">{admin.email}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-100">
                          {admin.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-500">
                        {new Date(admin.createdAt).toLocaleDateString({
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            title="View"
                            onClick={() => handleOpenViewModal(admin)}
                            className="text-gray-400 hover:text-blue-500 transition-colors"
                          >
                            <MdVisibility size={18} />
                          </button>
                          <button
                            title="Edit"
                            onClick={() => handleOpenEditModal(admin)}
                            className="text-teal-500 hover:text-teal-700 transition-colors"
                          >
                            <MdEdit size={18} />
                          </button>
                          <button
                            title="Delete"
                            onClick={() => handleDeleteAdmin(admin._id)}
                            className="text-red-400 hover:text-red-600 transition-colors disabled:opacity-40"
                          >
                            <MdDelete size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* Record count */}
          {!loadingAdmins && filtered.length > 0 && (
            <p className="text-xs text-gray-400 mt-3 text-right">
              Showing {filtered.length} of {admins.length} admin
              {admins.length !== 1 ? "s" : ""}
            </p>
          )}
        </div>
      )}

      {/* Notifications Panel */}
      {activeTab === "Notifications" && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-[#0B4B54]">
                Notifications
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Broadcast platform-wide notifications to users or admins.
              </p>
            </div>
            <button
              onClick={() => setIsNotifModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#0B4B54] hover:bg-[#2A777C] transition-colors"
            >
              <MdAdd size={16} />
              Add Notification
            </button>
          </div>

          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <MdNotifications size={40} className="opacity-30 mb-2" />
              <p className="text-sm">No notifications yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div
                  key={n._id}
                  className="flex items-start gap-3 p-4 rounded-xl bg-[#EEF7F1] text-[#0B4B54] border border-[#B0D3D4]"
                >
                  <MdNotifications size={18} className="mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{n.message}</p>
                    <p className="text-xs mt-1 opacity-50">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteNotification(n._id)}
                    className="shrink-0 text-red-400 hover:text-red-600 transition-colors"
                    title="Delete"
                  >
                    <MdDeleteOutline size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Placeholder for other tabs */}
      {activeTab !== "Admin management" && activeTab !== "Notifications" && (
        <div className="bg-white rounded-xl shadow-sm p-10 flex items-center justify-center text-gray-400 text-sm">
          {activeTab} settings coming soon...
        </div>
      )}

      {/* Add Notification Modal */}
      {isNotifModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
          onClick={() => setIsNotifModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#0B4B54]">
                Add Notification
              </h2>
              <button
                onClick={() => setIsNotifModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <MdClose size={20} />
              </button>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-[#0B4B54] mb-1">
                Message
              </label>
              <textarea
                rows={4}
                placeholder="Write your notification message..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#B0D3D4] bg-[#EEF7F1] text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2A777C] resize-none"
                value={notifMessage}
                onChange={(e) => setNotifMessage(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsNotifModalOpen(false)}
                className="px-5 py-2 rounded-lg text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddNotification}
                disabled={sending}
                className="px-5 py-2 rounded-lg text-sm font-medium text-white bg-[#0B4B54] hover:bg-[#2A777C] transition-colors disabled:opacity-60"
              >
                {sending ? (
                  <span className="loading loading-spinner loading-sm" />
                ) : (
                  "Send Notification"
                )}
              </button>
            </div>
          </div>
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
            <h2 className="text-xl font-bold text-gray-800 text-center mb-6">
              Add New Admin
            </h2>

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

            <div className="mb-6">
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
                <option value="super_admin">Super Admin</option>
                <option value="admin">Admin</option>
                <option value="KYC_manager">KYC Manager</option>
                <option value="B2B_manager">B2B manager</option>
                <option value="content_manager">Content Manager</option>
              </select>
            </div>

            <div className="flex justify-center">
              <button
                className="btn text-white px-10"
                style={{ backgroundColor: "#1a6b6b" }}
                onClick={handleCreateAdmin}
                disabled={creating}
              >
                {creating ? (
                  <span className="loading loading-spinner loading-sm" />
                ) : (
                  "Create Admin"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Admin Modal */}
      {isViewModalOpen && selectedAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={() => setIsViewModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                Admin Details
              </h2>
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <MdClose size={20} />
              </button>
            </div>

            <div className="space-y-4 text-sm text-gray-700">
              <div>
                <span className="font-semibold block text-gray-500 mb-0.5">Admin ID</span>
                <span className="font-mono text-gray-850">{selectedAdmin._id}</span>
              </div>
              <div>
                <span className="font-semibold block text-gray-500 mb-0.5">Admin Name</span>
                <span className="text-gray-850 font-medium">{selectedAdmin.adminname}</span>
              </div>
              <div>
                <span className="font-semibold block text-gray-500 mb-0.5">Email</span>
                <span className="text-gray-850">{selectedAdmin.email}</span>
              </div>
              <div>
                <span className="font-semibold block text-gray-500 mb-0.5">Role</span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-100 w-fit inline-block">
                  {selectedAdmin.role}
                </span>
              </div>
              <div>
                <span className="font-semibold block text-gray-500 mb-0.5">Joined Date</span>
                <span className="text-gray-850">
                  {new Date(selectedAdmin.createdAt).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="px-6 py-2 rounded-lg text-sm font-medium text-white"
                style={{ backgroundColor: "#1a6b6b" }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Admin Modal */}
      {isEditModalOpen && selectedAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={() => setIsEditModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                Edit Admin
              </h2>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <MdClose size={20} />
              </button>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Admin Name
              </label>
              <input
                type="text"
                placeholder="Enter full name"
                className="input input-bordered w-full text-sm font-medium bg-white border-slate-200 text-slate-700 focus:outline-none"
                value={editingAdminData.adminname}
                onChange={(e) =>
                  setEditingAdminData({ ...editingAdminData, adminname: e.target.value })
                }
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                placeholder="admin@matchmeduo.com"
                className="input input-bordered w-full text-sm font-medium bg-white border-slate-200 text-slate-700 focus:outline-none"
                value={editingAdminData.email}
                onChange={(e) =>
                  setEditingAdminData({ ...editingAdminData, email: e.target.value })
                }
              />
            </div>

            {admin?.role === "super_admin" && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Change Password <span className="text-xs text-gray-400 font-normal">(Leave blank to keep existing)</span>
                </label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  className="input input-bordered w-full text-sm font-medium bg-white border-slate-200 text-slate-700 focus:outline-none"
                  value={editingAdminData.password}
                  onChange={(e) =>
                    setEditingAdminData({ ...editingAdminData, password: e.target.value })
                  }
                />
              </div>
            )}

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <select
                className="select select-bordered w-full text-sm bg-white border-slate-200 text-slate-700 focus:outline-none"
                value={editingAdminData.role}
                onChange={(e) =>
                  setEditingAdminData({ ...editingAdminData, role: e.target.value })
                }
              >
                <option value="super_admin">Super Admin</option>
                <option value="admin">Admin</option>
                <option value="KYC_manager">KYC Manager</option>
                <option value="B2B_manager">B2B manager</option>
                <option value="content_manager">Content Manager</option>
              </select>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="px-5 py-2 rounded-lg text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                className="btn text-white px-6"
                style={{ backgroundColor: "#1a6b6b" }}
                onClick={handleUpdateAdmin}
                disabled={updating}
              >
                {updating ? (
                  <span className="loading loading-spinner loading-sm" />
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
