// Order.js
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getOrders, updateOrderStatus, deleteOrder } from "../api";

const Order = () => {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState("");
  const navigate = useNavigate();

  // LẤY DANH SÁCH ĐƠN HÀNG
  const fetchOrders = async () => {
  try {
    const result = await getOrders();

    console.log("📦 fetchOrders result:", result);

   if (result.success) {
  console.log("📦 Orders nhận được từ API:", result.orders);
  setOrders(result.orders);
  console.log("✅ Số lượng orders (result.orders.length):", result.orders.length);
} else {
  alert(result.message || "Lỗi tải đơn hàng");
}

  } catch (error) {
    console.error("❌ Lỗi fetchOrders:", error);
    alert("Không thể kết nối server");
  }
};


  useEffect(() => {
    fetchOrders();
  }, []);

  // LỌC THEO TRẠNG THÁI
  const handleFilterChange = (e) => {
    setFilterStatus(e.target.value);
  };

  // CẬP NHẬT TRẠNG THÁI
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const result = await updateOrderStatus(orderId, newStatus);
      if (result.success) {
        setOrders(prev =>
          prev.map(order =>
            order.donhang_id === orderId ? { ...order, trang_thai: newStatus } : order
          )
        );
      } else {
        alert(result.message);
      }
    } catch (error) {
      alert("Cập nhật thất bại");
    }
  };

  

  // LỌC ĐƠN HÀNG
  const filteredOrders = orders.filter(order =>
    filterStatus ? order.trang_thai === filterStatus : true
  );

  return (
    <div className="order-container">
      <div className="filter-form">
        <label htmlFor="status">Lọc theo trạng thái:</label>
        <select id="status" value={filterStatus} onChange={handleFilterChange}>
          <option value="">Tất cả</option>
          <option value="Chờ xác nhận">Chờ xác nhận</option>
          <option value="Đang xử lý">Đang xử lý</option>
          <option value="Đang giao">Đang giao</option>
          <option value="Đã giao">Đã giao</option>
          <option value="Hủy bỏ">Hủy bỏ</option>
        </select>
      </div>

      <div className="orders-grid">
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <div className="order-card" key={order.donhang_id}>
              <p><strong>Khách hàng:</strong> {order.ten_nguoi_nhan}</p>
              <p><strong>SĐT:</strong> {order.sdt_giao}</p>
              <p><strong>Địa chỉ:</strong> {order.dia_chi_giao}</p>
              <p><strong>Ngày đặt:</strong> {new Date(order.ngay_dat).toLocaleString()}</p>
              <p><strong>Tổng tiền:</strong> {Number(order.tong_tien).toLocaleString()} VND</p>

              <div className="status-container">
                <p><strong>Trạng thái:</strong></p>
                <select
                  value={order.trang_thai}
                  onChange={(e) => handleStatusChange(order.donhang_id, e.target.value)}
                >
                  <option value="Chờ xác nhận">Chờ xác nhận</option>
                  <option value="Đang xử lý">Đang xử lý</option>
                  <option value="Đang giao">Đang giao</option>
                  <option value="Đã giao">Đã giao</option>
                  <option value="Hủy bỏ">Hủy bỏ</option>
                </select>
              </div>

              <div className="double-button">
                <button className="xoaview-btn" onClick={() => navigate(`/order-edit/${order.donhang_id}`)}>
                  Xem
                </button>
              </div>
            </div>
          ))
        ) : (
          <p>Không có đơn hàng nào.</p>
        )}
      </div>
    </div>
  );
};

export default Order;