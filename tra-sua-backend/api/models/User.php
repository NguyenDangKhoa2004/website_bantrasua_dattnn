<?php
// /models/User.php

class User {
    private $conn;
    private $table_name = "KhachHang";

    public function __construct($db) {
        $this->conn = $db;
    }
public function getAllUsers() {
    $stmt = $this->conn->prepare("
        SELECT khachhang_id, email, tenkh, dienthoai, diachi
        FROM " . $this->table_name . "
        ORDER BY khachhang_id DESC
    ");
    $stmt->execute();
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

    // Đăng ký khách hàng mới
    public function register($email, $matkhau, $tenkh, $dienthoai, $diachi) {
        try {
            // Hash mật khẩu
            $password_hash = password_hash($matkhau, PASSWORD_BCRYPT);

            $query = "INSERT INTO " . $this->table_name . "
                      SET email = ?, matkhau = ?, tenkh = ?, dienthoai = ?, diachi = ?";
            
            $stmt = $this->conn->prepare($query);
            $stmt->execute([$email, $password_hash, $tenkh, $dienthoai, $diachi]);
            return true;
        } catch (PDOException $e) {
            // Kiểm tra lỗi email trùng
            if ($e->errorInfo[1] == 1062) { 
                return "Email đã tồn tại.";
            }
            return $e->getMessage();
        }
    }

    // Đăng nhập khách hàng
    public function login($email, $matkhau) {
        try {
            $query = "SELECT * FROM " . $this->table_name . " WHERE email = ? LIMIT 1";
            $stmt = $this->conn->prepare($query);
            $stmt->execute([$email]);

            if ($stmt->rowCount() > 0) {
                $row = $stmt->fetch(PDO::FETCH_ASSOC);
                // Xác thực mật khẩu
                if (password_verify($matkhau, $row['matkhau'])) {
                    unset($row['matkhau']); // Xóa mật khẩu khỏi kết quả trả về
                    return $row;
                }
            }
            return false; // Sai email hoặc mật khẩu
        } catch (PDOException $e) {
            return $e->getMessage();
        }
    }

    public function getProfile($user_id) {
        $stmt = $this->conn->prepare("SELECT khachhang_id, email, tenkh, dienthoai, diachi FROM " . $this->table_name . " WHERE khachhang_id = ? LIMIT 1");
        $stmt->execute([$user_id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // Cập nhật thông tin người dùng
    public function updateProfile($user_id, $username, $phone, $address, $newPassword = null) {
        if ($newPassword) {
            $password_hash = password_hash($newPassword, PASSWORD_BCRYPT);
            $stmt = $this->conn->prepare("UPDATE " . $this->table_name . " SET tenkh = ?, dienthoai = ?, diachi = ?, matkhau = ? WHERE khachhang_id = ?");
            return $stmt->execute([$username, $phone, $address, $password_hash, $user_id]);
        } else {
            $stmt = $this->conn->prepare("UPDATE " . $this->table_name . " SET tenkh = ?, dienthoai = ?, diachi = ? WHERE khachhang_id = ?");
            return $stmt->execute([$username, $phone, $address, $user_id]);
        }
    }
}
?>