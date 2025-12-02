<?php
// /api/categories.php
$allowed_origins = ["http://localhost:5173", "http://localhost:5174"];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowed_origins)) {
    header("Access-Control-Allow-Origin: $origin");
}
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

// Xử lý preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

include_once 'config/database.php';
include_once 'models/Category.php';

$database = new Database();
$db = $database->getConnection();
$category = new Category($db);

$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents("php://input"));

// Lấy ID từ query string (GET) hoặc body (PUT)
$id = $_GET['id'] ?? ($data->danhmuc_id ?? null);

switch ($method) {
    case 'GET':
        if ($id) {
            // Lấy 1 danh mục
            $result = $category->getById($id);
            if ($result) {
                echo json_encode([
                    "success" => true,
                    "data" => $result
                ]);
            } else {
                http_response_code(404);
                echo json_encode([
                    "success" => false,
                    "message" => "Không tìm thấy danh mục với ID: $id"
                ]);
            }
        } else {
            // Lấy tất cả
            $result = $category->getAll();
            echo json_encode([
                "success" => true,
                "data" => $result
            ]);
        }
        break;

    case 'POST':
        if (!isset($data->ten_danhmuc) || trim($data->ten_danhmuc) === '') {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Tên danh mục không được để trống."]);
            break;
        }

        $ten_danhmuc = trim($data->ten_danhmuc);

        if ($category->create($ten_danhmuc)) {
            $lastId = $db->lastInsertId();
            http_response_code(201);
            echo json_encode([
                "success" => true,
                "message" => "Tạo danh mục thành công.",
                "data" => [
                    "danhmuc_id" => $lastId,
                    "ten_danhmuc" => $ten_danhmuc
                ]
            ]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Lỗi khi thêm vào cơ sở dữ liệu."]);
        }
        break;

    case 'PUT':
        if (!$id) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Thiếu ID danh mục."]);
            break;
        }

        if (!isset($data->ten_danhmuc) || trim($data->ten_danhmuc) === '') {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Tên danh mục không được để trống."]);
            break;
        }

        $ten_danhmuc = trim($data->ten_danhmuc);

        if ($category->update($id, $ten_danhmuc)) {
            echo json_encode([
                "success" => true,
                "message" => "Cập nhật danh mục thành công.",
                "data" => [
                    "danhmuc_id" => $id,
                    "ten_danhmuc" => $ten_danhmuc
                ]
            ]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Cập nhật thất bại. Có thể ID không tồn tại."]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["success" => false, "message" => "Phương thức không được hỗ trợ."]);
        break;
}
?>