import React from "react";
import { Link } from "react-router-dom";
import { FaUser } from "react-icons/fa";
import { BiMenu } from "react-icons/bi";

export default function AdminHeader() {
  const username = "Admin";

  return (
    <header>
      <div className="logo">
        <Link to="/">
          <img src="logots.png" alt="Logo" />
        </Link>
      </div>

      <h4>
        <Link to="/">Dashboard</Link>
      </h4>

      <div className="admin-info">
        <div className="dropdown">
          <FaUser />
          <span className="username">{username}</span>
          <div className="dropdown-menu">
            <button
              className="logout-btn"
              onClick={() => {
                localStorage.removeItem("isAuthenticated");
                window.location.href = "/login";
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="toggle-btn" onClick={() => {
        document.querySelector(".sidebar").classList.toggle("closed");
      }}>
        <BiMenu />
      </div>
    </header>
  );
}
