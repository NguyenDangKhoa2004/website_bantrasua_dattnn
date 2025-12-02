import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { updateProduct, fetchProductById, fetchCates, API_IMG } from "../api";

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [image, setImage] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const productData = await fetchProductById(id);
        const categoriesData = await fetchCates();

        // Lưu cả nhom_tuy_chon vào product state
        setProduct({
          ...productData,
          nhom_tuy_chon: productData.nhom_tuy_chon || [],
        });

        setCategories(Array.isArray(categoriesData.data) ? categoriesData.data : []);
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu sản phẩm hoặc loại:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <div>Loading...</div>;
  if (!product) return <div>Không tìm thấy sản phẩm</div>;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct({ ...product, [name]: value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);
  };

  const handleOptionChange = (groupId, optionId, isChecked, loai_chon) => {
    setProduct((prev) => {
      const updatedGroups = prev.nhom_tuy_chon.map((group) => {
        if (group.nhom_id === groupId) {
          if (loai_chon === "single") {
            // radio: chỉ giữ 1 giá trị
            group.selected = optionId;
          } else {
            // checkbox: giữ nhiều giá trị
            group.selected = group.selected || [];
            if (isChecked) {
              if (!group.selected.includes(optionId)) group.selected.push(optionId);
            } else {
              group.selected = group.selected.filter((id) => id !== optionId);
            }
          }
        }
        return group;
      });
      return { ...prev, nhom_tuy_chon: updatedGroups };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("ten_douong", product.ten_douong);
    formData.append("mota", product.mota);
    formData.append("gia_goc", product.gia_goc);
    formData.append("danhmuc_id", product.danhmuc_id);
    if (image) formData.append("hinh_anh", image);

    // Gửi options dưới dạng JSON string
    const optionsPayload = {};
    product.nhom_tuy_chon.forEach((group) => {
      if (group.loai_chon === "single") {
        optionsPayload[group.nhom_id] = [group.selected];
      } else {
        optionsPayload[group.nhom_id] = group.selected || [];
      }
    });
    formData.append("options", JSON.stringify(optionsPayload));

    try {
      const updatedProduct = await updateProduct(id, formData);
      if (updatedProduct) {
        alert("Cập nhật sản phẩm thành công!");
        navigate("/product-list");
      } else {
        alert("Cập nhật không thành công!");
      }
    } catch (error) {
      console.error("❌ Lỗi khi cập nhật sản phẩm:", error);
    }
  };

  return (
    <div className="form-container">
      <h2>Sửa sản phẩm</h2>
      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <div className="form-group">
          <label htmlFor="ten_douong">Tên sản phẩm:</label>
          <input
            type="text"
            id="ten_douong"
            name="ten_douong"
            value={product.ten_douong}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="image">Hình ảnh:</label>
          {product.hinh_anh && (
            <img src={`${API_IMG}/${product.hinh_anh}`} alt="Hình ảnh sản phẩm" width="100" />
          )}
          <input type="file" id="image" name="image" onChange={handleImageChange} />
        </div>

        <div className="form-group">
          <label htmlFor="gia_goc">Giá:</label>
          <input
            type="text"
            id="gia_goc"
            name="gia_goc"
            value={product.gia_goc}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="mota">Mô tả:</label>
          <textarea id="mota" name="mota" rows="5" value={product.mota} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label htmlFor="danhmuc_id">Danh mục:</label>
          <select id="danhmuc_id" name="danhmuc_id" value={product.danhmuc_id} onChange={handleChange}>
            <option value="">-- Chọn danh mục --</option>
            {Array.isArray(categories) &&
              categories.map((category) => (
                <option key={category.danhmuc_id} value={category.danhmuc_id}>
                  {category.ten_danhmuc}
                </option>
              ))}
          </select>
        </div>

        {/* Nhóm tùy chọn */}
        {/* Nhóm tùy chọn - chỉ hiện tên nhóm, checkbox đánh dấu nhóm đã có */}
<div className="option-groups" style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
  {product.nhom_tuy_chon.map((group) => {
    const checked = group.selected && (Array.isArray(group.selected) ? group.selected.length > 0 : true);
    return (
      <label key={group.nhom_id} style={{ display: "flex", alignItems: "center", gap: "5px" }}>
        <input
          type="checkbox"
          name={`group_${group.nhom_id}`}
          value={group.nhom_id}
          checked={checked}
          onChange={(e) => {
            setProduct((prev) => {
              const updatedGroups = prev.nhom_tuy_chon.map((g) => {
                if (g.nhom_id === group.nhom_id) {
                  if (e.target.checked) {
                    g.selected = [group.nhom_id]; // đánh dấu là chọn
                  } else {
                    g.selected = [];
                  }
                }
                return g;
              });
              return { ...prev, nhom_tuy_chon: updatedGroups };
            });
          }}
        />
        {group.ten_nhom}
      </label>
    );
  })}
</div>


        <div className="actions-form">
          <button type="submit" className="btn-edit">
            Cập nhật
          </button>
          <button type="button" className="back-button" onClick={() => navigate("/product-list")}>
            Quay lại
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProduct;
