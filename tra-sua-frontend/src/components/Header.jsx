import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [user, setUser] = useState(localStorage.getItem("username"));
  const [userToken, setUserToken] = useState(localStorage.getItem("token"));
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const syncAuth = () => {
      setUser(localStorage.getItem("username"));
      setUserToken(localStorage.getItem("token"));
    };

    syncAuth();
    window.addEventListener("storage", syncAuth);
    window.addEventListener("login", syncAuth);
    return () => window.removeEventListener("storage", syncAuth);
  }, []);

  const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user_id");
  localStorage.removeItem("username");

  setUser(null);       // <--- cập nhật state ngay
  setUserToken(null);  // <--- cập nhật token state

  navigate("/");
};


  return (
    <nav className="navbar navbar-expand-md">
      <div className="container-fluid">
        <img src="/logots.png" alt="Logo" className="logo" />

        <div className={`navbar-collapse ${isMenuOpen ? "show" : ""}`}>
          <ul className="navbar-nav mx-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/">
                Home
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/products">
                Menu
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/about">
                About
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/contact">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        <div
          className="search-bar"
          style={{ display: "flex", alignItems: "center" }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (query.trim() !== "") {
                navigate(`/search?query=${encodeURIComponent(query)}`);
              }
            }}
            style={{ display: "flex", alignItems: "center", gap: "5px" }} // khoảng cách giữa input và button
          >
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                padding: "5px 10px",
                borderRadius: "4px",
                border: "1px solid #ccc",
              }}
            />
            <button
              type="submit"
              style={{
                border: "none",
                background: "transparent",
                cursor: "pointer",
              }}
            >
              <img
                src="/search.png"
                alt="Search"
                style={{ width: "20px", height: "20px" }}
              />
            </button>
          </form>
        </div>

        <div className="d-flex gap-3 icon-group position-relative">
          <Link to="/cart" className="text-white fs-5">
            <img src="/shopping-cart.png" alt="Giỏ hàng" className="icon" />
          </Link>

          {userToken ? (
            <div className="dropdown">
              <button
                className="btn btn-secondary dropdown-toggle"
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                {user || "Tài khoản"}
              </button>
              <ul className={`dropdown-menu ${isDropdownOpen ? "show" : ""}`}>
                <li>
                  <Link className="dropdown-item-user" to="/profile">
                    Tài khoản của tôi
                  </Link>
                </li>
                <li>
                  <button className="dropdown-item-user" onClick={handleLogout}>
                    Đăng xuất
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <Link to="/register" className="text-white fs-5">
              <img
                src="/user.png"
                alt="Đăng nhập"
                className="icon"
              />
            </Link>
          )}

          <button
            className={`menu-toggle-btn ${isMenuOpen ? "active" : ""}`}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            type="button"
          >
            <img src="/icon/list.svg" alt="Menu" className="icon" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Header;
