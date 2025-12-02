<?php
class Admin {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Đăng nhập admin
    public function login($username, $matkhau) {
        $query = "SELECT * FROM Admin WHERE username = ? LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$username]);

        if ($stmt->rowCount() == 0) {
            return false;
        }

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        if (password_verify($matkhau, $row['matkhau'])) {
            return $row; // Trả về thông tin admin
        }

        return false;
    }

    // Tạo admin mới
    public function register($username, $matkhau, $hoten, $quyen) {
        // Username tồn tại?
        $stmt = $this->conn->prepare("SELECT username FROM Admin WHERE username = ?");
        $stmt->execute([$username]);

        if ($stmt->rowCount() > 0) {
            return "Username đã tồn tại.";
        }

        // Mã hoá mật khẩu
        $hash = password_hash($matkhau, PASSWORD_BCRYPT);

        // Insert user mới
        $query = "INSERT INTO Admin (username, matkhau, hoten, quyen) VALUES (?,?,?,?)";
        $stmt = $this->conn->prepare($query);

        if ($stmt->execute([$username, $hash, $hoten, $quyen])) {
            return true;
        }

        return "Lỗi không xác định khi tạo admin.";
    }
}
