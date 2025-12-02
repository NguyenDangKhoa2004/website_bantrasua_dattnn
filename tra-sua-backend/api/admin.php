<?php
$allowed_origins = ["http://localhost:5173", "http://localhost:5174"];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array($origin, $allowed_origins)) {
    header("Access-Control-Allow-Origin: $origin");
} else {
    header("Access-Control-Allow-Origin: http://localhost:5173");
}
header("Access-Control-Allow-Credentials: true"); // BẮT BUỘC
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

// === PREFLIGHT ===
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// === SESSION – PHẢI SAU CORS ===
if (session_status() == PHP_SESSION_NONE) {
    session_start();
}

include_once 'config/database.php';
include_once 'models/Admin.php';
include_once 'helpers/auth.php';

$database = new Database();
$db = $database->getConnection();
$admin = new Admin($db);

$data = json_decode(file_get_contents("php://input"));
$action = $_GET['action'] ?? $data->action ?? null;

if (empty($action)) {
    http_response_code(400);
    echo json_encode(["message" => "Thiếu action (login, logout, status, register)."]);
    exit();
}

switch ($action) {

    case 'login':
        if (empty($data->username) || empty($data->matkhau)) {
            http_response_code(400);
            echo json_encode(["message" => "Thiếu username hoặc matkhau."]);
            break;
        }

        $result = $admin->login($data->username, $data->matkhau);

        if ($result && is_array($result)) {
            $_SESSION['admin_loggedin'] = true;
            $_SESSION['admin_username'] = $result['username'];
            $_SESSION['admin_hoten'] = $result['hoten'];
            $_SESSION['admin_quyen'] = $result['quyen'];

            http_response_code(200);
            echo json_encode([
                "message" => "Đăng nhập admin thành công.",
                "admin" => $result
            ]);
        } else {
            http_response_code(401);
            echo json_encode(["message" => "Sai username hoặc mật khẩu."]);
        }
        break;

    case 'register':
    // Chỉ admin cấp cao (quyen = 1) mới được tạo admin mới
    if (!isset($_SESSION['admin_quyen']) || $_SESSION['admin_quyen'] != 1) {
        http_response_code(403);
        echo json_encode(["message" => "Bạn không có quyền thực hiện việc này."]);
        break;
    }

    if (empty($data->username) || empty($data->matkhau) || empty($data->hoten) || empty($data->quyen)) {
        http_response_code(400);
        echo json_encode(["message" => "Thiếu dữ liệu (username, matkhau, hoten, quyen)."]);
        break;
    }

    $result = $admin->register($data->username, $data->matkhau, $data->hoten, $data->quyen);

    if ($result === true) {
        http_response_code(200);
        echo json_encode(["message" => "Tạo admin thành công."]);
    } else {
        http_response_code(400);
        echo json_encode(["message" => $result]);
    }
    break;


    case 'logout':
        session_unset();
        session_destroy();
        http_response_code(200);
        echo json_encode(["message" => "Đăng xuất thành công."]);
        break;

    case 'status':
        if (isUserAdmin()) {
            http_response_code(200);
            echo json_encode([
                "loggedin" => true,
                "admin" => [
                    "username" => $_SESSION['admin_username'],
                    "hoten" => $_SESSION['admin_hoten'],
                    "quyen" => $_SESSION['admin_quyen']
                ]
            ]);
        } else {
            http_response_code(401);
            echo json_encode(["loggedin" => false, "message" => "Chưa đăng nhập."]);
        }
        break;

    default:
        http_response_code(400);
        echo json_encode(["message" => "Action không hợp lệ."]);
        break;
}
