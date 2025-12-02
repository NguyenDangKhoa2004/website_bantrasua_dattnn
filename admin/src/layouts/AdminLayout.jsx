import { Outlet } from "react-router-dom";
import AdminHeader from "../components/AdminHeader";
import AdminSidebar from "../components/AdminSidebar";

export default function AdminLayout() {
  return (
    <div className="admin-layout">
      <AdminHeader />
      <AdminSidebar />
      
      <div className="content" style={{ marginLeft: "260px", padding: "20px" }}>
        <Outlet />
      </div>
    </div>
  );
}
