import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchProductsById, addToCart, API_IMG } from "../api";

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");

  // Lấy sản phẩm từ backend
  useEffect(() => {
    const getProduct = async () => {
      try {
        const data = await fetchProductsById(id);
        if (data) {
          // Quan trọng: phải map lại nhom_tuy_chon để thêm trường "selected"
          const nhomTuyChonWithSelection = (data.nhom_tuy_chon || []).map(
            (group) => ({
              ...group,
              selected: group.loai_chon === "single" ? null : [], // khởi tạo selected
            })
          );

          setProduct({
            product_id: data.douong_id,
            product_name: data.ten_douong,
            price: Number(data.gia_goc),
            size: data.kich_co || "Mặc định",
            category_name: data.ten_danhmuc || "Chưa phân loại",
            description: data.mota || "Không có mô tả",
            image: data.hinh_anh || "no-image.png",
            nhom_tuy_chon: nhomTuyChonWithSelection, // ← ĐÃ SỬA
          });
        }
      } catch (error) {
        console.error("Lỗi khi lấy sản phẩm:", error);
      }
    };
    getProduct();
  }, [id]);

  const increaseQuantity = () => setQuantity((prev) => prev + 1);
  const decreaseQuantity = () =>
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  if (!product) return <p>Đang tải sản phẩm...</p>;

  const { product_name, price, size, category_name, description } = product;

  // Xử lý thêm vào giỏ hàng
  const handleAddToCart = async () => {
  // === LẤY DANH SÁCH TÙY CHỌN ĐÃ CHỌN ===
  const tuy_chon_ids = product.nhom_tuy_chon
    .flatMap(group => {
      if (group.loai_chon === "single") {
        // Nhóm chọn 1: chỉ lấy nếu đã chọn
        return group.selected ? [group.selected] : [];
      } else {
        // Nhóm chọn nhiều
        return group.selected || [];
      }
    });

  console.log("Các tùy chọn đã chọn (ID):", tuy_chon_ids); // ← CHECK LOG NÀY

  // Lấy user_id / session_id
  let user_id = localStorage.getItem("user_id");
  let session_id = null;
  if (!user_id) {
    session_id = sessionStorage.getItem("session_id");
    if (!session_id) {
      session_id = "sess_" + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem("session_id", session_id);
    }
  }

  const itemData = {
    douong_id: product.product_id,
    so_luong: quantity,
    tuy_chon_ids, // ← ĐÚNG RỒI, DÙNG BIẾN Ở TRÊN
    user_id: user_id ? Number(user_id) : null,
    ...(user_id ? {} : { session_id }),
  };

  console.log("Dữ liệu gửi lên API:", JSON.stringify(itemData, null, 2));

  try {
    const result = await addToCart(itemData);
    console.log("Kết quả API:", result);

    if (result.success) {
      alert("Đã thêm sản phẩm vào giỏ hàng!");
    } else {
      alert(result.message || "Thêm giỏ hàng thất bại!");
    }
  } catch (err) {
    console.error("Lỗi khi gọi API addToCart:", err);
  }
};

  return (
    <div className="container mt-5">
      <div className="row g-4 product-detail-container">
        {/* Ảnh sản phẩm */}
        <div className="col-md-5">
          <img
            src={`${API_IMG}/uploads/${product.image}`}
            alt={product_name}
            className="product-img"
            onError={(e) => (e.target.src = "/upload/no-image.png")}
          />
        </div>

        {/* Thông tin sản phẩm */}
        <div className="col-md-7">
          <h2 className="product-name">{product_name}</h2>
          <p className="product-price">{price.toLocaleString()} đ</p>

          <p className="product-category">
            Danh mục: <span>{category_name}</span>
          </p>
          {/* Nhóm tùy chọn - chỉ hiển thị tên nhóm, checkbox */}
          <div
            className="option-groups mt-3"
            style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}
          >
            {/* Nhóm tùy chọn đầy đủ */}
            {product.nhom_tuy_chon.length > 0 && (
              <div className="option-groups mt-3">
                {product.nhom_tuy_chon.map((group) => (
                  <div key={group.nhom_id} className="form-group">
                    <label>{group.ten_nhom}:</label>
                    <div
                      style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}
                    >
                      {group.tuy_chon.map((opt) => {
                        const checked =
                          group.loai_chon === "single"
                            ? group.selected === opt.tuychon_id
                            : group.selected?.includes(opt.tuychon_id);

                        return (
                          <label
                            key={opt.tuychon_id}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "5px",
                            }}
                          >
                            <input
                              type={
                                group.loai_chon === "single"
                                  ? "radio"
                                  : "checkbox"
                              }
                              name={`group_${group.nhom_id}`}
                              value={opt.tuychon_id}
                              checked={checked || false}
                              onChange={(e) => {
                                const isChecked = e.target.checked;
                                const tuychonId = Number(e.target.value);

                                setProduct((prev) => ({
                                  ...prev,
                                  nhom_tuy_chon: prev.nhom_tuy_chon.map((g) => {
                                    if (g.nhom_id === group.nhom_id) {
                                      if (g.loai_chon === "single") {
                                        return {
                                          ...g,
                                          selected: isChecked
                                            ? tuychonId
                                            : null,
                                        };
                                      } else {
                                        // multiple
                                        const newSelected = isChecked
                                          ? [...(g.selected || []), tuychonId]
                                          : (g.selected || []).filter(
                                              (id) => id !== tuychonId
                                            );
                                        return { ...g, selected: newSelected };
                                      }
                                    }
                                    return g;
                                  }),
                                }));
                              }}
                            />
                            {opt.ten_tuychon}{" "}
                            {opt.gia_them > 0 ? `(+${opt.gia_them}đ)` : ""}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Số lượng */}
          <div className="quantity-container">
            <button className="btn-quantity" onClick={decreaseQuantity}>
              −
            </button>
            <span className="quantity">{quantity}</span>
            <button className="btn-quantity" onClick={increaseQuantity}>
              +
            </button>
          </div>

          {/* Nút thêm vào giỏ hàng */}
          <button
            className="btn btn-brown w-100 mt-3"
            onClick={handleAddToCart}
          >
            Thêm vào giỏ hàng
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="product-tabs mt-4">
        <button
          className={`tab-button ${
            activeTab === "description" ? "active" : ""
          }`}
          onClick={() => setActiveTab("description")}
        >
          Mô tả
        </button>
      </div>

      {/* Nội dung Tabs */}
      {activeTab === "description" && (
        <div className="tab-content active">
          <h3>Mô tả sản phẩm</h3>
          <p className="product-description">{description}</p>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
