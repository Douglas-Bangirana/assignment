import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from './AuthContext';

const WebSocketContext = createContext();

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};

export const WebSocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = () => {
    if (!user) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${wsProtocol}//${window.location.host}/api/ws/connect?token=${token}`;

    const newSocket = new WebSocket(wsUrl);

    newSocket.onopen = () => {
      console.log('WebSocket connected');
      setConnected(true);
      setSocket(newSocket);
      reconnectAttemptsRef.current = 0;
      
      // Send ping every 30 seconds to keep connection alive
      const pingInterval = setInterval(() => {
        if (newSocket.readyState === WebSocket.OPEN) {
          newSocket.send(JSON.stringify({ type: 'ping' }));
        } else {
          clearInterval(pingInterval);
        }
      }, 30000);
    };

    newSocket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        handleMessage(data);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    newSocket.onclose = (event) => {
      console.log('WebSocket disconnected:', event.code, event.reason);
      setConnected(false);
      setSocket(null);

      // Attempt to reconnect if not a deliberate close
      if (event.code !== 1000 && reconnectAttemptsRef.current < maxReconnectAttempts) {
        const delay = Math.pow(2, reconnectAttemptsRef.current) * 1000; // Exponential backoff
        reconnectTimeoutRef.current = setTimeout(() => {
          reconnectAttemptsRef.current++;
          connect();
        }, delay);
      }
    };

    newSocket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  };

  const disconnect = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (socket) {
      socket.close(1000, 'Deliberate disconnect');
    }
  };

  const handleMessage = (data) => {
    switch (data.type) {
      case 'connection_established':
        console.log('WebSocket connection established:', data.message);
        break;

      case 'inventory_update':
        // Broadcast inventory update to components
        window.dispatchEvent(new CustomEvent('inventoryUpdate', { detail: data.data }));
        break;

      case 'alert':
        const alert = data.data;
        setAlerts(prev => [alert, ...prev.slice(0, 49)]); // Keep last 50 alerts
        
        // Show toast notification based on priority
        const message = `${alert.title}: ${alert.message}`;
        switch (alert.priority) {
          case 'critical':
            toast.error(message, { autoClose: false });
            break;
          case 'high':
            toast.warning(message, { autoClose: 8000 });
            break;
          case 'medium':
            toast.info(message);
            break;
          case 'low':
            toast.success(message);
            break;
          default:
            toast.info(message);
        }
        break;

      case 'transaction':
        // Broadcast transaction update to components
        window.dispatchEvent(new CustomEvent('transactionUpdate', { detail: data.data }));
        break;

      case 'pong':
        // Handle ping response
        break;

      default:
        console.log('Unknown WebSocket message type:', data.type);
    }
  };

  useEffect(() => {
    if (user) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [user]);

  const value = {
    socket,
    connected,
    alerts,
    connect,
    disconnect,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};