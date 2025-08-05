import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Alert,
} from '@mui/material';
import {
  Warning,
  Error,
  Info,
  CheckCircle,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { useWebSocket } from '../contexts/WebSocketContext';

const Alerts = () => {
  const { alerts } = useWebSocket();

  const getAlertIcon = (type) => {
    switch (type) {
      case 'low_stock':
        return <Warning color="warning" />;
      case 'expiry_warning':
        return <Warning color="warning" />;
      case 'expired':
        return <Error color="error" />;
      case 'overstock':
        return <Info color="info" />;
      default:
        return <CheckCircle color="success" />;
    }
  };

  const getAlertColor = (priority) => {
    switch (priority) {
      case 'critical':
        return 'error';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Alerts & Notifications
      </Typography>
      <Typography variant="subtitle1" gutterBottom color="textSecondary">
        Real-time alerts and system notifications
      </Typography>

      {alerts.length === 0 ? (
        <Alert severity="info" sx={{ mt: 2 }}>
          No alerts at the moment. All systems are running normally.
        </Alert>
      ) : (
        <List>
          {alerts.map((alert, index) => (
            <ListItem key={index} sx={{ mb: 1 }}>
              <Card sx={{ width: '100%' }}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <ListItemIcon sx={{ minWidth: 'auto' }}>
                        {getAlertIcon(alert.alert_type)}
                      </ListItemIcon>
                      <Typography variant="h6">
                        {alert.title}
                      </Typography>
                    </Box>
                    <Box display="flex" gap={1}>
                      <Chip
                        label={alert.priority}
                        color={getAlertColor(alert.priority)}
                        size="small"
                      />
                      <Chip
                        label={alert.alert_type}
                        variant="outlined"
                        size="small"
                      />
                    </Box>
                  </Box>
                  <Typography variant="body2" color="textSecondary" mb={1}>
                    {alert.message}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {format(new Date(alert.created_at), 'MMM dd, yyyy HH:mm')}
                  </Typography>
                </CardContent>
              </Card>
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
};

export default Alerts;