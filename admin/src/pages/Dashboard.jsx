import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaUser, FaBox, FaClipboardList, FaPlusCircle, FaTags, FaFolder, FaShoppingCart, FaUserCheck, FaComments, FaThumbsUp, FaShoppingBag, FaCartArrowDown, FaChartPie, FaChartLine } from "react-icons/fa";
import { BiMenu } from "react-icons/bi";
import "../css/dashboard.css";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ State xác thực
  // const [isAuthenticated, setIsAuthenticated] = useState(
  //   !!localStorage.getItem("token")
  // );

  // useEffect(() => {
  //   if (!isAuthenticated) {
  //     navigate("/login", { replace: true });
  //   }
  // }, [isAuthenticated, navigate]);

  const username = "Admin";
  const statistics = { orders: 100, products: 50, reviews: 30 };

  const [openMenu, setOpenMenu] = useState({
    products: false,
    categories: false,
    orders: false,
    reviews: false,
    carts: false,
    stats: false
  });

  const toggleMenu = (menu) => {
    setOpenMenu((prev) => ({
      ...prev,
      [menu]: !prev[menu]
    }));
  };

  const [showStats, setShowStats] = useState(location.pathname === "/");

  useEffect(() => {
    setShowStats(location.pathname === "/");
  }, [location.pathname]);

  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div>
      <header>
        <div className="logo">
  <Link to="/">
    <img src="logots.png" alt="Logo" />
  </Link>
</div>
        <h4><Link to="/">Dashboard</Link></h4>
        <div className="admin-info">
          <div className="dropdown">
            <FaUser />
            <span className="username">{username}</span>
            <div className="dropdown-menu">
              <button
                className="logout-btn"
                onClick={() => {
                  localStorage.removeItem("token");
                  setIsAuthenticated(false);
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="toggle-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
          <BiMenu />
        </div>
      </header>

      <div className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <Link to="#" className="menu-item" onClick={() => toggleMenu("products")}>
          <FaBox /> Quản lý sản phẩm
        </Link>
        <div className={`submenu ${openMenu.products ? "active" : ""}`}>
          <Link to="/product-list"><FaClipboardList /> Sản phẩm</Link>
          <Link to="/product-add"><FaPlusCircle /> Thêm sản phẩm</Link>
        </div>

        <Link to="#" className="menu-item" onClick={() => toggleMenu("categories")}>
          <FaTags /> Quản lý danh mục
        </Link>
        <div className={`submenu ${openMenu.categories ? "active" : ""}`}>
          <Link to="/category-list"><FaFolder /> Danh mục</Link>
        </div>

        <Link to="/orders" className="menu-item">
          <FaShoppingCart /> Quản lý đơn hàng
        </Link>

        <Link to="/customers" className="menu-item">
          <FaUserCheck /> Quản lý khách hàng
        </Link>

        

        <Link to="#" className="menu-item" onClick={() => toggleMenu("carts")}>
          <FaShoppingBag /> Quản lý giỏ hàng
        </Link>
        <div className={`submenu ${openMenu.carts ? "active" : ""}`}>
          <Link to="/cart-list"><FaCartArrowDown /> Giỏ hàng</Link>
        </div>

        
      </div>

      {showStats && (
        <div className="stats-container">
          <div className="stats-box">
            <p>{statistics.orders}</p>
            <h3>Đơn hàng</h3>
            <Link to="/orders" className="btn-view">Xem chi tiết</Link>
          </div>
          <div className="stats-box">
            <p>{statistics.products}</p>
            <h3>Sản phẩm</h3>
            <Link to="/product-list" className="btn-view">Xem chi tiết</Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
