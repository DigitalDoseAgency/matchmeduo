import React, { useEffect } from "react";
import { Navigate } from "react-router";
import useAdminStore from "@stores/admin-store";
import toast from "react-hot-toast";

const AdminRBACRoute = ({ children, roles }) => {
  const { admin, isAuthenticated } = useAdminStore();

  useEffect(() => {
    if (isAuthenticated && admin && !roles.includes(admin.role)) {
      toast.error("Access Denied: You do not have permission to access this page.");
    }
  }, [admin, isAuthenticated, roles]);

  if (!isAuthenticated) {
    return <Navigate to="/admin/auth" replace />;
  }

  if (admin && !roles.includes(admin.role)) {
    return <Navigate to="/admin" replace />;
  }

  return children;
};

export default AdminRBACRoute;
