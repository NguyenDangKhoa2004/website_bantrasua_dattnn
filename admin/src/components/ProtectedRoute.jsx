import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext"; // Sử dụng useAuth

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth(); // Lấy trạng thái xác thực từ context

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return children; // Nếu đã xác thực, render trang con
};

export default ProtectedRoute;
