<?php
// /helpers/auth.php
// (Phiên bản cập nhật)

// Luôn bắt đầu session ở đầu file helper
if (session_status() == PHP_SESSION_NONE) {
    session_start();
}

// -------------------------------------
// HÀM CHO KHÁCH HÀNG (KhachHang)
// -------------------------------------

function isLoggedIn_User() {
    return isset($_SESSION['khachhang_id']);
}

function getUserId() {
    return $_SESSION['khachhang_id'] ?? null;
}

// Lấy session_id cho khách vãng lai
function getSessionId() {
    if (empty($_SESSION['session_id'])) {
        $_SESSION['session_id'] = session_id();
    }
    return $_SESSION['session_id'];
}

// Khi user login thành công (trong /api/user.php), bạn gọi:
// $_SESSION['khachhang_id'] = $user_data['khachhang_id'];
// unset($_SESSION['session_id']); // Xóa session khách vãng lai


// -------------------------------------
// HÀM CHO ADMIN (QuanTri)
// -------------------------------------

/**
 * Kiểm tra xem có phải là Admin đã đăng nhập không
 */
function isUserAdmin() {
    return isset($_SESSION['admin_loggedin']) && $_SESSION['admin_loggedin'] === true;
}

/**
 * Lấy cấp bậc quyền của Admin (1: super, 2: nhân viên)
 */
function getAdminRole() {
    return $_SESSION['admin_quyen'] ?? null;
}

/**
 * Hàm kiểm tra quyền cao nhất (Super Admin)
 */
function isSuperAdmin() {
    return isUserAdmin() && getAdminRole() == 1;
}

// Khi admin logout (trong /api/admin.php?action=logout)
// session_destroy() sẽ tự động xóa các biến này.
?>