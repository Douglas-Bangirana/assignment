import React from 'react';
import {
  Box,
  Typography,
  Alert,
} from '@mui/material';

const Users = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        User Management
      </Typography>
      <Typography variant="subtitle1" gutterBottom color="textSecondary">
        Manage system users and their permissions
      </Typography>

      <Alert severity="info" sx={{ mt: 2 }}>
        User management functionality is available through the backend API. This page can be implemented with user CRUD operations, role management, and access control features.
      </Alert>
    </Box>
  );
};

export default Users;