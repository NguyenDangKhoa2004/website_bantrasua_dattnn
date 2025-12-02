import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {  registerUser } from "../api"; // đường dẫn đúng file bạn lưu API gọi


export function RegisterForm() {
  const [formData, setFormData] = useState({
    email: "",
    address: "",
    fullName: "",
    password: "",
    confirmPassword: "",
    phone: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

 // ... (code import và state giữ nguyên)

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Mật khẩu không khớp");
      return;
    }

    const userData = {
      username: formData.fullName,
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      address: formData.address,
    };

    // --- 1. LOG DỮ LIỆU CHUẨN BỊ GỬI ĐI ---
    console.log("Đang gửi dữ liệu đăng ký lên server:", userData);

    // Gọi API
    const result = await registerUser(userData);

    // --- 2. LOG KẾT QUẢ TỪ SERVER TRẢ VỀ ---
    console.log("Kết quả từ server:", result);

    if (result.success === false) {
      setError(result.message);
    } else {
      setSuccess("Đăng ký thành công! Đang chuyển hướng...");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    }
  };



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
      <div className="auth-box register">
        <h2>Đăng Ký</h2>

        {error && <p style={{ color: "red" }}>{error}</p>}
        {success && <p style={{ color: "green" }}>{success}</p>}

        <form onSubmit={handleRegister}>
          <div className="row">
            <div className="col-md-6">
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6">
              <input
                type="text"
                name="address"
                placeholder="Địa chỉ"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6">
              <input
                type="text"
                name="fullName"
                placeholder="Họ và Tên"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6">
              <input
                type="password"
                name="password"
                placeholder="Mật khẩu"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6">
              <input
                type="tel"
                name="phone"
                placeholder="Số điện thoại"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6">
              <input
                type="password"
                name="confirmPassword"
                placeholder="Nhập lại mật khẩu"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button type="submit">Đăng Ký</button>
        </form>
        <div className="divider">Hoặc</div>

        <button
          type="button"
          className="google-btn"
          onClick={handleGoogleClick}
          // disabled={isLoading}
        >
          <img src="/icon/google.svg" alt="" /> Đăng ký với Google
        </button>

        <div className="switch-link">
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </div>
      </div>
    </div>
  );
}

export default RegisterForm;
