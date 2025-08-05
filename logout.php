<?php
require_once 'includes/auth.php';

// Log the logout activity
if (isLoggedIn()) {
    logActivity($_SESSION['user_id'], 'logout', 'User logged out');
}

// Perform logout
logout();
?>