import React from 'react';
import {
  Box,
  Typography,
  Alert,
} from '@mui/material';

const Branches = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Branch Management
      </Typography>
      <Typography variant="subtitle1" gutterBottom color="textSecondary">
        Manage company branches and locations
      </Typography>

      <Alert severity="info" sx={{ mt: 2 }}>
        Branch management functionality is available through the backend API. This page can be implemented with branch CRUD operations, location management, and branch-specific settings.
      </Alert>
    </Box>
  );
};

export default Branches;