<?php

$allowed_origins = [
    "http://localhost:5173",
    "http://localhost:5174"
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowed_origins)) {
    header("Access-Control-Allow-Origin: $origin");
}
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS"); 
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

include_once 'config/database.php';
include_once 'models/Option.php';

$database = new Database();
$db = $database->getConnection();
$option = new Option($db);

$method = $_SERVER['REQUEST_METHOD'];
$input_data = json_decode(file_get_contents("php://input"), true);

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $result = $option->get((int)$_GET['id']);
        } else {
            $result = $option->getAll();
        }
        echo json_encode($result);
        break;

    case 'POST':
        $id = $_GET['id'] ?? null;
        if ($id) {
            $result = $option->update((int)$id, $input_data);
        } else {
            $result = $option->create($input_data);
        }
        echo json_encode($result);
        break;

    case 'DELETE':
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(["error" => "Thiếu ID"]);
            break;
        }
        $result = $option->delete((int)$_GET['id']);
        echo json_encode($result);
        break;

    default:
        http_response_code(405);
        echo json_encode(["error" => "Phương thức không được hỗ trợ"]);
        break;
}
?>
