import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const GuestRoute = () => {
  const token = localStorage.getItem('token');

  // Nếu có token (đã đăng nhập), điều hướng về trang chủ.
  // Nếu không, cho phép truy cập (Login/Register).
  return token ? <Navigate to="/" replace /> : <Outlet />;
};

export default GuestRoute;