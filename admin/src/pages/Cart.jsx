import { useState, useEffect } from "react";
import { getAdminCartList, API_IMG } from "../api";
import { useNavigate } from "react-router-dom";

const AdminCartList = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCartData = async () => {
      try {
        const data = await getAdminCartList();
        console.log("Dữ liệu admin:", data);
        setCartItems(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCartData();
  }, []);

  if (loading) return <p>Đang tải danh sách giỏ hàng...</p>;

  return (
    <div>
      {cartItems.length > 0 ? (
        <div className="cart-list-wrapper">
          {cartItems.map((item) => (
            <div className="cart-box" key={item.giohang_id}>
              <div className="cart-header">
                <h3>{item.username || `Khách vãng lai (ID: ${item.giohang_id})`}</h3>
                <p>{item.item_count} sản phẩm</p>
              </div>
              <div className="cart-body">
                {item.products.length > 0 && (
                  <div className="product-item">
                    <div className="product-img-container">
                      <img
  src={`${API_IMG}/${item.thumbnail}`}
  alt={item.products[0].ten_douong}
  className="product-image"
/>
                    </div>
                    <div className="product-info-container">
                      <h4>{item.products[0].ten_douong}</h4>
                      <p>Số lượng: {item.products[0].so_luong}</p>
                      <p>Giá: {(item.products[0].gia_luu_tru || 0).toLocaleString()} VND</p>
                    </div>
                  </div>
                )}
                
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p>Không có giỏ hàng nào.</p>
      )}
    </div>
  );
};

export default AdminCartList;