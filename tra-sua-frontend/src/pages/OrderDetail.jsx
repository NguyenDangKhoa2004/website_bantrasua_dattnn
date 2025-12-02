import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_IMG, fetchOrderDetail } from "../api";

const OrderDetail = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const getOrderDetail = async () => {
      try {
        const result = await fetchOrderDetail(orderId);

        if (result && Array.isArray(result.order) && result.order.length > 0) {
          setOrder(result.order);
        } else {
          setError("Không tìm thấy chi tiết đơn hàng.");
        }
      } catch {
        setError("Lỗi khi tải dữ liệu. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    };

    getOrderDetail();
  }, [orderId]);

  const formatCurrency = (value) =>
    new Intl.NumberFormat("vi-VN", { minimumFractionDigits: 0 }).format(value);

  if (loading) return <p>Đang tải chi tiết đơn hàng...</p>;
  if (error) return <p className="error">{error}</p>;
  if (!order.length) return <p>Đơn hàng trống.</p>;

  const firstItem = order[0];

  const tongTienHang = order.reduce((total, item) => {
    const subtotal = item.don_gia * item.so_luong;
    return total + subtotal;
  }, 0);

  const shippingFee = firstItem.tong_tien - tongTienHang;
  const finalShippingFee = Math.max(0, shippingFee);
  const finalTotal = firstItem.tong_tien;

  return (
    <div className="order-container">
      <button
        className="profile-btn-back"
        onClick={() => navigate("/profile", { state: { showOrders: true } })}
      >
        Quay lại
      </button>

      <h2 className="order-title">Chi tiết đơn hàng #{orderId}</h2>

      <div className="order-content">
        {/* Thông tin nhận hàng */}
        <div className="order-section customer-info">
          <h3>Thông tin nhận hàng</h3>
          <p><strong>Tên người nhận:</strong> {firstItem.ten_nguoi_nhan || "Chưa có"}</p>
          <p><strong>Điện thoại:</strong> {firstItem.sdt_giao || "Chưa có"}</p>
          <p><strong>Địa chỉ giao:</strong> {firstItem.dia_chi_giao || "Chưa có"}</p>

          {firstItem.khachhang_id && (
            <>
              <p><strong>Tài khoản:</strong> {firstItem.tenkh || "N/A"}</p>
              <p><strong>Email:</strong> {firstItem.email || "N/A"}</p>
            </>
          )}
        </div>

        {/* Thanh toán & trạng thái */}
        <div className="order-section payment-status">
          <div>
            <h3>Phương thức thanh toán</h3>
            <p><strong>{firstItem.phuong_thuc_thanh_toan || "Chưa xác định"}</strong></p>
          </div>

          <div>
            <h3>Trạng thái đơn hàng</h3>
            <p>
              <strong className={firstItem.trang_thai === "Hoàn thành" ? "status-completed" : ""}>
                {firstItem.trang_thai}
              </strong>
            </p>
          </div>
        </div>

        {/* Danh sách sản phẩm */}
        <div className="order-section">
          <h3>Sản phẩm đã mua</h3>

          <table className="order-table">
            <thead>
              <tr>
                <th>Hình ảnh</th>
                <th>Sản phẩm</th>
                <th>Số lượng</th>
                <th>Giá</th>
                <th>Tổng</th>
              </tr>
            </thead>
            <tbody>
              {order.map((item, index) => (
                <tr key={index}>
                  <td>
                    <img
                      src={
                        item.hinh_anh
                          ? `${API_IMG}/uploads/${item.hinh_anh}`
                          : `${API_IMG}/uploads/no-image.png`
                      }
                      alt={item.ten_douong}
                      className="order-product-image"
                      onError={(e) => (e.target.src = `${API_IMG}/uploads/no-image.png`)}
                    />
                  </td>

                  {/* Tên + danh sách tùy chọn */}
                  <td>
                    {item.ten_douong}

                    {/* 🔥 HIỂN THỊ TÙY CHỌN NẾU CÓ */}
                    {item.tuy_chon?.length > 0 && (
                      <ul className="order-options">
                        {item.tuy_chon.map((opt, i) => (
                          <li key={i}>
                            + {opt.ten_tuychon} ({formatCurrency(opt.gia_them)} đ)
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>

                  <td>{item.so_luong}</td>
                  <td>{formatCurrency(item.don_gia)} đ</td>
                  <td>{formatCurrency(item.don_gia * item.so_luong)} đ</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Tổng kết */}
        <div className="order-total">
          <p><strong>Tạm tính:</strong> <span>{formatCurrency(tongTienHang)} đ</span></p>
          <p><strong>Phí giao hàng:</strong> <span>{formatCurrency(finalShippingFee)} đ</span></p>
          <p><strong>Tổng thanh toán:</strong> <span>{formatCurrency(finalTotal)} đ</span></p>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
