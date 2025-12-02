import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginAdmin } from "../api"; // Hàm gọi API backend admin

export function AdminLogin({ setIsAuthenticated }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      // Gọi API backend với username và password
      const adminData = await loginAdmin({ username, matkhau: password });

      if (!adminData || adminData.success === false) {
        setError("Sai username hoặc mật khẩu!");
        return;
      }

      // Lưu thông tin admin vào localStorage
      localStorage.setItem("admin", JSON.stringify(adminData));
      localStorage.setItem("isAuthenticated", "true");
      setIsAuthenticated(true);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Có lỗi xảy ra khi đăng nhập!");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <img src="/logots.png" alt="Admin Logo" />
        <h2>Đăng nhập Admin</h2>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Mật khẩu"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">Đăng Nhập</button>
        </form>
        
      </div>
    </div>
  );
}

export default AdminLogin;
