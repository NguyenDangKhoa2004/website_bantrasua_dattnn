<?php
// api/order.php
// Xử lý: Lấy chi tiết đơn hàng, Đặt hàng, Cập nhật trạng thái

$allowed_origins = ["http://localhost:5173", "http://localhost:5174"];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowed_origins)) {
    header("Access-Control-Allow-Origin: $origin");
}
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

session_start();
include_once 'config/database.php';
include_once 'models/Cart.php';
include_once 'models/Order.php';

$database = new Database();
$db = $database->getConnection();
$order = new Order($db);
$cart = new Cart($db);

$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents("php://input"), true) ?? [];

// ------------------------------------------------------------------
// 1. LẤY CHI TIẾT ĐƠN HÀNG THEO ID
// GET /api/order.php?id=12
// ------------------------------------------------------------------
if ($method === 'GET' && isset($_GET['id'])) {
    $donhang_id = (int)$_GET['id'];

    try {
        $orderInfo = $order->getOrderById($donhang_id);
        if (!$orderInfo) {
            http_response_code(404);
            echo json_encode(["success" => false, "message" => "Không tìm thấy đơn hàng với ID: $donhang_id"]);
            exit;
        }

        $stmt_items = $db->prepare("
    SELECT ct.chitiet_id, ct.douong_id, d.ten_douong, d.hinh_anh, ct.so_luong, ct.don_gia
    FROM ChiTietDonHang ct
    JOIN DoUong d ON ct.douong_id = d.douong_id
    WHERE ct.donhang_id = ?
");
        $stmt_items->execute([$donhang_id]);
        $items = $stmt_items->fetchAll(PDO::FETCH_ASSOC);

        $orderDetail = [];

        foreach ($items as $item) {

            // Lấy tùy chọn cho từng chitiet_id
            $stmt_tc = $db->prepare("
        SELECT tc.ten_tuychon, tc.gia_them
        FROM ChiTietDonHang_TuyChon cttc
        JOIN TuyChon tc ON cttc.tuychon_id = tc.tuychon_id
        WHERE cttc.chitiet_id = ?
    ");
            $stmt_tc->execute([$item['chitiet_id']]);
            $tuyChonList = $stmt_tc->fetchAll(PDO::FETCH_ASSOC);

            $orderDetail[] = array_merge($item, [
                "tuy_chon" => $tuyChonList,  // 🔥 thêm tùy chọn vào response

                "donhang_id" => $orderInfo['donhang_id'],
                "khachhang_id" => $orderInfo['khachhang_id'],
                "ten_nguoi_nhan" => $orderInfo['ten_nguoi_nhan'],
                "sdt_giao" => $orderInfo['sdt_giao'],
                "dia_chi_giao" => $orderInfo['dia_chi_giao'],
                "trang_thai" => $orderInfo['trang_thai'],
                "tong_tien" => $orderInfo['tong_tien'],
                "ngay_dat" => $orderInfo['ngay_dat'],
                "phuong_thuc_thanh_toan" => $orderInfo['phuong_thuc_thanh_toan'] ?? "Chưa xác định",

                "tenkh" => $orderInfo['tenkh'] ?? null,
                "email" => $orderInfo['email'] ?? null,
                "dienthoai" => $orderInfo['dienthoai'] ?? null,
                "diachi" => $orderInfo['diachi'] ?? null,
            ]);
        }


        echo json_encode(["success" => true, "order" => $orderDetail], JSON_UNESCAPED_UNICODE);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Lỗi server: " . $e->getMessage()]);
    }
    exit;
}

// ------------------------------------------------------------------
// 2. LẤY ĐƠN HÀNG CỦA KHÁCH HÀNG
// GET /api/order.php?user_id=12
// ------------------------------------------------------------------
if ($method === 'GET' && isset($_GET['user_id'])) {
    $khachhang_id = (int)$_GET['user_id'];
    try {
        $stmt = $db->prepare("
            SELECT donhang_id, tong_tien, trang_thai, ngay_dat, ten_nguoi_nhan, sdt_giao, dia_chi_giao, phuong_thuc_thanh_toan
            FROM DonHang WHERE khachhang_id = ? ORDER BY ngay_dat DESC
        ");
        $stmt->execute([$khachhang_id]);
        $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode(["success" => true, "orders" => $orders], JSON_UNESCAPED_UNICODE);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Lỗi server: " . $e->getMessage()]);
    }
    exit;
}

// ------------------------------------------------------------------
// 3. ĐẶT HÀNG (POST)
// ------------------------------------------------------------------
if ($method === 'POST') {
    $khachhang_id = $data['user_id'] ?? $_SESSION['user_id'] ?? null;

    // Thông tin giao hàng
    $customer = $data['customer_info'] ?? [];
    $ten_nguoi_nhan = $customer['name'] ?? null;
    $dia_chi_giao   = $customer['address'] ?? null;
    $sdt_giao       = $customer['phone'] ?? null;
    $phuong_thuc_thanh_toan = $data['payment_method'] ?? 'Tiền mặt';

    if (!$ten_nguoi_nhan || !$dia_chi_giao || !$sdt_giao) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Thiếu thông tin giao hàng."]);
        exit;
    }

    if (empty($data['items']) || !is_array($data['items'])) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Thiếu danh sách sản phẩm."]);
        exit;
    }

    // Tính tổng tiền
    $tong_tien = 0;
    foreach ($data['items'] as $item) {
        $quantity = $item['quantity'] ?? 1;
        $don_gia = $item['don_gia'] ?? 0;
        $price_total = $quantity * $don_gia;

        if (!empty($item['tuychon'])) {
            foreach ($item['tuychon'] as $tc) {
                $gia_them = $tc['gia_them'] ?? 0;
                $price_total += $quantity * $gia_them;
            }
        }
        $tong_tien += $price_total;
    }

    // ----------------------------
    // 1. TẠO ĐƠN HÀNG
    // ----------------------------
    try {
        $stmt = $db->prepare("
            INSERT INTO DonHang (
                khachhang_id, ten_nguoi_nhan,
                sdt_giao, dia_chi_giao,
                trang_thai, tong_tien, ngay_dat,
                phuong_thuc_thanh_toan
            ) VALUES (?, ?, ?, ?, 'Chờ xác nhận', ?, NOW(), ?)
        ");

        $stmt->execute([
            $khachhang_id,
            $ten_nguoi_nhan,
            $sdt_giao,
            $dia_chi_giao,
            $tong_tien,
            $phuong_thuc_thanh_toan
        ]);

        $donhang_id = $db->lastInsertId();

        if (!$donhang_id) {
            throw new Exception("Không tạo được đơn hàng.");
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Lỗi khi tạo đơn hàng: " . $e->getMessage()]);
        exit;
    }

    // ----------------------------
    // 2. THÊM SẢN PHẨM + TÙY CHỌN
    // ----------------------------
    $items_added = 0;

    try {
        foreach ($data['items'] as $item) {

            $douong_id = $item['douong_id'] ?? null;
            $quantity = $item['quantity'] ?? 1;
            $don_gia = $item['don_gia'] ?? 0;
            $tuychon = $item['tuychon'] ?? [];

            if (!$douong_id) continue;

            // Thêm product
            $stmt = $db->prepare("
                INSERT INTO ChiTietDonHang (donhang_id, douong_id, so_luong, don_gia)
                VALUES (?, ?, ?, ?)
            ");
            $stmt->execute([$donhang_id, $douong_id, $quantity, $don_gia]);

            $chitiet_id = $db->lastInsertId();

            // Thêm tùy chọn
            if (!empty($tuychon)) {
                $stmt2 = $db->prepare("
                    INSERT INTO ChiTietDonHang_TuyChon (chitiet_id, tuychon_id)
                    VALUES (?, ?)
                ");

                foreach ($tuychon as $tc) {
                    if (!empty($tc['tuychon_id'])) {
                        $stmt2->execute([$chitiet_id, $tc['tuychon_id']]);
                    }
                }
            }

            $items_added++;
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Lỗi khi thêm sản phẩm hoặc tùy chọn: " . $e->getMessage()]);
        exit;
    }
    try {
    if ($khachhang_id) {
        // Xóa giỏ hàng của khách đăng nhập
        $stmt = $db->prepare("SELECT giohang_id FROM GioHang WHERE khachhang_id = ?");
        $stmt->execute([$khachhang_id]);
    } else {
        // Xóa giỏ hàng của khách vãng lai dựa trên session
        $session_id = session_id();
        $stmt = $db->prepare("SELECT giohang_id FROM GioHang WHERE session_id = ?");
        $stmt->execute([$session_id]);
    }

    $giohangs = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($giohangs as $gh) {
        $gh_id = $gh['giohang_id'];
        // Xóa chi tiết giỏ hàng
        $stmt2 = $db->prepare("DELETE FROM ChiTietGioHang WHERE giohang_id = ?");
        $stmt2->execute([$gh_id]);
        // Xóa giỏ hàng
        $stmt3 = $db->prepare("DELETE FROM GioHang WHERE giohang_id = ?");
        $stmt3->execute([$gh_id]);
    }

} catch (Exception $e) {
    // Nếu muốn, log lỗi xóa giỏ hàng nhưng không ảnh hưởng đơn hàng
    error_log("Lỗi xóa giỏ hàng: " . $e->getMessage());
}


    http_response_code(201);
    echo json_encode([
        "success" => true,
        "message" => "Đặt hàng thành công!",
        "donhang_id" => $donhang_id
    ]);
    exit;
}

// ------------------------------------------------------------------
// 4. CẬP NHẬT TRẠNG THÁI (PUT) - ADMIN
// ------------------------------------------------------------------
if ($method === 'PUT') {
    $isAdmin = true; // TODO: kiểm tra thực tế
    if (!$isAdmin) {
        http_response_code(403);
        echo json_encode(["success" => false, "message" => "Không có quyền."]);
        exit;
    }

    if (empty($data['donhang_id']) || empty($data['trang_thai'])) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Thiếu donhang_id hoặc trang_thai."]);
        exit;
    }

    if ($order->updateStatus($data['donhang_id'], $data['trang_thai'])) {
        echo json_encode(["success" => true, "message" => "Cập nhật trạng thái thành công."]);
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Cập nhật thất bại."]);
    }
    exit;
}

// ------------------------------------------------------------------
// 5. LẤY TẤT CẢ ĐƠN HÀNG (GET) - ADMIN
// ------------------------------------------------------------------
if ($method === 'GET' && empty($_GET['id']) && empty($_GET['user_id'])) {
    $isAdmin = true; // TODO: kiểm tra thực tế
    if (!$isAdmin) {
        http_response_code(403);
        echo json_encode(["success" => false, "message" => "Không có quyền."]);
        exit;
    }

    $orders = $order->getAllOrders();
    echo json_encode(["success" => true, "orders" => $orders], JSON_UNESCAPED_UNICODE);
    exit;
}

// ------------------------------------------------------------------
// METHOD KHÔNG HỢP LỆ
// ------------------------------------------------------------------
http_response_code(405);
echo json_encode(["success" => false, "message" => "Phương thức không được hỗ trợ."]);
exit;
