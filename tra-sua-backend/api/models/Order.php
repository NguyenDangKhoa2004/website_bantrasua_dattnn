<?php
// models/Order.php

class Order
{
    private $conn;

    public function __construct($db)
    {
        $this->conn = $db;
    }

    /**
     * Đặt hàng
     * @param int|null $khachhang_id - NULL nếu khách vãng lai
     * @param string $ten_nguoi_nhan
     * @param string $dia_chi_giao
     * @param string $sdt_giao
     * @param string $phuong_thuc_thanh_toan - Ví dụ: "Tiền mặt", "MoMo", "ZaloPay"
     * @return array|string - Trả về mảng ['success'=>true, 'donhang_id'=>...] hoặc chuỗi lỗi
     */
    public function placeOrder($giohang_id, $khachhang_id, $ten_nguoi_nhan, $dia_chi_giao, $sdt_giao, $phuong_thuc_thanh_toan = 'Tiền mặt')
    {
        $cart = new Cart($this->conn);
        $cartData = $cart->getCart($giohang_id);

        if (empty($cartData['items'])) {
            return "Giỏ hàng rỗng.";
        }

        $tong_tien = $cartData['total'];

        $this->conn->beginTransaction();
        try {
            // 1. Tạo đơn hàng
            $stmt = $this->conn->prepare("
            INSERT INTO DonHang 
            (khachhang_id, tong_tien, ten_nguoi_nhan, dia_chi_giao, sdt_giao, phuong_thuc_thanh_toan, trang_thai)
            VALUES (?, ?, ?, ?, ?, ?, 'Chờ xác nhận')
        ");
            $stmt->execute([$khachhang_id, $tong_tien, $ten_nguoi_nhan, $dia_chi_giao, $sdt_giao, $phuong_thuc_thanh_toan]);
            $donhang_id = $this->conn->lastInsertId();

            // 2. Chuyển chi tiết giỏ → chi tiết đơn + lưu tùy chọn
            $stmt_detail = $this->conn->prepare("
            INSERT INTO ChiTietDonHang (donhang_id, douong_id, so_luong, don_gia)
            VALUES (?, ?, ?, ?)
        ");

            foreach ($cartData['items'] as $item) {
                $stmt_detail->execute([
                    $donhang_id,
                    $item['douong_id'],
                    $item['so_luong'],
                    $item['gia_luu_tru']
                ]);
                $chitiet_donhang_id = $this->conn->lastInsertId();

                // Lưu tùy chọn vào đơn hàng
                if (!empty($item['chitiet_giohang_id'])) {
                    $stmt_opt = $this->conn->prepare("
                    INSERT INTO ChiTietDonHang_TuyChon (chitiet_donhang_id, tuychon_id)
                    SELECT ?, tuychon_id 
                    FROM ChiTietGioHang_TuyChon 
                    WHERE chitiet_giohang_id = ?
                ");
                    $stmt_opt->execute([$chitiet_donhang_id, $item['chitiet_giohang_id']]);
                }
            }

            $this->conn->prepare("DELETE FROM ChiTietGioHang WHERE giohang_id = ?")
                ->execute([$giohang_id]);


            if ($khachhang_id === null) {
                // Xóa giỏ của guest
                $stmt = $this->conn->prepare("DELETE FROM GioHang WHERE session_id = ?");
                $stmt->execute([session_id()]);
            } else {
                // Xóa giỏ của user
                $stmt = $this->conn->prepare("DELETE FROM GioHang WHERE giohang_id = ?");
                $stmt->execute([$giohang_id]);
            }


            $this->conn->commit();
            return ["success" => true, "donhang_id" => $donhang_id];
        } catch (Exception $e) {
            $this->conn->rollBack();
            error_log("Order Error: " . $e->getMessage());
            return $e->getMessage();
        }
    }
    /**
     * Lấy tất cả đơn hàng (dành cho admin)
     */
    public function getAllOrders()
    {
        $stmt = $this->conn->prepare("
            SELECT * FROM DonHang 
            ORDER BY ngay_dat DESC
        ");
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Cập nhật trạng thái đơn hàng
     */
    public function updateStatus($donhang_id, $trang_thai)
    {
        $stmt = $this->conn->prepare("
            UPDATE DonHang SET trang_thai = ? WHERE donhang_id = ?
        ");
        return $stmt->execute([$trang_thai, $donhang_id]);
    }

    /**
     * Lấy chi tiết đơn hàng theo ID (kèm phương thức thanh toán)
     */
    public function getOrderById($donhang_id)
    {
        $stmt = $this->conn->prepare("
            SELECT dh.*, kh.tenkh, kh.email, kh.dienthoai, kh.diachi
            FROM DonHang dh
            LEFT JOIN KhachHang kh ON dh.khachhang_id = kh.khachhang_id
            WHERE dh.donhang_id = ?
            LIMIT 1
        ");
        $stmt->execute([$donhang_id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }


    public function clearCart($user_id)
    {
        $stmt = $this->conn->prepare("DELETE FROM GioHang WHERE khachhang_id = ?");
        return $stmt->execute([$user_id]);
    }
}
