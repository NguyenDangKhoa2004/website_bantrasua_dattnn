import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { API_IMG, searchProducts, fetchCategories } from "../api";

const SearchResults = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();

  const [keyword, setKeyword] = useState(searchParams.get("query") || "");
  const [danhmuc_id, setDanhmucId] = useState(searchParams.get("danhmuc_id") || "");
  const [min_price, setMinPrice] = useState(searchParams.get("min_price") || "");
  const [max_price, setMaxPrice] = useState(searchParams.get("max_price") || "");

  // Fetch danh mục
  useEffect(() => {
  const getCategories = async () => {
    try {
      const res = await fetchCategories();
      console.log("Categories từ API:", res);
      setCategories(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Lỗi fetch danh mục:", err);
      setCategories([]);
    }
  };
  getCategories();
}, []);


  // Fetch sản phẩm theo search params
  const fetchSearchResults = async () => {
    try {
      const res = await searchProducts({
        keyword: keyword || null,
        danhmuc_id: danhmuc_id || null,
        min_price: min_price || null,
        max_price: max_price || null,
      });
      setProducts(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error("Lỗi fetch sản phẩm:", err);
      setProducts([]);
    }
  };

  useEffect(() => {
    fetchSearchResults();
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword) params.set("query", keyword);
    if (danhmuc_id) params.set("danhmuc_id", danhmuc_id);
    if (min_price) params.set("min_price", min_price);
    if (max_price) params.set("max_price", max_price);
    setSearchParams(params);
  };

  return (
    <div className="products container">
      <h2>Kết quả tìm kiếm</h2>

      <form onSubmit={handleSubmit} className="mb-4 d-flex flex-wrap gap-2">
        <input
          type="text"
          placeholder="Từ khóa"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />

        <input
          type="number"
          placeholder="Giá min"
          value={min_price}
          onChange={(e) => setMinPrice(e.target.value)}
        />

        <input
          type="number"
          placeholder="Giá max"
          value={max_price}
          onChange={(e) => setMaxPrice(e.target.value)}
        />

        {/* Combobox danh mục */}
        <select value={danhmuc_id} onChange={(e) => setDanhmucId(e.target.value)}>
          <option value="">Tất cả danh mục</option>
          {Array.isArray(categories) &&
            categories.map((c) => (
              <option key={c.danhmuc_id} value={c.danhmuc_id}>
                {c.ten_danhmuc}
              </option>
            ))}
        </select>

        <button type="submit" className="btn btn-primary">
          Tìm kiếm
        </button>
      </form>

      <div className="row">
        {products.length > 0 ? (
          products.map((product) => (
            <div key={product.douong_id} className="col-lg-3 col-md-6 mb-4">
              <div
                className="box"
                onClick={() => navigate(`/products/${product.douong_id}`)}
                style={{ cursor: "pointer" }}
              >
                <img
                  src={`${API_IMG}/uploads/${product.hinh_anh}`}
                  className="img-fluid"
                  alt={product.ten_douong}
                  onError={(e) => (e.target.src = "/uploads/no-image.png")}
                />
                <h3>{product.ten_douong}</h3>
                <p className="price">
                  {parseInt(product.gia_goc).toLocaleString("vi-VN")} đ
                </p>
                <p className="category text-muted">
                  {Array.isArray(categories)
                    ? categories.find((c) => c.danhmuc_id === product.danhmuc_id)?.ten_danhmuc || "Chưa phân loại"
                    : "Chưa phân loại"}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-muted">Không có sản phẩm phù hợp.</p>
        )}
      </div>
    </div>
  );
};

export default SearchResults;
