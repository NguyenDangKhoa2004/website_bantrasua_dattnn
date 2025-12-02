import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { fetchProductById, fetchCates, API_IMG } from "../api";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const productData = await fetchProductById(id);
        const categoriesData = await fetchCates();

        setProduct({
          ...productData,
          nhom_tuy_chon: productData.nhom_tuy_chon || [],
        });

        setCategories(Array.isArray(categoriesData.data) ? categoriesData.data : []);
      } catch (error) {
        console.error("Lỗi khi tải sản phẩm hoặc danh mục:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  if (loading) {
    return <p style={{ textAlign: "center", padding: "20px" }}>Đang tải sản phẩm...</p>;
  }

  if (!product) {
    return (
      <p style={{ textAlign: "center", padding: "20px" }}>
        Sản phẩm không tồn tại hoặc không hợp lệ.
      </p>
    );
  }

  const categoryName =
    categories.find((cat) => cat.danhmuc_id === product.danhmuc_id)?.ten_danhmuc ||
    "Không xác định";

  return (
    <div className="product-detail">
      <h1>CHI TIẾT SẢN PHẨM</h1>

      <div className="product-info">
        {product.hinh_anh && (
          <img src={`${API_IMG}/${product.hinh_anh}`} alt="Hình ảnh sản phẩm" />
        )}

        <div className="product-details">
          <h2>{product.ten_douong}</h2>
          <p><strong>Giá:</strong> {product.gia_goc} VND</p>
          <p><strong>Mô tả:</strong> {product.mota}</p>
          <p><strong>Danh mục:</strong> {categoryName}</p>

          {/* Hiển thị nhóm tùy chọn */}
          {product.nhom_tuy_chon.length > 0 && (
            <div className="product-options">
              <h3>Tùy chọn:</h3>
              {product.nhom_tuy_chon.map((group) => (
                <div key={group.nhom_id} className="option-group">
                  <p><strong>{group.ten_nhom}:</strong></p>
                  <ul>
                    {group.tuy_chon.map((opt) => (
                      <li key={opt.tuychon_id}>
                        {opt.ten_tuychon} {opt.gia_them > 0 ? `( +${opt.gia_them} VND )` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="actions">
        <button onClick={() => navigate("/product-list")} className="back-button">
          Quay lại
        </button>
      </div>
    </div>
  );
};

export default ProductDetail;
