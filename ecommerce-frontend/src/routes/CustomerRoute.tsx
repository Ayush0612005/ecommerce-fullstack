import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function CustomerRoute() {
  const { isCustomer } = useAuth();

  if (!isCustomer) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}