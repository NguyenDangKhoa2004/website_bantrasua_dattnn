import { StrictMode } from "react";
// BỎ: useState và useEffect, chúng ta sẽ kiểm tra token trực tiếp
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./style/index.css";
import "./style/bootstrap.scss";
import ProductList from "./pages/ProductList.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import Header from "./components/Header.jsx";
import Home from "./components/Home.jsx";
import Footer from "./components/Footer.jsx";
import LoginForm from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import { Environment } from "./environments/environment.js";
import { GoogleOAuthProvider } from "@react-oauth/google";
import 'bootstrap/dist/css/bootstrap.min.css';
import OrderDetail from "./pages/OrderDetail.jsx";
// Import 2 component bảo vệ
import ProtectedRoute from './components/ProtectedRoute.jsx'; 
import GuestRoute from './components/GuestRoute.jsx';
import Profile from "./pages/Profile.jsx";
import UpdateProfile from "./pages/UpdateProfile.jsx";
import SearchResults from "./pages/SearchResults.jsx";
function App() {
  // Bỏ user state và useEffect, vì ProtectedRoute sẽ xử lý
  // việc kiểm tra token mỗi khi route thay đổi.

  return (
    <BrowserRouter>
      <Header />
      <Routes>
        {/* === ROUTE KHÔNG CẦN BẢO VỆ === */}
        <Route path="/" element={<Home />} /> {/* SỬA: / là trang chủ */}
        <Route path="/products" element={<ProductList />} />
         <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order/:orderId" element={<OrderDetail />} />
         <Route path="/search" element={<SearchResults />} />
        {/* === ROUTE CHO KHÁCH (CHƯA ĐĂNG NHẬP) === */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register" element={<Register />} />
        </Route>

        === ROUTE CẦN ĐĂNG NHẬP ===
        <Route element={<ProtectedRoute />}>
          
          
          
          <Route path="/profile" element={<Profile />} />
           <Route path="/update-profile" element={<UpdateProfile />} /> 
        </Route>

        {/* XÓA: Route /home (vì / đã là home) */}
        {/* XÓA: Route /login cũ (đã đưa vào GuestRoute) */}

      </Routes>
      <Footer />
    </BrowserRouter>
  );
}
const clientId = Environment.GG_CLIENT_ID;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={clientId}>
      <App />
    </GoogleOAuthProvider>
  </StrictMode>
);