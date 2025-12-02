// OrderDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getOrderById, API_IMG } from "../api"; // ← ĐÚNG TÊN HÀM

const OrderDetail = () => {
  const { id } = useParams();
  const [orderInfo, setOrderInfo] = useState(null); // Thông tin chung đơn hàng
  const [products, setProducts] = useState([]); // Danh sách sản phẩm
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      if (!id) {
        console.error("Order ID is missing!");
        setLoading(false);
        return;
      }

      try {
        const data = await getOrderById(id);
        console.log("Backend response:", data);

        if (data.success && data.order && data.order.length > 0) {
          const firstItem = data.order[0]; // Lấy phần tử đầu tiên để lấy thông tin chung

          setOrderInfo({
            donhang_id: firstItem.donhang_id,
            ten_nguoi_nhan: firstItem.ten_nguoi_nhan,
            sdt_giao: firstItem.sdt_giao,
            dia_chi_giao: firstItem.dia_chi_giao,
            ngay_dat: firstItem.ngay_dat,
            tong_tien: firstItem.tong_tien,
            trang_thai: firstItem.trang_thai,
            tenkh: firstItem.tenkh,
            email: firstItem.email,
            dienthoai: firstItem.dienthoai,
            diachi: firstItem.diachi,
          });

          // Lấy danh sách sản phẩm từ tất cả các phần tử
          setProducts(
            data.order.map((item) => ({
              ten_douong: item.ten_douong,
              so_luong: item.so_luong,
              don_gia: item.don_gia,
              tong: item.so_luong * item.don_gia,
              hinh_anh: item.hinh_anh,
            }))
          );
        } else {
          setOrderInfo(null);
          setProducts([]);
        }
      } catch (error) {
        console.error("Lỗi khi tải chi tiết đơn hàng:", error);
        setOrderInfo(null);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [id]);

  if (loading) {
    return <div className="text-center">Đang tải chi tiết đơn hàng...</div>;
  }

  if (!orderInfo) {
    return (
      <div className="text-center text-danger">Không tìm thấy đơn hàng!</div>
    );
  }

  return (
    <div className="order-details-container ">
      <h1 className="mb-4">Chi tiết đơn hàng #{orderInfo.donhang_id}</h1>

      {/* Thông tin khách hàng & đơn hàng */}
      <div className="order-info-card p-3 mb-4 border rounded">
        <h5>Thông tin nhận hàng</h5>
        <p>
          <strong>Khách hàng:</strong> {orderInfo.ten_nguoi_nhan}{" "}
          {orderInfo.tenkh ? `(${orderInfo.tenkh})` : ""}
        </p>
        <p>
          <strong>SĐT:</strong> {orderInfo.sdt_giao || orderInfo.dienthoai}
        </p>
        <p>
          <strong>Địa chỉ:</strong> {orderInfo.dia_chi_giao || orderInfo.diachi}
        </p>
        <p>
          <strong>Email:</strong> {orderInfo.email || "Không có"}
        </p>
        <p>
          <strong>Ngày đặt:</strong>{" "}
          {new Date(orderInfo.ngay_dat).toLocaleString("vi-VN")}
        </p>
        <p>
          <strong>Tổng tiền:</strong>{" "}
          <strong className="text-danger">
            {Number(orderInfo.tong_tien).toLocaleString()} VNĐ
          </strong>
        </p>
        <p>
          <strong>Trạng thái:</strong>
          <span className={`badge ${getStatusColor(orderInfo.trang_thai)}`}>
            {orderInfo.trang_thai}
          </span>
        </p>
      </div>

      {/* Danh sách sản phẩm */}
      <h5>Sản phẩm trong đơn</h5>
      {products.length > 0 ? (
        <table className="table table-bordered table-hover">
          <thead className="table-light">
            <tr>
              <th>Hình ảnh</th>
              <th>Tên sản phẩm</th>
              <th>Số lượng</th>
              <th>Đơn giá</th>
              <th>Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => (
              <tr key={index}>
                <td>
                  {product.hinh_anh ? (
                    <img
                      src={`${API_IMG}/${product.hinh_anh}`}
                      alt={product.ten_douong}
                      style={{
                        width: "60px",
                        height: "60px",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <div
                      className="bg-light border"
                      style={{ width: "60px", height: "60px" }}
                    ></div>
                  )}
                </td>
                <td>
                  {product.ten_douong}
                  {product.tuy_chon && product.tuy_chon.length > 0 && (
                    <ul className="mb-0">
                      {product.tuy_chon.map((tc, i) => (
                        <li
                          key={i}
                          style={{ fontSize: "0.85em", color: "#555" }}
                        >
                          {tc.ten_tuychon}{" "}
                          {tc.gia_them > 0
                            ? `( +${Number(tc.gia_them).toLocaleString()} VNĐ )`
                            : ""}
                        </li>
                      ))}
                    </ul>
                  )}
                </td>
                <td className="text-center">{product.so_luong}</td>
                <td>{Number(product.don_gia).toLocaleString()} VNĐ</td>
                <td>{product.tong.toLocaleString()} VNĐ</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan="4" className="text-end">
                <strong>Tổng cộng:</strong>
              </td>
              <td>
                <strong>
                  {Number(orderInfo.tong_tien).toLocaleString()} VNĐ
                </strong>
              </td>
            </tr>
          </tfoot>
        </table>
      ) : (
        <p className="text-muted">Không có sản phẩm nào.</p>
      )}

      <div className="back-button-container mt-4">
        <Link to="/orders" className="btn btn-secondary">
          Quay lại danh sách
        </Link>
      </div>
    </div>
  );
};

// Helper: Màu trạng thái
const getStatusColor = (status) => {
  switch (status) {
    case "Chờ xác nhận":
      return "bg-warning text-dark";
    case "Đang xử lý":
      return "bg-info text-white";
    case "Đang giao":
      return "bg-primary text-white";
    case "Đã giao":
      return "bg-success text-white";
    case "Hủy bỏ":
      return "bg-danger text-white";
    default:
      return "bg-secondary text-white";
  }
};

export default OrderDetail;
