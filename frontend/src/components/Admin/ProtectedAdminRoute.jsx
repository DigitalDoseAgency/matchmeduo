import { Navigate } from "react-router";
import useAdminStore from "@stores/admin-store";

const ProtectedAdminRoute = ({ children }) => {
  const { isAuthenticated } = useAdminStore();
  return isAuthenticated ? children : <Navigate to="/admin/auth" replace />;
};

export default ProtectedAdminRoute;
