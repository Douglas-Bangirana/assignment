<?php
require_once 'includes/auth.php';

if (isLoggedIn()) {
    $user = getCurrentUser();
    logActivity('user_logout', ['email' => $user['email']]);
}

logout();
?>