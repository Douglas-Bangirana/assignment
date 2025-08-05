import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Alert,
} from '@mui/material';

const Reports = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Reports & Analytics
      </Typography>
      <Typography variant="subtitle1" gutterBottom color="textSecondary">
        Comprehensive reporting and business intelligence
      </Typography>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12}>
          <Alert severity="info">
            Reports functionality is available in the Dashboard. This page can be expanded with additional detailed reports, charts, and analytics as needed.
          </Alert>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Inventory Reports
              </Typography>
              <Typography variant="body2" color="textSecondary">
                • Stock levels by product and branch<br/>
                • Low stock alerts<br/>
                • Expiry reports<br/>
                • Inventory valuation
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Transaction Reports
              </Typography>
              <Typography variant="body2" color="textSecondary">
                • Sales analytics<br/>
                • Purchase history<br/>
                • Transfer tracking<br/>
                • User activity logs
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Reports;