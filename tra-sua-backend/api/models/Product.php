<?php
// /models/Product.php

class Product
{
    private $conn;

    public function __construct($db)
    {
        $this->conn = $db;
    }

    // Tìm kiếm sản phẩm
    public function search($danhmuc_id, $keyword, $min_price, $max_price)
    {
        $query = "SELECT d.douong_id, d.ten_douong, d.gia_goc, d.hinh_anh, d.danhmuc_id, dm.ten_danhmuc
                  FROM DoUong d
                  JOIN DanhMuc dm ON d.danhmuc_id = dm.danhmuc_id
                  WHERE d.trang_thai = 1";

        $params = [];

        if (!empty($danhmuc_id)) {
            $query .= " AND d.danhmuc_id = ?";
            $params[] = $danhmuc_id;
        }
        if (!empty($keyword)) {
            $query .= " AND d.ten_douong LIKE ?";
            $params[] = "%" . $keyword . "%";
        }
        if (!empty($min_price)) {
            $query .= " AND d.gia_goc >= ?";
            $params[] = $min_price;
        }
        if (!empty($max_price)) {
            $query .= " AND d.gia_goc <= ?";
            $params[] = $max_price;
        }

        try {
            $stmt = $this->conn->prepare($query);
            $stmt->execute($params);
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            return ["error" => $e->getMessage()];
        }
    }

    // Lấy chi tiết 1 sản phẩm kèm nhóm tùy chọn
    public function getDetails($id)
{
    try {
        // 1. Lấy thông tin sản phẩm + tên danh mục
        $stmt = $this->conn->prepare("
            SELECT d.*, dm.ten_danhmuc
            FROM DoUong d
            LEFT JOIN DanhMuc dm ON d.danhmuc_id = dm.danhmuc_id
            WHERE d.douong_id = ?
        ");
        $stmt->execute([$id]);
        $product = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$product) return null;

        // 2. Lấy các nhóm tùy chọn (NhomTuyChon)
        $stmt_groups = $this->conn->prepare("
            SELECT nt.nhom_id, nt.ten_nhom, nt.loai_chon
            FROM NhomTuyChon nt
            JOIN douong_nhomtuychon dnt ON nt.nhom_id = dnt.nhom_id
            WHERE dnt.douong_id = ?
        ");
        $stmt_groups->execute([$id]);

        $product['nhom_tuy_chon'] = [];

        while ($group = $stmt_groups->fetch(PDO::FETCH_ASSOC)) {
            // 3. Lấy tất cả tùy chọn con (TuyChon) của nhóm
            $stmt_options = $this->conn->prepare("
                SELECT t.tuychon_id, t.ten_tuychon, t.gia_them
                FROM TuyChon t
                WHERE t.nhom_id = ?
            ");
            $stmt_options->execute([$group['nhom_id']]);
            $group['tuy_chon'] = $stmt_options->fetchAll(PDO::FETCH_ASSOC);

            $product['nhom_tuy_chon'][] = $group;
        }

        return $product;
    } catch (PDOException $e) {
        return ["error" => $e->getMessage()];
    }
}


    // Thêm sản phẩm mới
    public function create($data)
    {
        // Kiểm tra bắt buộc
        $required_fields = ['ten_douong', 'gia_goc', 'danhmuc_id'];
        $missing_fields = [];
        $validation_errors = [];

        foreach ($required_fields as $field) {
            if (empty($data[$field])) $missing_fields[] = $field;
        }

        if (!empty($data['gia_goc']) && !is_numeric($data['gia_goc'])) {
            $validation_errors[] = 'Gia_goc phải là số.';
        }
        if (!empty($data['danhmuc_id']) && !is_numeric($data['danhmuc_id'])) {
            $validation_errors[] = 'Danhmuc_id phải là số nguyên.';
        }

        if (!empty($missing_fields) || !empty($validation_errors)) {
            return [
                "error_type" => "validation_error",
                "missing" => $missing_fields,
                "validation" => $validation_errors,
                "message" => "Lỗi kiểm tra dữ liệu đầu vào."
            ];
        }

        try {
            // Thêm sản phẩm
            $query = "INSERT INTO DoUong (ten_douong, mota, gia_goc, hinh_anh, danhmuc_id, trang_thai)
                      VALUES (:ten_douong, :mota, :gia_goc, :hinh_anh, :danhmuc_id, 1)";
            $stmt = $this->conn->prepare($query);
            $stmt->bindValue(':ten_douong', $data['ten_douong']);
            $stmt->bindValue(':mota', $data['mota'] ?? null);
            $stmt->bindValue(':gia_goc', (float)$data['gia_goc']);
            $stmt->bindValue(':hinh_anh', $data['hinh_anh'] ?? null);
            $stmt->bindValue(':danhmuc_id', (int)$data['danhmuc_id']);
            $stmt->execute();

            $douong_id = $this->conn->lastInsertId();

            // Xử lý options
            if (!empty($data['options'])) {
                $options = json_decode($data['options'], true);
                if ($options && is_array($options)) {
                    $stmt_opt = $this->conn->prepare(
                        "INSERT INTO douong_nhomtuychon (douong_id, nhom_id) VALUES (?, ?)"
                    );
                    foreach ($options as $group_id => $tuychon_ids) {
                        $stmt_opt->execute([$douong_id, $group_id]);
                    }
                }
            }

            return $douong_id;
        } catch (PDOException $e) {
            return [
                "error_type" => "db_exception",
                "message" => $e->getMessage()
            ];
        }
    }

    // Cập nhật sản phẩm
    public function update($id, $data)
    {
        if (empty($id) || empty($data)) return "Thiếu ID hoặc dữ liệu cập nhật.";

        $set_clause = [];
        $params = [];
        $fields = ['ten_douong', 'mota', 'gia_goc', 'hinh_anh', 'danhmuc_id', 'trang_thai'];

        foreach ($fields as $field) {
            if (isset($data[$field])) {
                $set_clause[] = "$field = :$field";
                if ($field == 'gia_goc') $params[":$field"] = (float)$data[$field];
                else if ($field == 'danhmuc_id' || $field == 'trang_thai') $params[":$field"] = (int)$data[$field];
                else $params[":$field"] = $data[$field];
            }
        }

        if (empty($set_clause)) return 0;

        $params[':douong_id'] = $id;
        $query = "UPDATE DoUong SET " . implode(", ", $set_clause) . " WHERE douong_id = :douong_id";

        try {
            $stmt = $this->conn->prepare($query);
            $stmt->execute($params);

            // Cập nhật options
            if (!empty($data['options'])) {
                $options = json_decode($data['options'], true);
                if ($options && is_array($options)) {
                    // Xóa liên kết cũ
                    $this->conn->prepare("DELETE FROM douong_nhomtuychon WHERE douong_id = ?")->execute([$id]);

                    $stmt_opt = $this->conn->prepare(
                        "INSERT INTO douong_nhomtuychon (douong_id, nhom_id) VALUES (?, ?)"
                    );
                    foreach ($options as $group_id => $tuychon_ids) {
                        $stmt_opt->execute([$id, $group_id]);
                    }
                }
            }

            return $stmt->rowCount();
        } catch (PDOException $e) {
            return "Lỗi CSDL: " . $e->getMessage();
        }
    }

    // Xóa sản phẩm (xóa mềm)
    public function delete($id)
    {
        $query = "UPDATE DoUong SET trang_thai = 0 WHERE douong_id = ?";
        try {
            $stmt = $this->conn->prepare($query);
            $stmt->execute([$id]);
            return $stmt->rowCount() > 0 ? true : "Không tìm thấy sản phẩm (ID: $id).";
        } catch (PDOException $e) {
            return "Lỗi CSDL: " . $e->getMessage();
        }
    }
    public function getRandomProducts($limit = 5)
    {
        $stmt = $this->conn->prepare("
            SELECT * FROM DoUong
            ORDER BY RAND()
            LIMIT ?
        ");
        $stmt->bindValue(1, (int)$limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
?>
