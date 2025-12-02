import axios from "axios";
//https://backend-lwgs.onrender.com/api
//http://localhost:5000/api   http://localhost:5000/api/order
const API = "http://localhost/tra-sua-backend";
export const API_IMG = "http://localhost/tra-sua-backend/uploads";

const STATISTICS_API_URL =
  "https://backend-web-hung-14.onrender.com/api/statistics";
const CATEGORY_API_URL = "/api/categories.php";
const BASE_URL = "https://backend-web-hung-14.onrender.com/api/reviews/admin";

export const fetchProducts = async () => {
  try {
    const response = await axios.get(`${API}/api/products.php`);
    console.log("Dữ liệu từ API:", response.data);
    return response.data;
  } catch (error) {
    if (error.response) {
      // Lỗi từ phía server (ví dụ: 404, 500)
      console.error("Lỗi API:", error.response.status, error.response.data);
    } else if (error.request) {
      // Lỗi do không có phản hồi từ server
      console.error("Không thể kết nối đến server!");
    } else {
      // Lỗi khác (ví dụ: lỗi cú pháp)
      console.error("Lỗi khi gọi API:", error.message);
    }
    return null; // hoặc `return [];` nếu muốn trả về mảng rỗng khi lỗi
  }
};

export const fetchCates = async () => {
  try {
    const response = await axios.get(`${API}/api/categories.php`);
    console.log("Dữ liệu từ API categories:", response.data); // 🔥 thêm log để kiểm tra
    return response.data;
  } catch (error) {
    console.error("Lỗi lấy loại:", error);
    return [];
  }
};

export const fetchProductById = async (productId) => {
  try {
    const response = await axios.get(`${API}/api/products.php?id=${productId}`);
    return response.data;
  } catch (error) {
    console.error(`Lỗi lấy sản phẩm ID ${productId}:`, error);
    return null;
  }
};

export const createProduct = async (productData) => {
  try {
    const response = await axios.post(`${API}/api/products.php`, productData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      withCredentials: true,
    });
    console.log("✅ Response tạo sản phẩm:", response.data);
    return response.data;
  } catch (error) {
    console.error(
      "❌ Lỗi tạo sản phẩm:",
      error.response?.data || error.message
    );
    return error.response?.data || { message: error.message };
  }
};
export const updateProduct = async (productId, productData) => {
  try {
    console.log("Sending update POST with FormData:", productId);
    const response = await axios.post(
      `${API}/api/products.php?action=update&id=${productId}`,
      productData,
      {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error(
      `Lỗi cập nhật sản phẩm ID ${productId}:`,
      error.response?.data || error.message
    );
    return null;
  }
};

export const deleteProduct = async (productId) => {
  try {
    const response = await axios.delete(`${API}/api/products.php/${productId}`);
    return response.data;
  } catch (error) {
    console.error(`Lỗi xóa sản phẩm ID ${productId}:`, error);
    return null;
  }
};
export const getUsers = async () => {
  try {
    console.log("🔍 Gọi API getUsers...");

    const res = await axios.get(`${API}/api/user.php?action=all`);

    console.log("📌 API trả về (raw):", res);
    console.log("📌 API trả về (data):", res.data);

    if (res.data.success) {
      console.log("📌 Danh sách user:", res.data.data);
      return res.data.data;
    }

    console.warn("⚠ API trả success = false");
    return [];
  } catch (error) {
    console.error("❌ Lỗi khi fetch users:", error);
    return [];
  }
};

export const updateUser = async (userData) => {
  try {
    const response = await axios.post(
      `${API}/api/user.php`,
      {
        ...userData,
        action: "update",
      },
      {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error updating user:", error);
    throw error;
  }
};

// Lấy danh sách nhóm tùy chọn
export const fetchOptionGroups = async () => {
  try {
    const res = await fetch(`${API}/api/option.php`);
    const text = await res.text(); // dùng text thay vì json để debug
    console.log("Raw response:", text);
    return JSON.parse(text); // parse JSON sau khi chắc chắn
  } catch (error) {
    console.error("Error fetching options:", error);
    return [];
  }
};

export const getUserById = async (userId) => {
  try {
    const response = await axios.get(`${API}/api/user.php?id=${userId}`); // dùng query param id
    return response.data.data; // trả về đối tượng user
  } catch (error) {
    console.error("Lỗi khi lấy thông tin người dùng:", error);
    throw error;
  }
};

export const getOrders = async () => {
  try {
    const response = await axios.get(`${API}/api/order.php`);

    console.log("📌 API getOrders response:", response);
    console.log("📌 API getOrders response.data:", response.data);

    return response.data; // { success: true, orders: [...] }
  } catch (error) {
    console.error("❌ Lỗi lấy danh sách đơn hàng:", error);
    throw error;
  }
};

// 2. LẤY CHI TIẾT 1 ĐƠN HÀNG
export const getOrderById = async (order_id) => {
  try {
    const response = await axios.get(`${API}/api/order.php`, {
      params: { id: order_id },
    });
    return response.data; // { success: true, order: [...] }
  } catch (error) {
    console.error(`Lỗi lấy đơn hàng ID ${order_id}:`, error);
    throw error;
  }
};

// 3. CẬP NHẬT TRẠNG THÁI
export const updateOrderStatus = async (orderId, newStatus) => {
  try {
    const response = await axios.put(`${API}/api/order.php`, {
      donhang_id: orderId,
      trang_thai: newStatus,
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi cập nhật trạng thái:", error);
    throw error;
  }
};

// 4. XÓA ĐƠN HÀNG (sẽ thêm vào backend)
export const deleteOrder = async (orderId) => {
  try {
    const response = await axios.delete(`${API}/api/order.php`, {
      data: { donhang_id: orderId },
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi xóa đơn hàng:", error);
    throw error;
  }
};

export const getCartItems = async () => {
  try {
    const response = await axios.get(`${API}/api/cart.php`);
    console.log("Dữ liệu nhận được là: ", response.data);
    return response.data;
  } catch (error) {
    const errorMessage = error.response ? error.response.data : error.message;
    throw new Error(`Lỗi khi lấy dữ liệu giỏ hàng: ${errorMessage}`);
  }
};
export const getAdminCartList = async () => {
  try {
    const response = await axios.get(`${API}/api/cart.php?admin=true`);
    console.log("Dữ liệu admin giỏ hàng:", response.data);
    return response.data; // Mảng các giỏ hàng
  } catch (error) {
    throw new Error(`Lỗi khi lấy danh sách giỏ hàng: ${error.message}`);
  }
};

export const loginAdmin = async ({ username, matkhau }) => {
  try {
    const response = await axios.post(`${API}/api/admin.php`, {
      action: "login", // nếu backend dùng action để phân biệt
      username,
      matkhau,
    });

    // Giả sử backend trả về object admin hoặc false
    if (!response.data || response.data === false) {
      return false;
    }

    return response.data; // Trả về thông tin admin
  } catch (error) {
    console.error(error);
    throw error.response ? error.response.data : { message: "Server error" };
  }
};
export const adminApi = async (data) => {
  console.log("🔥 Gửi dữ liệu tới API admin:", data); // Log dữ liệu gửi
  try {
    const response = await axios.post(`${API}/api/admin.php`, data, {
      params: { action: data.action },
      headers: { "Content-Type": "application/json" },
    });
    console.log("✅ Response từ server:", response.data); // Log response
    return response.data;
  } catch (error) {
    console.error("❌ Lỗi gọi API admin:", error.response || error);
    throw error.response ? error.response.data : { message: "Lỗi máy chủ" };
  }
};

export const fetchAllReviews = async () => {
  try {
    const response = await axios.get(`${BASE_URL}`);
    return response.data; // Dữ liệu trả về từ API
  } catch (error) {
    console.error("Error fetching reviews", error);
    throw error;
  }
};

// Hàm xóa đánh giá
export const deleteReview = async (id) => {
  try {
    const response = await axios.delete(`${BASE_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting review", error);
    throw error;
  }
};
// Lấy danh sách danh mục
export const fetchCategories = async () => {
  try {
    const response = await axios.get(`${API}/api/categories.php`);
    console.log("Dữ liệu categories từ server:", response.data);

    // Nếu server trả về {data: [...], success:true} thì lấy response.data.data
    const categories = response.data.data || response.data;

    return { success: true, data: categories };
  } catch (error) {
    console.error("Lỗi khi lấy danh mục:", error);
    if (error.response) {
      console.error("Chi tiết lỗi từ server:", error.response.data);
    }
    return { success: false, message: "Lỗi kết nối đến server" };
  }
};

// export const fetchCategoryById = async (id) => {
//   try {
//     const response = await axios.get(`${API}/api/categories.php/${id}`);
//     return { success: true, data: response.data };
//   } catch (error) {
//     console.error("Lỗi khi lấy danh mục:", error);
//     return { success: false, message: "Không thể tải danh mục." };
//   }
// };

// Thêm danh mục mới
export const addCategory = async (category) => {
  try {
    const response = await axios.post(`${API}/api/categories.php`, category);
    return { success: true, data: response.data };
  } catch (error) {
    console.error("Lỗi khi thêm danh mục:", error);
    return { success: false, message: "Thêm danh mục thất bại!" };
  }
};

export const fetchCategoryById = async (id) => {
  try {
    const response = await axios.get(`${API}/api/categories.php`, {
      params: { id },
    });
    return response.data; // { success: true, data: { danhmuc_id, ten_danhmuc } }
  } catch (error) {
    throw error; // Để EditCategory bắt lỗi
  }
};

export const updateCategory = async (id, { ten_danhmuc }) => {
  try {
    const response = await axios.put(`${API}/api/categories.php`, {
      danhmuc_id: id,
      ten_danhmuc,
    });
    return response.data; // { success: true, message: ... }
  } catch (error) {
    throw error;
  }
};

// Xóa danh mục
export const deleteCategory = async (id) => {
  try {
    await axios.delete(`${CATEGORY_API_URL}/${id}`);
    return { success: true };
  } catch (error) {
    console.error("Lỗi khi xóa danh mục:", error);
    return { success: false, message: "Xóa danh mục thất bại!" };
  }
};

export const fetchStatistics = async (year, month, day) => {
  console.log("Gửi request API:", { year, month, day });

  try {
    const response = await axios.get(STATISTICS_API_URL, {
      params: {
        year,
        month: month || undefined,
        day: day || undefined,
      },
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log("API Response:", response.data);

    if (response.data) {
      return { success: true, data: response.data };
    } else {
      return { success: false, message: "Dữ liệu thống kê không hợp lệ" };
    }
  } catch (error) {
    console.error("Lỗi khi lấy thống kê:", error);
    console.log("Phản hồi từ server:", error.response?.data);

    return {
      success: false,
      message: error.response?.data?.message || "Lỗi kết nối đến server",
    };
  }
};
