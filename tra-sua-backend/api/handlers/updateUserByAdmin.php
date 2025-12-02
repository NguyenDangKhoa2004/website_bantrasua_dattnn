<?php
// Bắt buộc admin và phải là superadmin (quyen = 1)
if (!isset($_SESSION['admin_loggedin']) || $_SESSION['admin_loggedin'] !== true || ($_SESSION['admin_quyen'] ?? 0) != 1) {
    http_response_code(403);
    echo json_encode(["success" => false, "message" => "Bạn không có quyền"]);
    exit();
}

if (empty($data->user_id)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Thiếu user_id"]);
    exit();
}

$userId = intval($data->user_id);

// Admin không được đổi mật khẩu
if (!empty($data->newPassword) || !empty($data->currentPassword)) {
    http_response_code(403);
    echo json_encode([
        "success" => false,
        "message" => "Admin không được đổi mật khẩu người dùng"
    ]);
    exit();
}

// Cập nhật thông tin
$update = $user->updateProfile(
    $userId,
    $data->username ?? null,
    $data->phone ?? null,
    $data->address ?? null,
    null // Không đổi mật khẩu
);

if ($update) {
    echo json_encode(["success" => true, "message" => "Admin cập nhật thành công"]);
} else {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Cập nhật thất bại"]);
}
exit();
