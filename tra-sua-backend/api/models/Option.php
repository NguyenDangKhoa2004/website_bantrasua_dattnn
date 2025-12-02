<?php
// /models/Option.php

class Option {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Lấy tất cả nhóm tùy chọn
    public function getAll() {
        try {
            $stmt = $this->conn->query("SELECT * FROM NhomTuyChon");
            $groups = $stmt->fetchAll(PDO::FETCH_ASSOC);

            // Lấy các tùy chọn con cho mỗi nhóm
            foreach ($groups as &$group) {
                $stmtOpt = $this->conn->prepare("SELECT * FROM TuyChon WHERE nhom_id = ?");
                $stmtOpt->execute([$group['nhom_id']]);
                $group['tuy_chon'] = $stmtOpt->fetchAll(PDO::FETCH_ASSOC);
            }

            return $groups;

        } catch (PDOException $e) {
            return ["error" => $e->getMessage()];
        }
    }

    // Lấy 1 nhóm theo ID
    public function get($id) {
        try {
            $stmt = $this->conn->prepare("SELECT * FROM NhomTuyChon WHERE nhom_id = ?");
            $stmt->execute([$id]);
            $group = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$group) return null;

            $stmtOpt = $this->conn->prepare("SELECT * FROM TuyChon WHERE nhom_id = ?");
            $stmtOpt->execute([$id]);
            $group['tuy_chon'] = $stmtOpt->fetchAll(PDO::FETCH_ASSOC);

            return $group;

        } catch (PDOException $e) {
            return ["error" => $e->getMessage()];
        }
    }

    // Tạo nhóm mới
    public function create($data) {
        if (empty($data['ten_nhom']) || empty($data['loai_chon'])) {
            return ["error" => "ten_nhom và loai_chon là bắt buộc."];
        }

        try {
            $stmt = $this->conn->prepare("INSERT INTO NhomTuyChon (ten_nhom, loai_chon) VALUES (?, ?)");
            $stmt->execute([$data['ten_nhom'], $data['loai_chon']]);
            $group_id = $this->conn->lastInsertId();

            // Thêm tùy chọn nếu có
            if (!empty($data['tuy_chon']) && is_array($data['tuy_chon'])) {
                foreach ($data['tuy_chon'] as $option) {
                    $stmtOpt = $this->conn->prepare("INSERT INTO TuyChon (nhom_id, ten_tuy_chon) VALUES (?, ?)");
                    $stmtOpt->execute([$group_id, $option['ten_tuy_chon']]);
                }
            }

            return $group_id;

        } catch (PDOException $e) {
            return ["error" => $e->getMessage()];
        }
    }

    // Cập nhật nhóm
    public function update($id, $data) {
        if (empty($id)) return ["error" => "ID không hợp lệ"];

        $fields = [];
        $params = [];

        if (isset($data['ten_nhom'])) {
            $fields[] = "ten_nhom = ?";
            $params[] = $data['ten_nhom'];
        }
        if (isset($data['loai_chon'])) {
            $fields[] = "loai_chon = ?";
            $params[] = $data['loai_chon'];
        }

        if (empty($fields)) return ["error" => "Không có gì để cập nhật."];

        $params[] = $id;

        try {
            $stmt = $this->conn->prepare("UPDATE NhomTuyChon SET " . implode(", ", $fields) . " WHERE nhom_id = ?");
            $stmt->execute($params);

            // Cập nhật tùy chọn: xóa hết rồi thêm lại
            if (isset($data['tuy_chon']) && is_array($data['tuy_chon'])) {
                $this->conn->prepare("DELETE FROM TuyChon WHERE nhom_id = ?")->execute([$id]);
                foreach ($data['tuy_chon'] as $option) {
                    $stmtOpt = $this->conn->prepare("INSERT INTO TuyChon (nhom_id, ten_tuy_chon) VALUES (?, ?)");
                    $stmtOpt->execute([$id, $option['ten_tuy_chon']]);
                }
            }

            return true;

        } catch (PDOException $e) {
            return ["error" => $e->getMessage()];
        }
    }

    // Xóa nhóm (xóa mềm)
    public function delete($id) {
        try {
            $stmt = $this->conn->prepare("DELETE FROM TuyChon WHERE nhom_id = ?");
            $stmt->execute([$id]);

            $stmt = $this->conn->prepare("DELETE FROM NhomTuyChon WHERE nhom_id = ?");
            $stmt->execute([$id]);

            return true;

        } catch (PDOException $e) {
            return ["error" => $e->getMessage()];
        }
    }
}
?>
