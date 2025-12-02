import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./css/login.css";
import "./css/dashboard.css";

import AdminLogin from "./pages/AdminLogin.jsx";


import PrivateRoute from "./components/PrivateRoute.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";

// Pages
import Dashboard from "./pages/Dashboard.jsx";
import Category from "./pages/Category.jsx";
import AddCategory from "./pages/AddCategory.jsx";
import EditCategory from "./pages/EditCategory.jsx";
import User from "./pages/Customers.jsx";
import Order from "./pages/Order.jsx";
import OrderDetail from "./pages/OrderDetail.jsx";
import AdminCartList from "./pages/Cart.jsx";
import Product from "./pages/Product.jsx";
import AddProduct from "./pages/AddProduct.jsx";
import EditProduct from "./pages/EditProduct.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    localStorage.getItem("isAuthenticated") === "true"
  );

  return (
    <BrowserRouter>
      <Routes>
        
        {/* Public */}
        <Route 
          path="/login"
          element={
            isAuthenticated ? <Navigate to="/" /> :
            <AdminLogin setIsAuthenticated={setIsAuthenticated} />
          }
        />

       

        {/* Private layout */}
        <Route 
          element={
            <PrivateRoute isAuthenticated={isAuthenticated}>
              <AdminLayout />
            </PrivateRoute>
          }
        >
          {/* Tất cả route bên dưới đều có Sidebar */}
          <Route path="/" element={<Dashboard />} />
          <Route path="/category-list" element={<Category />} />
          <Route path="/add-category" element={<AddCategory />} />
          <Route path="/category-edit/:id" element={<EditCategory />} />
          <Route path="/customers" element={<User />} />
          <Route path="/orders" element={<Order />} />
          <Route path="/order-edit/:id" element={<OrderDetail />} />
          <Route path="/cart-list" element={<AdminCartList />} />
          <Route path="/product-list" element={<Product />} />
          <Route path="/product-add" element={<AddProduct />} />
          <Route path="/product-edit/:id" element={<EditProduct />} />
          <Route path="/product-detail/:id" element={<ProductDetail />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")!).render(
  <App />
);
