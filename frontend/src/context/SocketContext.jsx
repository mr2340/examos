import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  return useContext(SocketContext);
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { token, user } = useAuth();

  useEffect(() => {
    let newSocket;
    if (token && user) {
      // Connect to the backend server
      newSocket = io('http://127.0.0.1:5000', {
        auth: {
          token
        }
      });

      newSocket.on('connect', () => {
        console.log('🔌 Connected to WebSocket Server as', user.name);
      });

      newSocket.on('connect_error', (err) => {
        console.error('WebSocket connection error:', err.message);
      });

      setSocket(newSocket);
    }

    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, [token, user]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};
