import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getUsers } from "../api";

const Customers = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);

  useEffect(() => {
  const fetchUsers = async () => {
    try {
      const fetchedUsers = await getUsers();

      console.log("📥 Data nhận từ getUsers:", fetchedUsers);

      if (Array.isArray(fetchedUsers)) {
        console.log("📌 setUsers với mảng:", fetchedUsers);
        setUsers(fetchedUsers);
      } else if (fetchedUsers.success && Array.isArray(fetchedUsers.data)) {
        console.log("📌 setUsers với fetchedUsers.data:", fetchedUsers.data);
        setUsers(fetchedUsers.data);
      } else {
        console.error("⚠ Invalid response:", fetchedUsers);
      }
    } catch (error) {
      console.error("❌ Lỗi khi fetch users:", error);
    }
  };

  fetchUsers();
}, []);

  

  return (
    <div className="customers-container">
      <table className="customers-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Email</th>
            <th>Username</th>
            <th>Phone</th>
            <th>Address</th>
          </tr>
        </thead>
        <tbody>
          {Array.isArray(users) && users.length > 0 ? (
            users.map((user) => (
              <tr key={user.khachhang_id}>
                <td>{user.khachhang_id}</td>
                <td>{user.email}</td>
                <td>{user.tenkh}</td>
                <td>{user.dienthoai}</td>
                <td>{user.diachi}</td>
                
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7">Không có khách hàng nào</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Customers;
