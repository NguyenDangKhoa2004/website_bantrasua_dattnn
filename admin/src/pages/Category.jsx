import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// Giả định các hàm này được định nghĩa trong file api.js
import { fetchCategories, deleteCategory } from "../api"; 

const Category = () => {
  const navigate = useNavigate();
  // State để lưu trữ danh sách danh mục
  const [categories, setCategories] = useState([]);

  // Hàm tải danh sách danh mục từ API
  const loadCategories = async () => {
    // Chạy API để lấy dữ liệu
    const result = await fetchCategories(); 
    
    // Ghi log để kiểm tra dữ liệu nhận về
    console.log("Categories from API:", result); 
    
    // Kiểm tra và cập nhật state
    if (result.success && Array.isArray(result.data)) {
      setCategories(result.data);
    } else {
      alert(result.message || "Lỗi khi tải danh mục!");
    }
  };

  // useEffect để tải danh sách danh mục khi component được mount
  useEffect(() => {
    loadCategories();
  }, []);

  // Hàm xử lý xóa danh mục
  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa danh mục này không?")) {
      const success = await deleteCategory(id);
      if (success) {
        // Cập nhật state để loại bỏ danh mục đã xóa mà không cần load lại trang
        setCategories(categories.filter((category) => category.danhmuc_id !== id));
      } else {
        alert("Xóa danh mục thất bại!");
      }
    }
  };

  return (
    <div className="category-container">
      {/* Nút thêm danh mục mới */}
      <button
        onClick={() => navigate("/add-category")}
        className="category-btn-primary"
      >
        Thêm danh mục mới
      </button>

      {/* Bảng hiển thị danh mục */}
     <table className="category-table" style={{ width: '100%', tableLayout: 'fixed' }}>
  <thead>
    <tr className="table-header">
      <th style={{ width: '10%' }}>ID</th>
      <th style={{ width: '60%' }}>Tên danh mục</th>
      <th style={{ width: '30%' }}>Hành động</th>
    </tr>
  </thead>
  <tbody>
    {categories.length > 0 ? (
      categories.map((category) => (
        <tr key={category.danhmuc_id}>
          <td>{category.danhmuc_id}</td>
          <td>{category.ten_danhmuc}</td>
          <td>
            <button
              onClick={() => navigate(`/category-edit/${category.danhmuc_id}`)}
              className="category-btn-warning"
              style={{ marginRight: '8px' }}
            >
              Sửa
            </button>
            <button
              onClick={() => handleDelete(category.danhmuc_id)}
              className="category-btn-danger"
            >
              Xóa
            </button>
          </td>
        </tr>
      ))
    ) : (
      <tr>
        <td colSpan="3" style={{ textAlign: 'center' }}>
          Không có danh mục nào!
        </td>
      </tr>
    )}
  </tbody>
</table>
    </div>
  );
};

export default Category;