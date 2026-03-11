/**
 * src/hooks/useWebSocket.js
 * Custom hook for authenticated WebSocket connection.
 */

import { useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';

export const useWebSocket = (onMessage) => {
  const ws = useRef(null);
  const { token } = useAuthStore();

  const connect = useCallback(() => {
    if (!token) return;
    const url = `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws?token=${token}`;
    ws.current = new WebSocket(url);

    ws.current.onopen = () => console.log('WebSocket connected');
    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage?.(data);
      } catch { /* ignore */ }
    };
    ws.current.onclose = () => {
      // Reconnect after 3 seconds
      setTimeout(connect, 3000);
    };
    ws.current.onerror = (err) => console.error('WebSocket error:', err);
  }, [token, onMessage]);

  useEffect(() => {
    connect();
    return () => { ws.current?.close(); };
  }, [connect]);

  const send = useCallback((data) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(data));
    }
  }, []);

  return { send };
};
