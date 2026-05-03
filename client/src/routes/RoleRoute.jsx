import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const getDefaultRoute = (role) => {
  if (role === "admin") return "/admin/dashboard";
  if (role === "student") return "/student/dashboard";
  return "/login";
};

const RoleRoute = ({ allowedRoles, children }) => {
  const { user } = useAuth();
  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultRoute(user?.role)} replace />;
  }
  return children;
};

export default RoleRoute;
