import axios from 'axios';

// --- CẤU HÌNH CƠ BẢN ---
const BASE_URL = "http://localhost/tra-sua-backend";

// API Endpoints
const PRODUCTS_API_URL = '/api/products.php';
const USER_API_URL = '/api/user.php';
const CATEGORY_API_URL = '/api/categories.php';
const CART_API_URL = '/api/cart.php';
const ORDER_API_URL = '/api/order.php';
const ADMIN_API_URL = '/api/admin.php';

// Dùng để hiển thị ảnh từ server
export const API_IMG = BASE_URL; 

// --- TẠO AXIOS INSTANCE ---
/*
 * Rất quan trọng:
 * 'withCredentials: true' bắt buộc axios phải gửi cookie
 * (mà PHP session cần) cùng với mỗi request.
 */
const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true
});

/*
 * LƯU Ý CHO BACKEND (PHP):
 * Khi frontend dùng 'withCredentials: true', bạn *phải*
 * thêm các header sau vào TẤT CẢ file API (.php)
 *
 * header("Access-Control-Allow-Origin: http://localhost:3000"); // (hoặc domain React của bạn)
 * header("Access-Control-Allow-Credentials: true");
 * header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
 * header("Access-Control-Allow-Headers: Content-Type, Authorization");
 *
 * (Nếu không, trình duyệt sẽ chặn request vì lỗi CORS)
 */

// --- 📦 SẢN PHẨM ---

/** Lấy tất cả sản phẩm (hoặc tìm kiếm) */
export const fetchProducts = async (params = {}) => {
  // params: { danhmuc_id, keyword, min_price, max_price }
  try {
    const response = await api.get(PRODUCTS_API_URL, { params });
    console.log(" Dữ liệu sản phẩm lấy được:", response.data);
    return response.data;
  } catch (error) {
    console.error(" Lỗi lấy sản phẩm:", error.response?.data || error.message);
    return [];
  }
};
export const fetchRandomProducts = async (limit = 5) => {
  try {
    const response = await api.get(PRODUCTS_API_URL, {
      params: { action: 'random', limit } // gửi query string ?action=random&limit=5
    });

    // đảm bảo dữ liệu là mảng, tránh lỗi map
    const products = Array.isArray(response.data) 
      ? response.data 
      : [];

    console.log("Sản phẩm ngẫu nhiên:", products);
    return products;

  } catch (error) {
    console.error("Lỗi lấy sản phẩm ngẫu nhiên:", error.response?.data || error.message);
    return [];
  }
};


/** Lấy chi tiết 1 sản phẩm */
export const fetchProductsById = async (id) => {
  try {
    const url = `${PRODUCTS_API_URL}?id=${id}`;
    console.log("Fetching product from:", url);

    const response = await api.get(url);
    const data = response.data;

    console.log("API raw response:", data);

    if (!data) return null;

    // Đảm bảo nhom_tuy_chon luôn là mảng, tránh undefined
    return {
      ...data,
      nhom_tuy_chon: Array.isArray(data.nhom_tuy_chon) ? data.nhom_tuy_chon : [],
    };
  } catch (error) {
    console.error("Lỗi lấy sản phẩm theo ID:", error.response?.data || error.message);
    return null;
  }
};


// --- Category ---
export const fetchCategories = async () => {
  try {
    const response = await api.get(CATEGORY_API_URL);
    return response.data;
  } catch (error) {
    console.error("Lỗi lấy danh mục:", error.response?.data || error.message);
    return [];
  }
};

// --- 👤 KHÁCH HÀNG (USER) ---

/** Đăng nhập khách hàng */
const getToken = () => localStorage.getItem("token");
export const loginUser = async (email, password) => {
  console.log("🔵 GỌI API LOGIN...");
  console.log("➡️ Payload gửi đi:", { action: "login", email, password });

  try {
    const response = await api.post(USER_API_URL, { 
      action: 'login', 
      email: email, 
      password: password
    });

    console.log("🟢 API TRẢ VỀ STATUS:", response.status);
    console.log("🟢 API TRẢ VỀ DATA:", response.data);

    return response.data;

  } catch (error) {

    console.error("🔴 LỖI API ĐĂNG NHẬP:", error);

    const errorMessage = error.response?.data?.message || "Lỗi kết nối server";

    console.warn("⚠️ MESSAGE LỖI TRẢ VỀ CHO LOGIN:", errorMessage);

    return { success: false, message: errorMessage };
  }
};


/** Đăng ký khách hàng */
export const registerUser = async (userData) => {
  // userData: { username, email, password, phone, address } <--- Dữ liệu từ handleRegister
  try {
    // Sửa các key trong payload để khớp với userData và cấu hình PHP
    const response = await api.post(USER_API_URL, {
      action: 'register',
      email: userData.email, // email khớp
      password: userData.password, // Sửa: Gửi 'password' thay vì 'matkhau'
      username: userData.username, // Sửa: Gửi 'username' thay vì 'tenkh'
      phone: userData.phone, // Sửa: Gửi 'phone' thay vì 'dienthoai'
      address: userData.address // Sửa: Gửi 'address' thay vì 'diachi'
    });
    return response.data; // { message: "..." }
  } catch (error) {
    console.error("LỖI API ĐĂNG KÝ:", error.response?.data?.message || error.message);
    return { 
      success: false, 
      message: error.response?.data?.message || "Lỗi kết nối server" 
    };
  }
};
// --- LẤY THÔNG TIN NGƯỜI DÙNG ---
export const getUserProfile = async () => {
  const token = localStorage.getItem("token");
  console.log("🔑 Token lấy từ localStorage:", token);
  if (!token) throw new Error("Bạn chưa đăng nhập");

  try {
    // Dùng api instance, nhưng thêm header Authorization
    const res = await api.get(USER_API_URL, {
      params: { action: "get_profile" },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    console.log("🌟 getUserProfile response:", res.data);

    if (!res.data.success) {
      throw new Error(res.data.message || "Lỗi khi lấy hồ sơ");
    }

    const user = res.data.user;

    return {
      email: user.email || "",
      username: user.tenkh || "",
      phone: user.dienthoai || "",
      address: user.diachi || "",
    };
  } catch (err) {
    if (err.response) {
      console.error("❌ Axios response error:", err.response.status, err.response.data);
    } else if (err.request) {
      console.error("❌ Axios no response:", err.request);
    } else {
      console.error("❌ getUserProfile error:", err.message);
    }
    throw err;
  }
};

// ---------------------- UPDATE USER PROFILE ----------------------
export const updateUserProfile = async (payload) => {
  const token = getToken(); // lấy token từ localStorage
  if (!token) throw new Error("Bạn chưa đăng nhập");

  try {
    // Gọi API bằng instance 'api' để tự động sử dụng baseURL và withCredentials
    const res = await api.post(USER_API_URL, {
      action: "update",
      ...payload,
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    console.log("🌟 updateUserProfile response:", res.data);

    if (!res.data.success) {
      console.error("❌ Server trả về lỗi khi cập nhật:", res.data.message);
      return {
        success: false,
        message: res.data.message || "Cập nhật thất bại",
      };
    }

    return {
      success: true,
      message: res.data.message || "Cập nhật thành công",
    };
  } catch (error) {
    if (error.response) {
      console.error("❌ Lỗi response từ server:", error.response.status, error.response.data);
      return {
        success: false,
        message: error.response.data?.message || "Lỗi server khi cập nhật",
      };
    } else if (error.request) {
      console.error("❌ Không nhận được phản hồi từ server:", error.request);
      return {
        success: false,
        message: "Không nhận được phản hồi từ server (vui lòng kiểm tra backend)",
      };
    } else {
      console.error("❌ Lỗi khác khi updateUserProfile:", error.message);
      return {
        success: false,
        message: error.message || "Đã xảy ra lỗi không xác định",
      };
    }
  }
};

// --- 🛒 GIỎ HÀNG (CART) ---

export const getCart = async (userId, sessionId) => {
  try {
    // Chọn param dựa trên userId hay sessionId
    const params = userId ? `user_id=${userId}` : `session_id=${sessionId}`;
    const response = await api.get(`${CART_API_URL}?${params}`);
    return response.data;
  } catch (error) {
    console.error("Lỗi lấy giỏ hàng:", error.response?.data || error.message);
    return { items: [], total: 0 };
  }
};




/** Thêm 1 món vào giỏ hàng */
export const addToCart = async (itemData) => {
  // itemData: { douong_id, so_luong, tuy_chon_ids: [...] }
  let user_id = localStorage.getItem("user_id");

  // Nếu khách chưa đăng nhập, dùng session_id
  let session_id = null;
  if (!user_id) {
    session_id = sessionStorage.getItem("session_id");
    if (!session_id) {
      // Nếu chưa có session_id, tạo mới
      session_id = "sess_" + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem("session_id", session_id);
    }
  }

  // Gộp payload gửi lên backend
  const payload = {
    douong_id: itemData.douong_id,
    so_luong: itemData.so_luong,
    tuy_chon_ids: itemData.tuy_chon_ids || [],
    user_id: user_id || null,
    session_id: session_id || null,
  };

  try {
    const response = await api.post(CART_API_URL, payload);


    return response.data; // { success: true/false, message: "..." }
  } catch (error) {
    console.error("Lỗi thêm vào giỏ hàng:", error.response?.data || error.message);
    return {
      success: false,
      message: error.response?.data?.message || "Lỗi server",
    };
  }
};

export const removeFromCart = async (chitietGioHangId) => {
    try {
        // Gửi request DELETE với ID qua Query Parameter
        const response = await api.delete(`${CART_API_URL}?id=${chitietGioHangId}`); 
        return response.data; 
    } catch (error) {
        console.error("Lỗi xóa khỏi giỏ hàng:", error.response?.data || error.message);
        return { success: false, message: error.response?.data?.message || "Lỗi server" };
    }
};
export const updateCartQuantity = async (chitietGioHangId, quantity, sessionId) => {
  try {
    const response = await api.put(`${CART_API_URL}?session_id=${sessionId}`, {
      chitiet_giohang_id: chitietGioHangId,
      so_luong: quantity,
      session_id: sessionId
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi cập nhật số lượng:", error.response?.data || error.message);
    return { success: false, message: error.response?.data?.message || "Lỗi server" };
  }
};

// --- 💳 ĐẶT HÀNG (ORDER) ---

/** Gửi đơn hàng (thanh toán) */
export const checkout = async (shippingInfo) => {
  // shippingInfo: { ten_nguoi_nhan, dia_chi_giao, sdt_giao }
  try {
    const response = await api.post(ORDER_API_URL, shippingInfo);
    return response.data; // { message: "...", donhang_id: ... }
  } catch (error) {
    console.error("Lỗi đặt hàng:", error.response?.data || error.message);
    return { success: false, message: error.response?.data?.message || "Lỗi server" };
  }
};

/** [ADMIN] Lấy tất cả đơn hàng */
export const fetchAllOrders = async () => {
  try {
    const response = await api.get(ORDER_API_URL);
    return response.data;
  } catch (error) {
    console.error("Lỗi lấy danh sách đơn hàng:", error.response?.data || error.message);
    return [];
  }
};

/** [ADMIN] Cập nhật trạng thái đơn hàng */
export const updateOrderStatus = async (donhang_id, trang_thai) => {
  try {
    const response = await api.put(ORDER_API_URL, { donhang_id, trang_thai });
    return response.data; // { message: "..." }
  } catch (error) {
    console.error("Lỗi cập nhật trạng thái:", error.response?.data || error.message);
    return { success: false, message: error.response?.data?.message || "Lỗi server" };
  }
};

// --- 🔑 ADMIN ---

/** Đăng nhập Admin */
export const loginAdmin = async (username, password) => {
  try {
    const response = await api.post(ADMIN_API_URL, {
      action: 'login',
      username: username,
      matkhau: password
    });
    return response.data; // { message: "...", admin: {...} }
  } catch (error) {
    console.error("LỖI API ADMIN LOGIN:", error.response?.data || error.message);
    return { success: false, message: error.response?.data?.message || "Lỗi server" };
  }
};

/** Đăng xuất Admin */
export const logoutAdmin = async () => {
  try {
    // Dùng GET + query param cho đơn giản
    const response = await api.get(`${ADMIN_API_URL}?action=logout`);
    return response.data;
  } catch (error) {
    console.error("LỖI API ADMIN LOGOUT:", error.response?.data || error.message);
    return { success: false, message: "Lỗi server" };
  }
};

/** Kiểm tra trạng thái đăng nhập Admin */
export const checkAdminStatus = async () => {
  try {
    const response = await api.get(`${ADMIN_API_URL}?action=status`);
    return response.data; // { loggedin: true/false, admin: {...} }
  } catch (error) {
    console.error("LỖI API ADMIN STATUS:", error.response?.data || error.message);
    return { loggedin: false };
  }
};

/** [SUPER ADMIN] Đăng ký Admin mới */
export const registerAdmin = async (adminData) => {
  // adminData: { username, matkhau, hoten, quyen }
  try {
    const response = await api.post(ADMIN_API_URL, {
      action: 'register',
      ...adminData
    });
    return response.data; // { message: "..." }
  } catch (error) {
    console.error("LỖI API ADMIN REGISTER:", error.response?.data || error.message);
    return { success: false, message: error.response?.data?.message || "Lỗi server" };
  }
};

export const fetchURLMomo = async (orderData) => {
  const response = await axios.post(`${BASE_URL}/api/order/payment`, {
    orderData
  });
  return response.data;
};

// api.js

export const placeOrder = async (orderData) => {
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("user_id");
  // Validate cơ bản
  if (!orderData || !Array.isArray(orderData.items) || orderData.items.length === 0) {
    return {
      success: false,
      message: "Không có sản phẩm nào trong đơn hàng!",
    };
  }
  
  // TẠO PAYLOAD MỚI GỬI LÊN BACKEND (SỬA LỖI MAPPING)
 const payload = {
  customer_info: {
    name: orderData.customer_info.name,
    address: orderData.customer_info.address,
    phone: orderData.customer_info.phone
  },
  user_id: userId ? Number(userId) : null,
  items: orderData.items,
  total_price: orderData.total_price
};

  try {
    // SỬA LỖI 404: Dùng 'api.post' thay vì 'axios.post' để sử dụng baseURL
    // SỬA: Loại bỏ headers Authorization nếu xác thực dùng cookie/session (giữ lại nếu cần)
    const response = await api.post(
      ORDER_API_URL, // Đã được Axios instance (api) giải quyết thành BASE_URL/api/order.php
      payload
      // Nếu bạn muốn giữ header Authorization:
      /*
      payload,
      {
         headers: {
           Authorization: `Bearer ${token}`,
         },
      }
      */
    );

    if (!response.data.success) {
      console.error("Lỗi trả về từ server:", response.data);
      return {
        success: false,
        message: response.data.message || "Có lỗi xảy ra khi đặt hàng",
      };
    }

    return response.data;

  } catch (error) {
    if (error.response) {
      // Sửa lỗi: Lỗi response sẽ được log rõ ràng hơn
      console.error("Lỗi response:", error.response.data);
      return {
        success: false,
        message: error.response.data.message || "Có lỗi xảy ra khi đặt hàng",
      };
    } else if (error.request) {
      console.error("Không nhận được phản hồi từ server (Có thể là CORS hoặc Server Down):", error.request);
      return {
        success: false,
        message: "Không nhận được phản hồi từ server (Vui lòng kiểm tra API Backend)",
      };
    } else {
      console.error("Lỗi khác:", error.message);
      return {
        success: false,
        message: "Đã xảy ra lỗi không xác định",
      };
    }
  }
};

// --- LẤY CHI TIẾT ĐƠN HÀNG ---
/**
 * Lấy chi tiết 1 đơn hàng
 * @param {number|string} orderId 
 * @returns {object} order detail
 */
export const fetchOrderDetail = async (orderId) => {
  if (!orderId) {
    return { success: false, message: "Thiếu orderId" };
  }

  try {
    // Gọi API order.php với query param ?id=...
    const response = await api.get(`${ORDER_API_URL}?id=${orderId}`);

    if (!response.data.success) {
      return { success: false, message: response.data.message || "Không lấy được chi tiết đơn hàng" };
    }

    // Trả về mảng chi tiết sản phẩm + thông tin khách hàng
    return {
      success: true,
      order: response.data.order || []  // backend phải trả về order: [{...}, {...}]
    };
  } catch (error) {
    console.error("Lỗi fetchOrderDetail:", error.response?.data || error.message);
    return {
      success: false,
      message: error.response?.data?.message || "Lỗi kết nối server",
    };
  }
};
export const fetchOrdersByUser = async (userId) => {
  if (!userId) throw new Error("userId là bắt buộc");

  try {
    const response = await api.get(`${ORDER_API_URL}?user_id=${userId}`);
    console.log("Fetch orders URL:", `${ORDER_API_URL}?user_id=${userId}`);
    console.log("Data received:", response.data);

    if (!response.data.success) {
      throw new Error(response.data.message || "Lấy đơn hàng thất bại");
    }

    return response.data.orders;
  } catch (error) {
    console.error("Lỗi fetchOrdersByUser:", error.response?.data || error.message);
    throw error;
  }
};
export const searchProducts = async ({ keyword, danhmuc_id, min_price, max_price }) => {
  try {
    const params = new URLSearchParams();

    if (keyword) params.append("keyword", keyword);
    if (danhmuc_id) params.append("danhmuc_id", danhmuc_id);
    if (min_price) params.append("min_price", min_price);
    if (max_price) params.append("max_price", max_price);

    const res = await axios.get(`${BASE_URL}/api/products.php`, {
      params,
      withCredentials: true, // nếu backend cần cookie/session
    });

    return res.data; // backend trả về array sản phẩm hoặc object lỗi
  } catch (error) {
    console.error("Lỗi khi gọi API searchProducts:", error);
    return [];
  }
};