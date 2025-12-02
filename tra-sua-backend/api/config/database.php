<?php
// /config/database.php

class Database {
    private $host = "localhost";
    private $db_name = "db_trasua"; // <-- THAY TÊN DB CỦA BẠN
    private $username = "root";
    private $password = ""; // <-- THAY MẬT KHẨU CỦA BẠN
    public $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO("mysql:host=" . $this->host . ";dbname=" . $this->db_name, $this->username, $this->password);
            $this->conn->exec("set names utf8mb4");
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        } catch(PDOException $exception) {
            echo "Lỗi kết nối CSDL: " . $exception->getMessage();
        }
        return $this->conn;
    }
}
?>