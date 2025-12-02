import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { fetchOrdersByUser } from "../api";

const Profile = () => {
  const [orders, setOrders] = useState([]);
  const [showOrders, setShowOrders] = useState(false);
  const [showReviews, setShowReviews] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const userId = localStorage.getItem("user_id");

  useEffect(() => {
    if (userId) {
      loadOrders();
      // loadReviews(); // Có thể mở sau khi implement API đánh giá
    } else {
      setError("Vui lòng đăng nhập để xem tài khoản.");
    }
  }, [userId]);

  useEffect(() => {
    if (location.state?.showOrders) {
      setShowOrders(true);
    }
  }, [location.state]);

  const loadOrders = async () => {
    try {
      const ordersData = await fetchOrdersByUser(userId); 
      console.log("Kết quả fetchOrdersByUser:", ordersData);

      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setError(null); // reset lỗi nếu có
    } catch (err) {
      console.error("Lỗi khi fetchOrdersByUser:", err);
      setOrders([]);
      setError("Lỗi khi tải dữ liệu đơn hàng.");
    }
  };

  return (
    <div className="profile-container">
      <h2 className="profile-title">Tài Khoản Của Tôi</h2>

      <button
        className="profile-btn update-profile-btn"
        onClick={() => navigate("/update-profile")}
      >
        Cập nhật thông tin
      </button>

      {error && <p className="profile-error">{error}</p>}

      {/* Dashboard tổng quan */}
      {!showOrders && !showReviews && (
        <div className="profile-summary">
          <div className="profile-card">
            <h3>{orders.length}</h3>
            <p>Tổng số đơn hàng</p>
            <button className="profile-btn" onClick={() => setShowOrders(true)}>
              Xem đơn hàng
            </button>
          </div>
        </div>
      )}

      {/* Danh sách đơn hàng */}
      {showOrders && (
        <div className="profile-orders">
          <h3 className="profile-section-title">Lịch Sử Đơn Hàng</h3>
          <button className="profile-btn-back" onClick={() => setShowOrders(false)}>
            Quay lại
          </button>

          {orders.length === 0 ? (
            <p className="empty-orders">Bạn chưa có đơn hàng nào.</p>
          ) : (
            <div className="timeline">
              {orders.map((order) => (
                <div key={order.donhang_id} className="timeline-item">
                  <div className="timeline-content">
                    <h4>Mã đơn: {order.donhang_id}</h4>
                    <p><strong>Ngày đặt:</strong> {order.ngay_dat}</p>
                    <p><strong>Người nhận:</strong> {order.ten_nguoi_nhan}</p>
                    <p><strong>SĐT giao:</strong> {order.sdt_giao}</p>
                    <p><strong>Địa chỉ giao:</strong> {order.dia_chi_giao}</p>
                    <p><strong>Tổng tiền:</strong> {order.tong_tien ? `${order.tong_tien} đ` : "Chưa có"}</p>
                    <span className={`status-badge status-${order.trang_thai?.toLowerCase().replace(/\s/g, "-") || "pending"}`}>
                      {order.trang_thai || "Đang xử lý"}
                    </span>
                    <button
                      className="profile-btn order-detail-btn"
                      onClick={() => navigate(`/order/${order.donhang_id}`)}
                    >
                      Xem Chi Tiết
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      
    </div>
  );
};

export default Profile;
