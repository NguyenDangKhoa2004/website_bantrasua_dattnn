import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchURLMomo, getCart, placeOrder } from "../api";

const Checkout = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // 🔥 Session cho khách chưa login
  const [sessionId] = useState(() => {
    let sess = sessionStorage.getItem("session_id");
    if (!sess) {
      sess = "sess_" + Math.random().toString(36).substring(2, 10);
      sessionStorage.setItem("session_id", sess);
    }
    return sess;
  });

  const userId = localStorage.getItem("user_id");

  // 🔥 Thông tin khách hàng
  const [customerInfo, setCustomerInfo] = useState({
    name: localStorage.getItem("username") || "",
    phone: localStorage.getItem("phone") || "",
    address: localStorage.getItem("address") || "",
  });

  const [cartItems, setCartItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("Tiền mặt");

  // 🔥 Fetch cart khi vào trang
  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
  try {
    const data = await getCart(userId, sessionId);
    if (!data || !Array.isArray(data.items)) {
      setCartItems([]);
      return;
    }

    const mappedItems = data.items.map((item, idx) => ({
      id: idx,
      chitiet_giohang_id: item.chitiet_giohang_id, // ← CẦN ĐỂ LẤY TÙY CHỌN
      douong_id: item.douong_id,
      product_name: item.ten_douong,
      price: Number(item.gia_luu_tru) || 0,
      quantity: Number(item.so_luong) || 0,
      tuy_chon: item.tuy_chon || [], // ← LẤY TÙY CHỌN TỪ API
    }));

    setCartItems(mappedItems);
  } catch (err) {
    console.error("Lỗi fetch cart:", err);
    setCartItems([]);
  }
};

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = 30000; // 30k
  const total = subtotal + shippingFee;

  const formatCurrency = (value) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);

  // 🔥 Đặt hàng
  const handleOrder = async () => {
    if (!customerInfo.name || !customerInfo.phone || !customerInfo.address) {
      alert("Vui lòng nhập đầy đủ thông tin giao hàng.");
      return;
    }

    if (cartItems.length === 0) {
      alert("Giỏ hàng trống!");
      return;
    }

   const orderData = {
  user_id: userId || null,
  session_id: sessionId,
  customer_info: customerInfo,
  payment_method: paymentMethod,
  items: cartItems.map(item => ({
    douong_id: item.douong_id,
    quantity: item.quantity,          // backend cần
    don_gia: item.price,              // backend cần
    tuychon: item.tuy_chon || [],     // ← đổi đúng key!
  })),
};


    setLoading(true);

    try {
      // MOMO/Chuyển khoản
      if (paymentMethod === "Chuyển khoản") {
        const res = await fetchURLMomo(orderData);
        if (res?.payUrl) {
          window.location.href = res.payUrl;
        } else {
          alert("Không thể tạo thanh toán MOMO.");
        }
        return;
      }

      // Thanh toán tiền mặt
      const res = await placeOrder(orderData);
      if (res.success) {
        alert("Đặt hàng thành công!");
        navigate(`/order/${res.donhang_id}`);
      } else {
        alert("Đặt hàng thất bại, thử lại.");
      }
    } catch (err) {
      console.error("Lỗi đặt hàng:", err);
      alert("Có lỗi xảy ra, thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-container">
      <div className="row">
        {/* THÔNG TIN KHÁCH HÀNG */}
        <div className="col-md-6">
          <div className="checkout-card p-4">
            <h4>Thông tin thanh toán</h4>

            <label>Họ và Tên</label>
            <input
              className="form-control mb-2"
              value={customerInfo.name}
              onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
            />

            <label>Số điện thoại</label>
            <input
              className="form-control mb-2"
              value={customerInfo.phone}
              onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
            />

            <label>Địa chỉ giao hàng</label>
            <input
              className="form-control mb-3"
              value={customerInfo.address}
              onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })}
            />

            <h5>Phương thức thanh toán</h5>
            {["Tiền mặt", "Chuyển khoản"].map((method) => (
              <div className="form-check" key={method}>
                <input
                  className="form-check-input"
                  type="radio"
                  value={method}
                  checked={paymentMethod === method}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <label className="form-check-label">{method === "Chuyển khoản" ? "Chuyển khoản (MOMO)" : method}</label>
              </div>
            ))}
          </div>
        </div>

        {/* ĐƠN HÀNG */}
        <div className="col-md-6">
          <div className="checkout-card p-4">
            <h4>Đơn hàng của bạn</h4>

            <table className="checkout-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Số lượng</th>
                  <th>Giá</th>
                </tr>
              </thead>
              <tbody>
                {cartItems.map((item) => (
                  <tr key={item.id}>
                    <td>
  {item.product_name}
  {/* HIỂN THỊ TÙY CHỌN */}
  {item.tuy_chon && item.tuy_chon.length > 0 && (
    <div className="text-muted small mt-1">
      {item.tuy_chon.map((opt, i) => (
        <div key={i}>→ {opt.ten_nhom}: <strong>{opt.ten_tuychon}</strong>
          {opt.gia_them > 0 && <span className="text-success"> (+{formatCurrency(opt.gia_them)})</span>}
        </div>
      ))}
    </div>
  )}
</td>
                    <td>{item.quantity}</td>
                    <td>{formatCurrency(item.price * item.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <hr />
            <div className="d-flex justify-content-between"><strong>Tạm tính:</strong> <span>{formatCurrency(subtotal)}</span></div>
            <div className="d-flex justify-content-between"><strong>Phí giao hàng:</strong> <span>{formatCurrency(shippingFee)}</span></div>
            <div className="d-flex justify-content-between checkout-total"><strong>Tổng cộng:</strong> <span>{formatCurrency(total)}</span></div>

            <button
              className="checkout-button"
              onClick={handleOrder}
              disabled={loading}
            >
              {loading ? "Đang xử lý..." : "ĐẶT HÀNG"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
