import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../api";
import { GoogleLogin, useGoogleLogin } from "@react-oauth/google";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
  e.preventDefault();
  setError("");

  console.log("🔵 BẮT ĐẦU LOGIN...");
  console.log("📨 Email gửi lên:", email);
  console.log("📨 Password gửi lên:", password);

  const result = await loginUser(email, password);

  console.log("🟢 DỮ LIỆU NHẬN TỪ API:", result);

  // Kiểm tra đúng chuẩn
  if (result.success && result.user && result.token) {

    console.log("✅ API báo LOGIN THÀNH CÔNG!");

    alert("Đăng nhập thành công!");

    console.log("💾 Đang lưu thông tin user vào localStorage...");

    localStorage.setItem("token", result.token);
    localStorage.setItem("address", result.user.diachi);
    localStorage.setItem("phone", result.user.dienthoai);
    localStorage.setItem("user_id", result.user.khachhang_id);
    localStorage.setItem("username", result.user.tenkh);
window.dispatchEvent(new Event("login"));
    console.log("📦 CHECK localStorage NGAY SAU KHI LƯU:");
    console.log("token:", localStorage.getItem("token"));
    console.log("username:", localStorage.getItem("username"));
    console.log("user_id:", localStorage.getItem("user_id"));

    console.log("➡️ Điều hướng về trang chủ...");
    navigate("/");

  } else {
    console.log("❌ LỖI LOGIN:", result.message);
    setError(result.message || "Đăng nhập thất bại");
  }
};


  const handleForgotPassword = () => {};

  const handleError = () => {
    console.log("Login Failed");
  };
 

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const code = params.get("code");
    if (code) {
      handleGoogleSuccess({ code });
      navigate("/register", { replace: true });
    }
  }, [location, navigate]);

  const handleGoogleClick = () => {
    // setIsLoading(true);
    googleSignUp();
  };
  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Đăng Nhập</h2>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Mật khẩu"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {/* Nút Đăng Nhập */}
          <button type="submit">Đăng Nhập</button>

          {/* Link hoặc button Quên mật khẩu */}
          <div className="forgot-password">
            <button
              type="button"
              onClick={handleForgotPassword}
              className="forgot-password-btn"
            >
              Quên mật khẩu?
            </button>
          </div>

          <div className="divider">Hoặc</div>

          {/* <button className="google-btn">
            <img src="/icon/google.svg" alt="" /> Đăng nhập với Google
          </button> */}

          <button
            type="button"
            className="google-btn"
            onClick={handleGoogleClick}
            // disabled={isLoading}
          >
            <img src="/icon/google.svg" alt="" />  Đăng nhập với Google
          </button>

          <p className="switch-link">
            Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default LoginForm;
