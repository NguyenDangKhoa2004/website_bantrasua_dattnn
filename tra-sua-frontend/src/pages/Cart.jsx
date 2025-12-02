import { useEffect, useState } from "react";
import { getCart, updateCartQuantity, removeFromCart, API_IMG } from "../api";
import { useNavigate } from "react-router-dom";

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // --- Lấy session_id ---
  const [sessionId, setSessionId] = useState(() => {
    let sess = sessionStorage.getItem("session_id");
    if (!sess) {
      sess = "sess_" + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem("session_id", sess);
      console.log("Tạo session mới:", sess);
    }
    console.log("Session hiện tại:", sess);
    return sess;
  });
  const userId = localStorage.getItem("user_id");

  useEffect(() => {
    console.log("%c[useEffect] Fetch cart triggered!", "color: orange");
    fetchCart();
  }, [sessionId]);

  const fetchCart = async () => {
    try {
      console.log("%c[GỌI API] getCart()", "color: blue", { sessionId });

      const result = await getCart(userId, sessionId);
      console.log("%c[KẾT QUẢ getCart]:", "color: green", result);

      if (Array.isArray(result.items) && result.items.length > 0) {
       const cleanedItems = result.items.map((item) => {
  console.log("Item từ API (có tùy chọn):", item); // ← XEM LOG NÀY ĐI!

  return {
    ...item,
    gia_don_vi: Number(item.gia_luu_tru) || 0,
    quantity: Number(item.so_luong) || 0,
    chitiet_giohang_id: item.chitiet_giohang_id,
    hinh_anh: item.hinh_anh,
    ten_douong: item.ten_douong,
    // ← QUAN TRỌNG: GIỮ LẠI TÙY CHỌN!
    tuy_chon: item.tuy_chon || [], 
  };
})
          .filter((item) => {
            console.log(
              `%cKiểm tra item ${item.chitiet_giohang_id}: quantity=${item.quantity}`,
              "color: purple"
            );
            return item.quantity > 0;
          });

        console.log("%c[Cleaned Cart Items]:", "color: darkcyan", cleanedItems);

        setCartItems(cleanedItems);

        if (cleanedItems.length === 0) {
          console.log(
            "%c⚠ API trả về items nhưng quantity = 0 hết → giỏ trống!",
            "color:red"
          );
        }

        setError("");
      } else {
        console.log("%cAPI trả về items trống hoặc không hợp lệ!", "color:red");
        setCartItems([]);
        setError("Giỏ hàng của bạn đang trống");
      }
    } catch (err) {
      console.error("Lỗi fetchCart:", err);
      setCartItems([]);
      setError("Lỗi kết nối hoặc dữ liệu không hợp lệ.");
    }
  };

  const handleQuantityChange = async (chitiet_giohang_id, newQuantity) => {
    console.log("%c[HANDLE QUANTITY]", "color: orange; font-weight: bold", {
      chitiet_giohang_id,
      newQuantity,
    });

    if (newQuantity < 1) {
      console.log(
        "%c→ newQuantity < 1 → chuẩn bị XÓA sản phẩm!",
        "color: red; font-weight:bold"
      );

      if (window.confirm("Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?")) {
        console.log("→ Người dùng đồng ý xóa.");
        handleRemoveFromCart(chitiet_giohang_id);
      } else {
        console.log("→ Người dùng HỦY xóa.");
      }
      return;
    }

    console.log("%c[GỌI API] updateCartQuantity()", "color: blue", {
      chitiet_giohang_id,
      newQuantity,
      sessionId,
    });

    const result = await updateCartQuantity(
      chitiet_giohang_id,
      newQuantity,
      sessionId
    );
    console.log("%c[KẾT QUẢ updateCartQuantity]:", "color: green", result);

    if (!result || result.error) {
      console.error("%c⚠ updateCartQuantity trả lỗi:", "color:red", result);
    }

    fetchCart();
  };

  const handleRemoveFromCart = async (chitiet_giohang_id) => {
    console.log("%c[GỌI API] removeFromCart()", "color: blue", {
      chitiet_giohang_id,
      sessionId,
    });

    const result = await removeFromCart(chitiet_giohang_id, sessionId);
    console.log("%c[KẾT QUẢ removeFromCart]:", "color: green", result);

    if (result.success) {
      console.log("→ Xóa thành công → fetch lại giỏ hàng");
      fetchCart();
    } else {
      console.error("→ Xóa thất bại:", result);
      alert(result.message || "Xóa sản phẩm thất bại!");
    }
  };

  const handleCheckout = () => {
    console.log("%c[CHECKOUT] Điều hướng tới /checkout", "color: teal");
    navigate("/checkout");
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat("vi-VN", { minimumFractionDigits: 0 }).format(value);

  const totalPrice = cartItems.reduce(
    (total, item) => total + item.gia_don_vi * item.quantity,
    0
  );

  const shippingFee = 30000;
  const finalTotal = totalPrice + shippingFee;

  return (
    <div className="cart-container">
      <h2 className="cart-title">Giỏ hàng</h2>

      {error ? (
        <p className="alert alert-danger text-center">{error}</p>
      ) : cartItems.length === 0 ? (
        <p className="alert alert-warning text-center">Giỏ hàng trống</p>
      ) : (
        <>
          {cartItems.map((item) => (
            <div key={item.chitiet_giohang_id} className="row cart-item">
              <div className="col-md-2">
                <img
                  src={`${API_IMG}/uploads/${item.hinh_anh?.trim()}`}
                  alt={item.ten_douong}
                  className="cart-item-image img-fluid"
                  onError={(e) => {
                    console.log("❌ Lỗi load ảnh:", item.hinh_anh);
                    console.log("→ URL đang load:", e.target.src);
                  }}
                />
              </div>
              <div className="col-md-5 d-flex flex-column justify-content-center">
                <h5 className="cart-item-name">{item.ten_douong}</h5>
                {/* === HIỂN THỊ TÙY CHỌN === */}
  {item.tuy_chon && item.tuy_chon.length > 0 ? (
    <div className="text-muted small">
      {item.tuy_chon.map((opt, idx) => (
        <div key={idx}>
          → {opt.ten_nhom}: <strong>{opt.ten_tuychon}</strong>
          {opt.gia_them > 0 && (
            <span className="text-success"> (+{formatCurrency(opt.gia_them)}đ)</span>
          )}
        </div>
      ))}
    </div>
  ) : (
    <div className="text-muted small">Không có tùy chọn</div>
  )}
                <p className="text-muted">
                  {formatCurrency(item.gia_don_vi)} đ
                </p>
              </div>
              <div className="col-md-2 quantity-container">
                <button
                  className="quantity-btn"
                  onClick={() => {
                    console.log("%c[CLICK -]", "color:red", item);
                    handleQuantityChange(
                      item.chitiet_giohang_id,
                      item.quantity - 1
                    );
                  }}
                >
                  -
                </button>

                <span className="quantity-text">{item.quantity}</span>

                <button
                  className="quantity-btn"
                  onClick={() => {
                    console.log("%c[CLICK +]", "color:green", item);
                    handleQuantityChange(
                      item.chitiet_giohang_id,
                      item.quantity + 1
                    );
                  }}
                >
                  +
                </button>
              </div>
              <div className="col-md-2">
                <span className="fw-bold">
                  {formatCurrency(item.gia_don_vi * item.quantity)} đ
                </span>
              </div>
              <div className="col-md-1">
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    console.log("%c[CLICK REMOVE]", "color:red", item);
                    handleRemoveFromCart(item.chitiet_giohang_id);
                  }}
                >
                  ✖
                </button>
              </div>
            </div>
          ))}

          <div className="cart-summary p-4 mt-4">
            <div className="d-flex justify-content-between">
              <span>Tạm tính:</span>
              <span>{formatCurrency(totalPrice)} đ</span>
            </div>
            <div className="d-flex justify-content-between mt-2">
              <span>Giao hàng:</span>
              <span className="fw-bold">{formatCurrency(shippingFee)} đ</span>
            </div>
            <div className="d-flex justify-content-between text-danger fw-bold fs-5">
              <span>Tổng:</span>
              <span>{formatCurrency(finalTotal)} đ</span>
            </div>
          </div>

          <button className="btn-checkout w-100 mt-3" onClick={handleCheckout}>
            Tiến hành thanh toán
          </button>
        </>
      )}
    </div>
  );
};

export default Cart;
