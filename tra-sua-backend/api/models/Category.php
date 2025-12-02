<?php
// /models/Category.php
class Category {
    private $conn;
    public function __construct($db) { 
        $this->conn = $db; 
    }

    // Lấy tất cả danh mục
    public function getAll() {
        $stmt = $this->conn->prepare("SELECT danhmuc_id, ten_danhmuc FROM DanhMuc ORDER BY danhmuc_id");
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // Lấy 1 danh mục theo ID
    public function getById($id) {
        $stmt = $this->conn->prepare("SELECT danhmuc_id, ten_danhmuc FROM DanhMuc WHERE danhmuc_id = ?");
        $stmt->execute([$id]);
        return $stmt->fetch(PDO::FETCH_ASSOC); // Trả về 1 bản ghi hoặc false
    }

    // Tạo danh mục mới
    public function create($ten_danhmuc) {
        $stmt = $this->conn->prepare("INSERT INTO DanhMuc (ten_danhmuc) VALUES (?)");
        return $stmt->execute([$ten_danhmuc]);
    }

    // Cập nhật danh mục
    public function update($id, $ten_danhmuc) {
        $stmt = $this->conn->prepare("UPDATE DanhMuc SET ten_danhmuc = ? WHERE danhmuc_id = ?");
        return $stmt->execute([$ten_danhmuc, $id]);
    }

    // Xóa danh mục (nếu cần sau này)
    public function delete($id) {
        $stmt = $this->conn->prepare("DELETE FROM DanhMuc WHERE danhmuc_id = ?");
        return $stmt->execute([$id]);
    }
}
?>