<?php
// /api/products.php - CRUD hoàn chỉnh (GET, POST, UPDATE, DELETE)

$allowed_origins = [
    "http://localhost:5173",
    "http://localhost:5174"
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowed_origins)) {
    header("Access-Control-Allow-Origin: $origin");
}
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS"); 
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

// Xử lý preflight request (OPTIONS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

include_once 'config/database.php';
include_once 'models/Product.php';

$database = new Database();
$db = $database->getConnection();
if ($db === null) { 
    http_response_code(503);
    echo json_encode(["message" => "Không thể kết nối cơ sở dữ liệu."]);
    exit(); 
}

$product = new Product($db);
$method = $_SERVER['REQUEST_METHOD'];
$input_data = json_decode(file_get_contents("php://input"), true); 
$action = $_GET['action'] ?? '';
switch ($method) {

    // ====================== GET ======================
     case 'GET':
        if ($action === 'random') {
            // Lấy ngẫu nhiên 5 sản phẩm, limit có thể truyền từ query
            $limit = (int)($_GET['limit'] ?? 5);
            $result = $product->getRandomProducts($limit);
            http_response_code(200);
            echo json_encode($result);
            break;
        }

        if (isset($_GET['id'])) {
            $id = (int)$_GET['id'];
            $result = $product->getDetails($id);
            if ($result && !isset($result['error'])) {
                http_response_code(200);
                echo json_encode($result);
            } else {
                http_response_code(404);
                echo json_encode(["message" => "Không tìm thấy sản phẩm (ID: $id)."]);
            }
        } else {
            $danhmuc_id = $_GET['danhmuc_id'] ?? null;
            $keyword = $_GET['keyword'] ?? null;
            $min_price = $_GET['min_price'] ?? null;
            $max_price = $_GET['max_price'] ?? null;

            $result = $product->search($danhmuc_id, $keyword, $min_price, $max_price);
            if (is_array($result) && !isset($result['error'])) {
                http_response_code(200);
                echo json_encode($result);
            } else {
                http_response_code(500);
                echo json_encode(["message" => "Lỗi server", "error" => $result['error'] ?? 'Unknown error']);
            }
        }
        break;
    // ====================== POST ======================
    case 'POST':
    $action = $_GET['action'] ?? 'create';
    $id = (int)($_GET['id'] ?? 0);

    // Dữ liệu từ FormData
    $data = !empty($_POST) ? $_POST : ($input_data ?? []);

    // Xử lý file upload
    if (isset($_FILES['hinh_anh']) && $_FILES['hinh_anh']['error'] === 0) {
        $upload_dir = __DIR__ . "/../uploads/";
        if (!is_dir($upload_dir)) mkdir($upload_dir, 0777, true);

        $file_temp = $_FILES['hinh_anh']['tmp_name'];
        $file_ext = pathinfo($_FILES['hinh_anh']['name'], PATHINFO_EXTENSION);
        $new_name = uniqid('prod_', true) . '.' . $file_ext;

        if (move_uploaded_file($file_temp, $upload_dir . $new_name)) {
            $data['hinh_anh'] = $new_name;
        }
    }

    // Nhận options (JSON string hoặc object)
    $data['options'] = $_POST['options'] ?? $input_data['options'] ?? null;

    if ($action === 'update') {
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(["message" => "ID sản phẩm không hợp lệ."]);
            break;
        }

        $result = $product->update($id, $data); // update sẽ xử lý cả options
        if (is_int($result)) {
            if ($result > 0) {
                http_response_code(200);
                echo json_encode(["message" => "Cập nhật sản phẩm thành công.", "rows_affected" => $result]);
            } else {
                http_response_code(200);
                echo json_encode(["message" => "Không có dữ liệu thay đổi hoặc không tìm thấy sản phẩm (ID: $id)."]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["message" => "Lỗi cập nhật sản phẩm.", "error" => $result]);
        }
    } else {
        // Tạo mới
        $result = $product->create($data);
        if (is_array($result) && isset($result['error_type'])) {
            http_response_code(400);
            echo json_encode(["message" => "Không thể thêm sản phẩm.", "error" => $result]);
        } else {
            // Lưu tùy chọn vào bảng liên kết nếu có
            if (!empty($data['options'])) {
                $options = json_decode($data['options'], true);
                if ($options && is_array($options)) {
                    $stmt_opt = $db->prepare("INSERT INTO DoUong_TuyChon(douong_id, tuychon_id) VALUES (?, ?)");
                    foreach ($options as $group_id => $tuychon_ids) {
                        foreach ($tuychon_ids as $tuychon_id) {
                            $stmt_opt->execute([$result, $tuychon_id]);
                        }
                    }
                }
            }

            http_response_code(201);
            echo json_encode(["message" => "Thêm sản phẩm thành công.", "douong_id" => $result]);
        }
    }
    break;

    // ====================== DELETE ======================
    case 'DELETE':
        $id = (int)($_GET['id'] ?? 0);
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(["message" => "ID sản phẩm không hợp lệ."]);
            break;
        }
        $result = $product->delete($id);
        if ($result === true) {
            http_response_code(200);
            echo json_encode(["message" => "Xóa sản phẩm thành công (xóa mềm)."]);
        } else {
            http_response_code(404);
            echo json_encode(["message" => "Không tìm thấy hoặc lỗi xóa.", "error" => $result]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["message" => "Phương thức không được hỗ trợ."]);
        break;
}
?>
