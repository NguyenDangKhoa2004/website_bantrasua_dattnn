<?php

$allowed_origins = ["http://localhost:5173", "http://localhost:5174"];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowed_origins)) {
    header("Access-Control-Allow-Origin: $origin");
}
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

include_once 'config/database.php';
include_once 'models/Cart.php';

$database = new Database();
$db = $database->getConnection();
$cart = new Cart($db);   // <-- DÙNG $cart, KHÔNG PHẢI $cartInstance

$method = $_SERVER['REQUEST_METHOD'];

// === 1. LẤY user_id VÀ session_id ===
$user_id = null;
$session_id = null;

if (in_array($method, ['POST', 'PUT'])) {
    $data = json_decode(file_get_contents("php://input"), true) ?: [];
    $user_id = $data['user_id'] ?? null;
    $session_id = $data['session_id'] ?? null;
}

if (!$user_id && !$session_id && in_array($method, ['GET', 'DELETE'])) {
    $user_id = $_GET['user_id'] ?? null;
    $session_id = $_GET['session_id'] ?? null;
}

$user_id = $user_id ? (int)$user_id : null;

// === 2. XỬ LÝ THEO METHOD ===
switch ($method) {

    case 'GET':
        // === ADMIN: LẤY TẤT CẢ GIỎ HÀNG ===
        if (isset($_GET['admin']) && $_GET['admin'] === 'true') {

            // TODO: Thêm kiểm tra quyền admin (session, JWT, ...)
            // session_start();
            // if (empty($_SESSION['admin_id'])) {
            //     http_response_code(403);
            //     echo json_encode(['success' => false, 'message' => 'Không có quyền']);
            //     exit;
            // }

           $sql = "
    SELECT 
        gh.giohang_id,
        gh.khachhang_id,
        COALESCE(k.tenkh, 'Khách vãng lai') AS username,
        COUNT(ct.chitiet_giohang_id) AS item_count,
        SUM(ct.so_luong * ct.gia_luu_tru) AS total_price,
        TRIM(
            BOTH '\r\n' FROM 
            (
                SELECT d.hinh_anh 
                FROM ChiTietGioHang ct2 
                JOIN DoUong d ON ct2.douong_id = d.douong_id 
                WHERE ct2.giohang_id = gh.giohang_id 
                ORDER BY ct2.chitiet_giohang_id ASC 
                LIMIT 1
            )
        ) AS thumbnail
    FROM GioHang gh
    LEFT JOIN KhachHang k ON gh.khachhang_id = k.khachhang_id
    LEFT JOIN ChiTietGioHang ct ON gh.giohang_id = ct.giohang_id
    GROUP BY gh.giohang_id, k.tenkh
    HAVING item_count > 0
    ORDER BY gh.giohang_id DESC
";
            try {
                $stmt = $db->prepare($sql);
                $stmt->execute();
                $carts = $stmt->fetchAll(PDO::FETCH_ASSOC);

                // DÙNG $cart (đã khởi tạo) ĐỂ LẤY CHI TIẾT
                foreach ($carts as &$cartItem) {
                    $cartItem['products'] = $cart->getItems($cartItem['giohang_id']);
                }
                unset($cartItem);

                echo json_encode($carts);
            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Lỗi truy vấn: ' . $e->getMessage()]);
            }
            break;
        }

        // === NGƯỜI DÙNG: LẤY GIỎ CỦA MÌNH ===
        $giohang_id = $cart->getOrCreateCartId($user_id, $session_id);
        $cart_data = $cart->getCart($giohang_id);
        echo json_encode($cart_data);
        break;

    // === CÁC CASE KHÁC GIỮ NGUYÊN ===
    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        if (!is_array($data) || empty($data['douong_id']) || empty($data['so_luong'])) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Thiếu douong_id hoặc so_luong."]);
            break;
        }

        $final_user_id = $data['user_id'] ?? $user_id;
        $final_session_id = $data['session_id'] ?? $session_id;
        $giohang_id = $cart->getOrCreateCartId($final_user_id, $final_session_id);

        $result = $cart->addToCart(
            $giohang_id,
            $data['douong_id'],
            $data['so_luong'],
            $data['tuy_chon_ids'] ?? []
        );

        if ($result === true) {
            http_response_code(201);
            echo json_encode(["success" => true, "message" => "Thêm vào giỏ hàng thành công."]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Thêm thất bại: " . $result]);
        }
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"), true);
        $chitiet_giohang_id = (int)($data['chitiet_giohang_id'] ?? 0);
        $new_quantity = (int)($data['so_luong'] ?? 0);

        if ($chitiet_giohang_id <= 0 || $new_quantity < 0) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "ID hoặc số lượng không hợp lệ."]);
            break;
        }

        $final_user_id = $data['user_id'] ?? $user_id;
        $final_session_id = $data['session_id'] ?? $session_id;
        $giohang_id = $cart->getOrCreateCartId($final_user_id, $final_session_id);

        $result = $cart->updateCartQuantity($chitiet_giohang_id, $new_quantity);
        if (is_int($result)) {
            echo json_encode(["success" => true, "message" => "Cập nhật thành công.", "rows_affected" => $result]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => $result]);
        }
        break;

    case 'DELETE':
        $chitiet_giohang_id = (int)($_GET['id'] ?? 0);
        if ($chitiet_giohang_id <= 0) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Thiếu chitiet_giohang_id."]);
            break;
        }

        $giohang_id = $cart->getOrCreateCartId($user_id, $session_id);
        $result = $cart->removeFromCart($chitiet_giohang_id);

        if (is_int($result) && $result > 0) {
            echo json_encode(["success" => true, "message" => "Xóa thành công.", "rows_affected" => $result]);
        } else {
            http_response_code(404);
            echo json_encode(["success" => false, "message" => "Không tìm thấy mục hoặc lỗi xóa."]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["success" => false, "message" => "Phương thức không được hỗ trợ."]);
        break;
}