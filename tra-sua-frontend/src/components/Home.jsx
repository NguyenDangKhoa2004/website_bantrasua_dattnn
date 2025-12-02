import { useEffect, useState } from "react";
import { Lock, Headset, Truck, Sprout } from "lucide-react";
import {  API_IMG,fetchRandomProducts } from "../api";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const features = [
    {
      icon: <Lock size={32} />,
      title: "Thanh toán an toàn",
      desc: "Bảo mật tuyệt đối",
    },
    {
      icon: <Sprout size={32} />,
      title: "Nguyên liệu sạch",
      desc: "Trà và sữa rõ nguồn gốc",
    },
    {
      icon: <Headset size={32} />,
      title: "Hỗ trợ 24/7",
      desc: "Tư vấn tận tâm mọi lúc",
    },
    {
      icon: <Truck size={32} />,
      title: "Giao hàng nhanh",
      desc: "Miễn phí đơn từ 99k",
    },
  ];

  const categories = [
    { name: "Trà sữa truyền thống", img: "/uploads/ts-truyen-thong.jpg" },
    { name: "Trà trái cây", img: "/uploads/tra-trai-cay.jpg" },
    { name: "Trà sữa topping", img: "/uploads/ts-topping.jpg" },
    { name: "Sữa chua / Macchiato", img: "/uploads/macchiato.jpg" },
  ];

  const [randomProducts, setRandomProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadProducts = async () => {
      const products = await fetchRandomProducts();
      setRandomProducts(products.slice(0, 4));
    };
    loadProducts();
  }, []);

  return (
    <>
      <div className="home">
        <div className="content">
          <h3>Đậm vị trà</h3>
          <h3>Ngọt ngào từng ngụm ☕✨</h3>
          <a
            href="#"
            className="content-btn"
            onClick={() => navigate(`/products/`)}
          >
            Đặt hàng ngay
          </a>
        </div>
        <div className="img">
          <img src="/trasua.jpg" alt="Trà sữa" />
        </div>
      </div>

      <section className="why-choose-us">
        <h2>Vì sao chọn chúng tôi?</h2>
        <p className="subheading">CHẤT LƯỢNG LÀ HÀNG ĐẦU</p>
        <div className="features">
          {features.map((feature, index) => (
            <div key={index} className="feature">
              <div className="features-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="categories">
        <h2>Khám phá menu</h2>
        <div className="container">
          <div className="row justify-content-center">
            {categories.map((item, index) => (
              <div
                key={index}
                className="col-lg-3 col-md-6 col-sm-6 col-12 mb-4"
              >
                <div className="box">
                  <img src={item.img} alt={item.name} className="img-fluid" />
                  <a href="#" className="btn">
                    {item.name}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="random-products">
  <h2>Gợi ý cho bạn</h2>
  <div className="container">
    <div className="row justify-content-center">
      {randomProducts.map((item) => (
        <div
          key={item.douong_id}
          className="col-lg-3 col-md-6 col-sm-6 col-11 mb-4"
        >
          <div
            className="box"
            onClick={() => navigate(`/products/${item.douong_id}`)}
          >
            <img
              src={item.hinh_anh ? `${API_IMG}/uploads/${item.hinh_anh.trim()}` : "/placeholder.jpg"}
              alt={item.ten_douong}
              className="img-fluid"
            />
            <h3>{item.ten_douong}</h3>
            <p className="price">{item.gia_goc} đ</p>
          </div>
        </div>
      ))}
    </div>
  </div>
  <button
    className="btn btn-primary mt-3"
    onClick={() => navigate("/products")}
  >
    Xem thêm
  </button>
</div>

    </>
  );
};

export default Home;
