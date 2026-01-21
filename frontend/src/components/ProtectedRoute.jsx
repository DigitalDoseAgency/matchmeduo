import { Navigate } from "react-router";

const ProtectedRoute = ({ children, user }) => {
  return user ? children : <Navigate to="/auth" replace />;
};

export default ProtectedRoute;
