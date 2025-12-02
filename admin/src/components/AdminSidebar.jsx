import React, { useState } from "react";
import { Link } from "react-router-dom";

import {
  FaBox, FaClipboardList, FaPlusCircle, FaTags, FaFolder,
  FaShoppingCart, FaUserCheck, FaShoppingBag, FaCartArrowDown
} from "react-icons/fa";

export default function AdminSidebar() {
  const [openMenu, setOpenMenu] = useState({
    products: false,
    categories: false,
    carts: false
  });

  const toggleMenu = (menu) => {
    setOpenMenu(prev => ({
      ...prev,
      [menu]: !prev[menu]
    }));
  };

  return (
    <div className="sidebar open">
      
      {/* Sản phẩm */}
      <Link to="#" className="menu-item" onClick={() => toggleMenu("products")}>
        <FaBox /> Quản lý sản phẩm
      </Link>
      <div className={`submenu ${openMenu.products ? "active" : ""}`}>
        <Link to="/product-list"><FaClipboardList /> Sản phẩm</Link>
        <Link to="/product-add"><FaPlusCircle /> Thêm sản phẩm</Link>
      </div>

      {/* Danh mục */}
      <Link to="#" className="menu-item" onClick={() => toggleMenu("categories")}>
        <FaTags /> Quản lý danh mục
      </Link>
      <div className={`submenu ${openMenu.categories ? "active" : ""}`}>
        <Link to="/category-list"><FaFolder /> Danh mục</Link>
      </div>

      {/* Đơn hàng */}
      <Link to="/orders" className="menu-item">
        <FaShoppingCart /> Quản lý đơn hàng
      </Link>

      {/* Khách hàng */}
      <Link to="/customers" className="menu-item">
        <FaUserCheck /> Quản lý khách hàng
      </Link>

      {/* Giỏ hàng */}
      <Link to="#" className="menu-item" onClick={() => toggleMenu("carts")}>
        <FaShoppingBag /> Quản lý giỏ hàng
      </Link>
      <div className={`submenu ${openMenu.carts ? "active" : ""}`}>
        <Link to="/cart-list"><FaCartArrowDown /> Giỏ hàng</Link>
      </div>

    </div>
  );
}
