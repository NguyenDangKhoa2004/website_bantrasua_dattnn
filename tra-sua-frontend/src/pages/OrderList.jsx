import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchOrdersByUser, fetchReviewsByUser } from "../api";
import OrderList from "./OrderList"; // Giả sử bạn có component này
import ReviewList from "./ReviewList"; // Nếu có đánh giá

const Profile = () => {
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState(null);
  const [showOrders, setShowOrders] = useState(false);
  const [showReviews, setShowReviews] = useState(false);

  const navigate = useNavigate();
  const userId = localStorage.getItem("user_id");

  useEffect(() => {
    if (!userId) {
      setError("Vui lòng đăng nhập để xem tài khoản.");
      return;
    }

    // Load dữ liệu khi có userId
    const loadData = async () => {
      try {
        const ordersData = await fetchOrdersByUser(userId);
        setOrders(ordersData?.orders || []);

        const reviewsData = await fetchReviewsByUser(userId);
        setReviews(reviewsData?.reviews || []);
      } catch (err) {
        console.error("Lỗi khi load dữ liệu:", err);
        setError("Không thể tải dữ liệu. Vui lòng thử lại.");
      }
    };

    loadData();
  }, [userId]);

  return (
    <div className="profile-container">
      <h2 className="profile-title">Tài Khoản Của Tôi</h2>

      {error && <p className="profile-error">{error}</p>}

      {!error && (
        <>
          <div className="profile-summary">
            <div className="profile-card">
              <h3>{orders.length}</h3>
              <p>Tổng số đơn hàng</p>
              <button className="profile-btn" onClick={() => setShowOrders(true)}>
                Xem đơn hàng
              </button>
            </div>

            <div className="profile-card">
              <h3>{reviews.length}</h3>
              <p>Tổng số đánh giá</p>
              <button className="profile-btn" onClick={() => setShowReviews(true)}>
                Xem đánh giá
              </button>
            </div>
          </div>

          {showOrders && (
            <OrderList
              orders={orders}
              onBack={() => setShowOrders(false)}
            />
          )}

          {showReviews && (
            <ReviewList
              reviews={reviews}
              onBack={() => setShowReviews(false)}
            />
          )}
        </>
      )}
    </div>
  );
};

export default Profile;
