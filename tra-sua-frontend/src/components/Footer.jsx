import  { useState, useEffect } from "react";
import { FaFacebookF, FaInstagram, FaYoutube, FaArrowUp } from "react-icons/fa6";

const Footer = () => {
  const [showScroll, setShowScroll] = useState(false);

  useEffect(() => {
    const checkScrollTop = () => {
      if (window.scrollY > 300) {
        setShowScroll(true);
      } else {
        setShowScroll(false);
      }
    };

    window.addEventListener("scroll", checkScrollTop);
    return () => window.removeEventListener("scroll", checkScrollTop);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="row">

          <div className="col-md-3">
            <img src="/logots.png" alt="Logo" className="footer-logo" />
            <p className="footer-desc">
              Trà sữa thơm ngon, chuẩn vị, nguyên liệu sạch và nguồn gốc rõ ràng.
            </p>
          </div>

          <div className="col-md-2">
            <h5 className="footer-title">Liên kết</h5>
            <ul className="list-unstyled">
              <li><a href="/" className="footer-link">Home</a></li>
              <li><a href="/menu" className="footer-link">Menu</a></li>
              <li><a href="/contact" className="footer-link">Contact</a></li>
            </ul>
          </div>

          <div className="col-md-4">
            <h5 className="footer-title">Liên hệ</h5>
            <p>456 Đường Trà Sữa, Quận 5, TP.HCM</p>
            <p>support@trasuango.com</p>
            <p>0901 234 567</p>
          </div>

          <div className="col-md-3">
            <h5 className="footer-title">Theo dõi chúng tôi</h5>
            <div className="footer-social">
              <a href="#" className="social-icon"><FaFacebookF /></a>
              <a href="#" className="social-icon"><FaInstagram /></a>
              <a href="#" className="social-icon"><FaYoutube /></a>
            </div>
            <img src="/ts-truyen-thong.jpg" alt="Hình trà sữa" className="footer-cake" />
          </div>
        </div>

        <div className="text-center footer-copy">
          <p>&copy; {new Date().getFullYear()} Trà Sữa Ngon. All rights reserved.</p>
        </div>

        {showScroll && (
          <button className="scroll-to-top" onClick={scrollToTop}>
            <FaArrowUp />
          </button>
        )}
      </div>
    </footer>
  );
};

export default Footer;
