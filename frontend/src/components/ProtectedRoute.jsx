import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children }) => {
  const auth = useAuth();
  const token = auth?.token || localStorage.getItem("token");
  const user = auth?.user || JSON.parse(localStorage.getItem("user") || "null");

  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;