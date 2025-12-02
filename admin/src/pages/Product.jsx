import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { fetchProducts, API_IMG } from "../api";

const Product = () => {
    const [products, setProducts] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [filteredProducts, setFilteredProducts] = useState([]);

    useEffect(() => {
        const loadProducts = async () => {
            const data = await fetchProducts();
            setProducts(data);
            setFilteredProducts(data);
        };
        loadProducts();
    }, []);

    const handleSearch = (e) => {
        e.preventDefault(); // Ngăn load lại trang
        const filtered = products.filter(product =>
            product.ten_douong.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setFilteredProducts(filtered);
    };

    return (
        <div className="product-page">
            <form className="search-form" onSubmit={handleSearch}>
                <input
                    type="text"
                    placeholder="Tìm kiếm sản phẩm..."
                    className="search-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="search-button">Tìm kiếm</button>
            </form>

            <div className="product-container">
                {filteredProducts.length > 0 ? (
                    filteredProducts.map((product) => (
                        <div className="product-card" key={product.douong_id}>
                            <img src={`${API_IMG}/${product.hinh_anh}`} alt={product.ten_douong} />
                            <h2>{product.ten_douong}</h2>
                            <div className="product-price">{product.gia_goc} VND</div>
                            <Link to={`/product-edit/${product.douong_id}`} className="detail-button">Edit</Link>
                            <Link to={`/product-detail/${product.douong_id}`} className="detail-button">View</Link>
                        </div>
                    ))
                ) : (
                    <p>Không tìm thấy sản phẩm nào.</p>
                )}
            </div>
        </div>
    );
};

export default Product;
