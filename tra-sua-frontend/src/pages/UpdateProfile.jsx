import { useState, useEffect } from "react";
import { getUserProfile, updateUserProfile } from "../api";

const UpdateProfile = () => {
  const [user, setUser] = useState({
    email: "",
    username: "",
    phone: "",
    address: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userData = await getUserProfile();
        setUser((prev) => ({
          ...prev,
          email: userData.email || "",
          username: userData.username || "",
          phone: userData.phone || "",
          address: userData.address || "",
        }));
      } catch (error) {
        console.error("❌ Lỗi khi lấy dữ liệu người dùng:", error);
        alert(error.message || "Không thể lấy dữ liệu người dùng");
      }
    };
    fetchUserData();
  }, []);

  const handleChange = (e) => {
    setUser((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (user.newPassword && user.newPassword !== user.confirmPassword) {
      alert("❌ Mật khẩu mới và xác nhận mật khẩu không khớp!");
      return;
    }

    const payload = {
      username: user.username,
      phone: user.phone,
      address: user.address,
    };

    if (user.currentPassword && user.newPassword) {
      payload.currentPassword = user.currentPassword;
      payload.newPassword = user.newPassword;
    }

    try {
      const res = await updateUserProfile(payload);
if (res.success) {
  alert("✅ Cập nhật hồ sơ thành công!");
  setUser((prev) => ({
    ...prev,
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  }));
} else {
  alert("❌ Cập nhật thất bại: " + res.message);
}

    } catch (error) {
      console.error("❌ Lỗi cập nhật hồ sơ:", error);
      alert(error.message || "Cập nhật hồ sơ thất bại!");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box register">
        <h2 className="text-center">Update Profile</h2>
        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6">
              <input type="email" className="form-control" name="email" value={user.email} disabled />
            </div>
            <div className="col-md-6">
              <input type="text" className="form-control" name="username" value={user.username} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
              <input type="text" className="form-control" name="phone" value={user.phone} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
              <input type="text" className="form-control" name="address" value={user.address} onChange={handleChange} required />
            </div>
          </div>

          <div className="divider text-center">Password Update</div>

          <div className="row">
            <div className="col-md-6">
              <input type="password" className="form-control" name="currentPassword" value={user.currentPassword} onChange={handleChange} placeholder="Current Password" />
            </div>
            <div className="col-md-6">
              <input type="password" className="form-control" name="newPassword" value={user.newPassword} onChange={handleChange} placeholder="New Password" />
            </div>
            <div className="col-md-12">
              <input type="password" className="form-control" name="confirmPassword" value={user.confirmPassword} onChange={handleChange} placeholder="Confirm New Password" />
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-100">Update Profile</button>
        </form>
      </div>
    </div>
  );
};

export default UpdateProfile;
