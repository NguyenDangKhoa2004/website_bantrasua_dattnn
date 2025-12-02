<?php
require __DIR__ . '/../vendor/autoload.php';
include_once 'config/database.php';
include_once 'models/User.php';

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

// Cấu hình CORS
$allowed_origins = ["http://localhost:5173", "http://localhost:5174"];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowed_origins)) {
    header("Access-Control-Allow-Origin: $origin"); // KHÔNG dùng '*'
}
header("Access-Control-Allow-Credentials: true"); // phải có để gửi session cookie

header("Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS");

header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");
// === THÊM VÀO ĐẦU user.php, sau CORS ===
define('ADMIN_JWT_SECRET', 'admin_secret_key_2025_change_this_in_production');

// Hàm kiểm tra admin JWT
function verifyAdminJWT() {
    $token = getBearerToken();
    if (!$token) return null;
    try {
        $decoded = JWT::decode($token, new Key(ADMIN_JWT_SECRET, 'HS256'));
        if ($decoded->quyen == 1) {
            return (array)$decoded;
        }
    } catch (Exception $e) {
        return null;
    }
    return null;
}
// Xử lý preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}
session_start();
// Khởi tạo DB và User model
$database = new Database();
$db = $database->getConnection();
$user = new User($db);

// Secret key JWT
$secretKey = "your_secret_key";

// Lấy dữ liệu từ body (POST/PUT)
$data = json_decode(file_get_contents("php://input"));



// === KIỂM TRA ADMIN QUA SESSION ===
// --- KIỂM TRA ADMIN ---
$isAdmin = false;
$adminQuyen = 0; // quyền admin
if (isset($_SESSION['admin_loggedin']) && $_SESSION['admin_loggedin'] === true) {
    $isAdmin = true;
    $adminQuyen = $_SESSION['admin_quyen'] ?? 0;
}

// Hàm lấy token từ header
function getBearerToken()
{
    $headers = null;
    if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $headers = $_SERVER['HTTP_AUTHORIZATION'];
    } elseif (function_exists('getallheaders')) {
        $allHeaders = getallheaders();
        $headers = $allHeaders['Authorization'] ?? $allHeaders['authorization'] ?? null;
    }
    if (!$headers) return null;
    return str_replace('Bearer ', '', $headers);
}
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['action']) && $_GET['action'] === 'all') {
    try {
        $users = $user->getAllUsers();
        echo json_encode(["success" => true, "data" => $users]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Lỗi server: " . $e->getMessage()]);
    }
    exit();
}
// --- GET user by ID ---
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['id'])) {
    try {
        $userId = intval($_GET['id']);
        $userData = $user->getProfile($userId);
        if ($userData) {
            echo json_encode(["success" => true, "data" => $userData]);
        } else {
            http_response_code(404);
            echo json_encode(["success" => false, "message" => "Người dùng không tồn tại"]);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Lỗi server: " . $e->getMessage()]);
    }
    exit();
}

// --- XỬ LÝ GET PROFILE ---
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $token = getBearerToken();
    if (!$token) {
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Thiếu token"]);
        exit();
    }

    try {
        $decoded = JWT::decode($token, new Key($secretKey, 'HS256'));
        $profile = $user->getProfile($decoded->user_id);
        if ($profile) {
            echo json_encode(["success" => true, "user" => $profile]);
        } else {
            http_response_code(404);
            echo json_encode(["success" => false, "message" => "Người dùng không tồn tại"]);
        }
    } catch (Exception $e) {
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Token không hợp lệ"]);
    }
    exit();
}

// --- XỬ LÝ ACTION (POST) ---
if (empty($data->action)) {
    http_response_code(400);
    echo json_encode(["message" => "Thiếu action (register, login, update)"]);
    exit();
}

switch ($data->action) {
    case 'register':
        if (empty($data->email) || empty($data->password) || empty($data->username)) {
            http_response_code(400);
            echo json_encode(["message" => "Thiếu thông tin (email, password, username)."]);
            break;
        }
        $result = $user->register(
            $data->email,
            $data->password,
            $data->username,
            $data->phone ?? null,
            $data->address ?? null
        );
        if ($result === true) {
            http_response_code(201);
            echo json_encode(["message" => "Đăng ký thành công."]);
        } else {
            http_response_code(400);
            echo json_encode(["message" => $result]);
        }
        break;

    case 'login':
        if (empty($data->email) || empty($data->password)) {
            http_response_code(400);
            echo json_encode(["message" => "Thiếu email hoặc mật khẩu."]);
            break;
        }
        $result = $user->login($data->email, $data->password);
        if ($result && !is_string($result)) {
            $issuedAt = time();
            $expire = $issuedAt + 3600;
            $payload = [
                "iat" => $issuedAt,
                "exp" => $expire,
                "user_id" => $result['khachhang_id'],
                "email" => $result['email']
            ];
            $jwt = JWT::encode($payload, $secretKey, 'HS256');
            echo json_encode([
                "success" => true,
                "message" => "Đăng nhập thành công.",
                "token" => $jwt,
                "user" => $result
            ]);
        } else {
            http_response_code(401);
            echo json_encode(["message" => "Sai email hoặc mật khẩu."]);
        }
        break;
   case 'updateByAdmin':
    $logFile = __DIR__ . '/../debug.log';

    // Kiểm tra JWT admin
    $adminData = verifyAdminJWT();
    file_put_contents($logFile, "[".date('Y-m-d H:i:s')."] JWT Admin: " . print_r($adminData, true) . "\n", FILE_APPEND);

    if (!$adminData) {
        file_put_contents($logFile, "[".date('Y-m-d H:i:s')."] Không có quyền admin (JWT invalid)\n", FILE_APPEND);
        http_response_code(403);
        echo json_encode(["success" => false, "message" => "Chỉ Super Admin mới được phép"]);
        exit();
    }

    if (empty($data->user_id)) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Thiếu user_id"]);
        exit();
    }

    $userId = intval($data->user_id);

    if (!empty($data->newPassword) || !empty($data->currentPassword)) {
        http_response_code(403);
        echo json_encode(["success" => false, "message" => "Admin không được đổi mật khẩu"]);
        exit();
    }

    $update = $user->updateProfile(
        $userId,
        $data->username ?? null,
        $data->phone ?? null,
        $data->address ?? null,
        null
    );

    if ($update) {
        file_put_contents($logFile, "[".date('Y-m-d H:i:s')."] Update thành công userId: $userId\n", FILE_APPEND);
        echo json_encode(["success" => true, "message" => "Admin cập nhật thành công"]);
    } else {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Cập nhật thất bại"]);
    }
    break;


    case 'update':
        $userId = null;

        // --- XÁC THỰC ---
        // 1. Admin dùng session
        if ($isAdmin) {
            if (empty($data->user_id)) {
                http_response_code(400);
                echo json_encode(["success" => false, "message" => "Thiếu user_id để cập nhật"]);
                exit();
            }
            $userId = intval($data->user_id);
        }
        // 2. User bình thường → thử JWT hoặc session
        else {
            if (isset($_SESSION['user_loggedin']) && $_SESSION['user_loggedin'] === true) {
                $userId = $_SESSION['user_id'];
            } else {
                $token = getBearerToken();
                if (!$token) {
                    http_response_code(401);
                    echo json_encode(["success" => false, "message" => "Chưa đăng nhập"]);
                    exit();
                }
                try {
                    $decoded = JWT::decode($token, new Key($secretKey, 'HS256'));
                    $userId = $decoded->user_id;
                } catch (Exception $e) {
                    http_response_code(401);
                    echo json_encode(["success" => false, "message" => "Token không hợp lệ"]);
                    exit();
                }
            }
        }

        // --- XỬ LÝ ĐỔI MẬT KHẨU --- (chỉ user tự đổi)
        $newPassword = null;
        if (!empty($data->currentPassword) && !empty($data->newPassword)) {
            if (!$isAdmin) {
                $stmt = $db->prepare("SELECT matkhau FROM KhachHang WHERE khachhang_id = ? LIMIT 1");
                $stmt->execute([$userId]);
                $row = $stmt->fetch(PDO::FETCH_ASSOC);
                if (!$row || !password_verify($data->currentPassword, $row['matkhau'])) {
                    http_response_code(400);
                    echo json_encode(["success" => false, "message" => "Mật khẩu hiện tại không đúng"]);
                    exit();
                }
                $newPassword = $data->newPassword;
            } else {
                http_response_code(403);
                echo json_encode(["success" => false, "message" => "Admin không được đổi mật khẩu người dùng"]);
                exit();
            }
        }

        // --- CẬP NHẬT HỒ SƠ ---
        $update = $user->updateProfile(
            $userId,
            $data->username ?? null,
            $data->phone ?? null,
            $data->address ?? null,
            $newPassword
        );

        if ($update) {
            echo json_encode(["success" => true, "message" => "Cập nhật thành công"]);
        } else {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Cập nhật thất bại"]);
        }
        break;

    default:
        http_response_code(400);
        echo json_encode(["message" => "Action không hợp lệ."]);
        break;
}
