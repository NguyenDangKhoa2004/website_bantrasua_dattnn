import { useEffect, useState } from "react";
import { API_IMG, fetchCategories, fetchProducts } from "../api";
import { useNavigate } from "react-router-dom";

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const navigate = useNavigate();

  // Fetch products
  useEffect(() => {
    const getProducts = async () => {
      const data = await fetchProducts();
      const formatted = data.map((p) => ({
        _id: p.douong_id,
        name: p.ten_douong,
        price: Number(p.gia_goc),
        image: p.hinh_anh ? [p.hinh_anh] : [], // mảng images
        category: p.danhmuc_id,
      }));
      setProducts(formatted);
    };
    getProducts();
  }, []);

  // Fetch categories
  useEffect(() => {
    const getCategories = async () => {
      const data = await fetchCategories();
      const formatted = data.map((c) => ({
        _id: c.danhmuc_id,
        name: c.ten_danhmuc,
      }));
      setCategories(formatted);
    };
    getCategories();
  }, []);

  const filteredProducts = selectedCategory
    ? products.filter((product) => product.category === selectedCategory)
    : products;

  return (
    <div className="products container d-flex">
      {/* Danh mục bên trái */}
      <div className="category-box me-4">
        <ul className="category-list">
          <li
            className={`category-item ${selectedCategory === null ? "active" : ""}`}
            onClick={() => setSelectedCategory(null)}
          >
            Tất cả
            <span className="underline"></span>
          </li>

          {categories.map((category) => (
            <li
              key={category._id}
              className={`category-item ${selectedCategory === category._id ? "active" : ""}`}
              onClick={() => setSelectedCategory(category._id)}
            >
              {category.name}
              <span className="underline"></span>
            </li>
          ))}
        </ul>
      </div>

      {/* Sản phẩm bên phải */}
      <div className="row justify-content-center flex-grow-1">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => {
            const imageUrl =
              product.image && product.image.length > 0
                ? `${API_IMG}/uploads/${product.image[0].trim()}`
                : "/path/to/placeholder-image.png";

            return (
              <div key={product._id} className="col-lg-3 col-md-6 col-sm-6 mb-4">
                <div className="box">
                  <img
                    src={imageUrl}
                    className="img-fluid"
                    alt={product.name}
                    onClick={() => navigate(`/products/${product._id}`)}
                    style={{ cursor: "pointer" }}
                  />
                  <h3 onClick={() => navigate(`/products/${product._id}`)} style={{ cursor: "pointer" }}>
                    {product.name}
                  </h3>
                  <p className="price">
                    {product.price != null ? product.price.toLocaleString("vi-VN") : "0"} đ
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-center text-muted">Không có sản phẩm nào.</p>
        )}
      </div>
    </div>
  );
};

export default ProductList;
