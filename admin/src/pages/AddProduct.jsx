import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createProduct, fetchCates, fetchOptionGroups } from "../api";

const AddProduct = () => {
  const navigate = useNavigate();

  const [product, setProduct] = useState({
    product_name: "",
    price: "",
    image: null,
    description: "",
    cate_id: "",
  });

  const [categories, setCategories] = useState([]);
  const [optionGroups, setOptionGroups] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [errorMessage, setErrorMessage] = useState("");

  // Load danh mục
  useEffect(() => {
    const loadCates = async () => {
      try {
        const res = await fetchCates();
        setCategories(res.data);
      } catch (error) {
        console.error("Lỗi khi tải danh mục:", error);
      }
    };
    loadCates();
  }, []);

  // Load nhóm tùy chọn
  useEffect(() => {
    const loadOptionGroups = async () => {
      try {
        const data = await fetchOptionGroups(); // API trả về [{nhom_id, ten_nhom, loai_chon, tuy_chon:[...]}]
        setOptionGroups(data);
      } catch (error) {
        console.error("Lỗi tải nhóm tùy chọn:", error);
      }
    };
    loadOptionGroups();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct({ ...product, [name]: value });
  };

  const handleFileChange = (e) => {
    setProduct({ ...product, image: e.target.files[0] });
  };

  // Radio (single)
  const handleOptionChange = (e) => {
    const groupId = e.target.name.replace("group_", "");
    setSelectedOptions({
      ...selectedOptions,
      [groupId]: [e.target.value],
    });
  };

  // Checkbox (multiple)
  const handleOptionChangeMultiple = (e) => {
    const groupId = e.target.name.replace("group_", "");
    const current = selectedOptions[groupId] || [];
    if (e.target.checked) {
      setSelectedOptions({
        ...selectedOptions,
        [groupId]: [...current, e.target.value],
      });
    } else {
      setSelectedOptions({
        ...selectedOptions,
        [groupId]: current.filter((id) => id !== e.target.value),
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!product.image) {
      setErrorMessage("Vui lòng chọn hình ảnh sản phẩm.");
      return;
    }

    const formData = new FormData();
    formData.append("ten_douong", product.product_name);
    formData.append("gia_goc", product.price);
    formData.append("hinh_anh", product.image);
    formData.append("mota", product.description);
    formData.append("danhmuc_id", product.cate_id);

    // Thêm tùy chọn
    formData.append("options", JSON.stringify(selectedOptions));

    const newProduct = await createProduct(formData);

    if (newProduct && !newProduct.error) {
      alert("Sản phẩm đã được thêm thành công!");
      setProduct({
        product_name: "",
        price: "",
        image: null,
        description: "",
        cate_id: "",
      });
      setSelectedOptions({});
      navigate("/product-list");
    } else {
      setErrorMessage(
        newProduct?.message || "Lỗi khi tạo sản phẩm. Vui lòng thử lại."
      );
    }
  };

  return (
    <div className="form-container">
      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <h2>Thêm sản phẩm</h2>

        <div className="form-group">
          <label>Tên sản phẩm *</label>
          <input
            type="text"
            name="product_name"
            required
            value={product.product_name}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Giá *</label>
          <input
            type="text"
            name="price"
            required
            value={product.price}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Hình ảnh *</label>
          <input
            type="file"
            name="image"
            accept="image/*"
            required
            onChange={handleFileChange}
          />
        </div>

        <div className="form-group">
          <label>Mô tả *</label>
          <textarea
            name="description"
            rows="6"
            required
            value={product.description}
            onChange={handleChange}
          ></textarea>
        </div>

        <div className="form-group">
          <label>Danh mục *</label>
          {categories.length === 0 ? (
            <p>Đang tải danh mục...</p>
          ) : (
            <select
              name="cate_id"
              required
              value={product.cate_id}
              onChange={handleChange}
            >
              <option value="">Chọn danh mục</option>
              {categories.map((category) => (
                <option key={category.danhmuc_id} value={category.danhmuc_id}>
                  {category.ten_danhmuc}
                </option>
              ))}
            </select>
          )}
        </div>

        
      {/* Nhóm tùy chọn - chỉ hiển thị tên nhóm, hiển thị ngang */}
<div className="option-groups" style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
  {optionGroups
    .filter(group => group.tuy_chon && group.tuy_chon.length > 0)
    .map((group) => (
      <label key={group.nhom_id} style={{ display: "flex", alignItems: "center", gap: "5px" }}>
        <input
          type="checkbox"
          name={`group_${group.nhom_id}`}
          value={group.nhom_id}
          checked={selectedOptions[group.nhom_id] ? true : false}
          onChange={(e) => {
            const groupId = group.nhom_id;
            if (e.target.checked) {
              setSelectedOptions({ ...selectedOptions, [groupId]: [groupId] });
            } else {
              const newSelected = { ...selectedOptions };
              delete newSelected[groupId];
              setSelectedOptions(newSelected);
            }
          }}
        />
        {group.ten_nhom}
      </label>
  ))}
</div>


        {errorMessage && (
          <div className="form-group">
            <span className="error-message">{errorMessage}</span>
          </div>
        )}

        <div className="form-actions">
          <button type="submit" className="btn-addsp">
            Thêm sản phẩm
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;
