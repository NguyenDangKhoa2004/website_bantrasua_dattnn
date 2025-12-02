<?php
class Cart
{
    private $conn;

    public function __construct($db)
    {
        $this->conn = $db;
    }

    /**
     * Lấy hoặc tạo giỏ hàng
     * Nếu có khachhang_id => user login
     * Nếu không có => dùng session_id cho khách
     */
   public function getOrCreateCartId($user_id, $session_id)
{
    $stmt = null;
    $cartId = null;

    // Ép kiểu đúng
    $user_id = $user_id ? intval($user_id) : null;
    $session_id = $session_id ?: null;

    error_log("DEBUG getOrCreateCartId - user_id: $user_id, session_id: $session_id");

    // Ưu tiên user_id nếu có
    if ($user_id) {
        $stmt = $this->conn->prepare("SELECT giohang_id FROM GioHang WHERE khachhang_id = ?");
        $stmt->execute([$user_id]);
    } 
    // Nếu không có user_id thì dùng session_id
    elseif ($session_id) {
        $stmt = $this->conn->prepare("SELECT giohang_id FROM GioHang WHERE session_id = ?");
        $stmt->execute([$session_id]);
    }

    if ($stmt) {
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row) {
            return $row['giohang_id'];
        }
    }

    // Tạo giỏ hàng mới
    $insertStmt = $this->conn->prepare("INSERT INTO GioHang (khachhang_id, session_id) VALUES (?, ?)");
    $insertStmt->execute([$user_id, $session_id]);
    return $this->conn->lastInsertId();
}
    public function getItems($giohang_id) {
    $stmt = $this->conn->prepare("
        SELECT ct.chitiet_giohang_id, ct.giohang_id, ct.douong_id, d.ten_douong, ct.so_luong, ct.gia_luu_tru
        FROM ChiTietGioHang ct
        JOIN DoUong d ON ct.douong_id = d.douong_id
        WHERE ct.giohang_id = ?
    ");
    $stmt->execute([$giohang_id]);
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}
    public function addToCart($giohang_id, $douong_id, $so_luong, $tuy_chon_ids = [])
{
    try {
        $this->conn->beginTransaction();

        // Chuẩn hóa mảng tùy chọn: ép kiểu int + sắp xếp để so sánh chính xác
        $tuy_chon_ids = array_unique(array_map('intval', $tuy_chon_ids));
        sort($tuy_chon_ids);
        $tuy_chon_key = implode(',', $tuy_chon_ids); // key duy nhất cho bộ tùy chọn

        // === 1. Tìm xem đã có item nào có cùng sản phẩm + cùng tùy chọn chưa ===
        $sql_check = "
            SELECT ct.chitiet_giohang_id
            FROM ChiTietGioHang ct
            LEFT JOIN ChiTietGioHang_TuyChon cto ON ct.chitiet_giohang_id = cto.chitiet_giohang_id
            WHERE ct.giohang_id = ? 
              AND ct.douong_id = ?
            GROUP BY ct.chitiet_giohang_id
            HAVING GROUP_CONCAT(cto.tuychon_id ORDER BY cto.tuychon_id) <=> ?
        ";

        $stmt_check = $this->conn->prepare($sql_check);
        // Dùng <=> để so sánh NULL an toàn (khi không có tùy chọn)
        $stmt_check->execute([$giohang_id, $douong_id, $tuy_chon_key ?: null]);
        $existing_id = $stmt_check->fetchColumn();

        if ($existing_id) {
            // === ĐÃ TỒN TẠI → Cộng dồn số lượng ===
            $stmt_update = $this->conn->prepare("
                UPDATE ChiTietGioHang 
                SET so_luong = so_luong + ? 
                WHERE chitiet_giohang_id = ?
            ");
            $stmt_update->execute([$so_luong, $existing_id]);

            $this->conn->commit();
            return true;
        }

        // === 2. CHƯA TỒN TẠI → Thêm mới hoàn toàn ===
        $stmt_price = $this->conn->prepare("SELECT gia_goc FROM DoUong WHERE douong_id = ?");
        $stmt_price->execute([$douong_id]);
        $gia_goc = $stmt_price->fetchColumn() ?: 0;

        // Tính giá thêm từ tùy chọn
        $gia_them = 0;
        if (!empty($tuy_chon_ids)) {
            $placeholders = str_repeat('?,', count($tuy_chon_ids) - 1) . '?';
            $stmt_opt = $this->conn->prepare("
                SELECT COALESCE(SUM(gia_them), 0) 
                FROM TuyChon 
                WHERE tuychon_id IN ($placeholders)
            ");
            $stmt_opt->execute($tuy_chon_ids);
            $gia_them = $stmt_opt->fetchColumn();
        }

        $gia_luu_tru = $gia_goc + $gia_them;

        // Thêm dòng sản phẩm vào giỏ
        $stmt_add = $this->conn->prepare("
            INSERT INTO ChiTietGioHang 
            (giohang_id, douong_id, so_luong, gia_luu_tru) 
            VALUES (?, ?, ?, ?)
        ");
        $stmt_add->execute([$giohang_id, $douong_id, $so_luong, $gia_luu_tru]);
        $chitiet_giohang_id = $this->conn->lastInsertId();

        // Thêm các tùy chọn đã chọn
        if (!empty($tuy_chon_ids)) {
            $stmt_opt = $this->conn->prepare("
                INSERT INTO ChiTietGioHang_TuyChon 
                (chitiet_giohang_id, tuychon_id) VALUES (?, ?)
            ");
            foreach ($tuy_chon_ids as $id) {
                $stmt_opt->execute([$chitiet_giohang_id, $id]);
            }
        }

        $this->conn->commit();
        return true;

    } catch (PDOException $e) {
        $this->conn->rollBack();
        error_log("addToCart error: " . $e->getMessage() . "\n" . $e->getTraceAsString());
        return false;
    }
}

   public function getCart($giohang_id)
{
    $stmt = $this->conn->prepare("
        SELECT 
            c.chitiet_giohang_id,
            c.douong_id,
            c.so_luong,
            c.gia_luu_tru,
            d.ten_douong,
            d.hinh_anh
        FROM ChiTietGioHang c
        JOIN DoUong d ON c.douong_id = d.douong_id
        WHERE c.giohang_id = ?
    ");
    $stmt->execute([$giohang_id]);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // === LẤY TÙY CHỌN CHO TỪNG ITEM ===
    foreach ($items as &$item) {
        $stmt_opt = $this->conn->prepare("
            SELECT 
                t.tuychon_id,
                t.ten_tuychon,
                t.gia_them,
                nt.ten_nhom
            FROM ChiTietGioHang_TuyChon ctto
            JOIN TuyChon t ON ctto.tuychon_id = t.tuychon_id
            JOIN NhomTuyChon nt ON t.nhom_id = nt.nhom_id
            WHERE ctto.chitiet_giohang_id = ?
            ORDER BY nt.nhom_id
        ");
        $stmt_opt->execute([$item['chitiet_giohang_id']]);
        $item['tuy_chon'] = $stmt_opt->fetchAll(PDO::FETCH_ASSOC);
    }
    unset($item);

    $total = array_sum(array_map(fn($i) => $i['gia_luu_tru'] * $i['so_luong'], $items));

    return [
        'items' => $items,
        'total' => $total
    ];
}

    public function removeFromCart($chitiet_giohang_id)
    {
        $this->conn->beginTransaction();
        try {
            $stmt_options = $this->conn->prepare("DELETE FROM ChiTietGioHang_TuyChon WHERE chitiet_giohang_id = ?");
            $stmt_options->execute([$chitiet_giohang_id]);

            $stmt_item = $this->conn->prepare("DELETE FROM ChiTietGioHang WHERE chitiet_giohang_id = ?");
            $stmt_item->execute([$chitiet_giohang_id]);
            $rows_affected = $stmt_item->rowCount();

            $this->conn->commit();
            return $rows_affected;
        } catch (PDOException $e) {
            $this->conn->rollBack();
            return "Lỗi CSDL khi xóa: " . $e->getMessage();
        }
    }

    public function updateCartQuantity($chitiet_giohang_id, $new_so_luong)
    {
        if ($new_so_luong <= 0) {
            return $this->removeFromCart($chitiet_giohang_id);
        }

        $query = "UPDATE ChiTietGioHang SET so_luong = ? WHERE chitiet_giohang_id = ?";
        try {
            $stmt = $this->conn->prepare($query);
            $stmt->execute([$new_so_luong, $chitiet_giohang_id]);
            return $stmt->rowCount();
        } catch (PDOException $e) {
            return "Lỗi CSDL khi cập nhật số lượng: " . $e->getMessage();
        }
    }
}
