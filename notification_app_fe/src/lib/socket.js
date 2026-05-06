import { io } from 'socket.io-client';

const DEFAULT_SOCKET_URL = 'http://localhost:3001';

let socketInstance = null;

const getSocketUrl = () => process.env.NEXT_PUBLIC_SOCKET_URL || DEFAULT_SOCKET_URL;

export const ensureSocketServer = async () => {
  try {
    await fetch('/api/socket');
  } catch (error) {
    return undefined;
  }

  return undefined;
};

export const getNotificationSocket = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  if (!socketInstance) {
    socketInstance = io(getSocketUrl(), {
      autoConnect: false,
      transports: ['websocket'],
    });
  }

  return socketInstance;
};

export const destroyNotificationSocket = () => {
  if (!socketInstance) {
    return;
  }

  socketInstance.removeAllListeners();
  socketInstance.disconnect();
  socketInstance = null;
};
