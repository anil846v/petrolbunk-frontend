/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const [isConnected, setIsConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    // Derive socket base URL from API base URL
    const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';
    const socketUrl = apiBase.replace(/\/api\/v1\/?$/, '');

    // Initialize Socket.io connection with safe fallback
    const socket = io(socketUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 15,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('⚡ [Socket.io] Connected to Petrol Bunk Real-Time Server (id: ' + socket.id + ')');
      setIsConnected(true);
    });

    socket.on('disconnect', (reason) => {
      console.log('⚠️ [Socket.io] Disconnected:', reason);
      setIsConnected(false);
    });

    socket.on('connect_error', (err) => {
      console.warn('⚠️ [Socket.io] Connection error (falling back to polling):', err.message);
      setIsConnected(false);
    });

    // Capture broadcast events
    const handleShiftSaved = (data) => setLastEvent({ type: 'SHIFT_SAVED', data });
    const handleShiftDeleted = (data) => setLastEvent({ type: 'SHIFT_DELETED', data });
    const handleTxnCreated = (data) => setLastEvent({ type: 'TRANSACTION_CREATED', data });
    const handleTxnUpdated = (data) => setLastEvent({ type: 'TRANSACTION_UPDATED', data });
    const handleTxnDeleted = (data) => setLastEvent({ type: 'TRANSACTION_DELETED', data });
    const handleLoanTxnCreated = (data) => setLastEvent({ type: 'LOAN_TRANSACTION_CREATED', data });
    const handleReportReady = (data) => setLastEvent({ type: 'REPORT_READY', data });

    socket.on('SHIFT_SAVED', handleShiftSaved);
    socket.on('SHIFT_DELETED', handleShiftDeleted);
    socket.on('TRANSACTION_CREATED', handleTxnCreated);
    socket.on('TRANSACTION_UPDATED', handleTxnUpdated);
    socket.on('TRANSACTION_DELETED', handleTxnDeleted);
    socket.on('LOAN_TRANSACTION_CREATED', handleLoanTxnCreated);
    socket.on('REPORT_READY', handleReportReady);

    return () => {
      socket.off('SHIFT_SAVED', handleShiftSaved);
      socket.off('SHIFT_DELETED', handleShiftDeleted);
      socket.off('TRANSACTION_CREATED', handleTxnCreated);
      socket.off('TRANSACTION_UPDATED', handleTxnUpdated);
      socket.off('TRANSACTION_DELETED', handleTxnDeleted);
      socket.off('LOAN_TRANSACTION_CREATED', handleLoanTxnCreated);
      socket.off('REPORT_READY', handleReportReady);
      socket.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, isConnected, lastEvent }}>
      {children}
    </SocketContext.Provider>
  );
}

/**
 * Hook to consume the live Socket.io connection and events
 */
export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    return { socket: null, isConnected: false, lastEvent: null };
  }
  return context;
};
