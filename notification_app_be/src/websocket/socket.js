import { Server } from 'socket.io';

import { logSocketEvent } from '@/middleware/logger';

export const ensureSocketServer = (res) => {
  const httpServer = res.socket.server;

  if (httpServer.io) {
    return httpServer.io;
  }

  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    },
  });

  io.on('connection', (socket) => {
    logSocketEvent({
      event: 'connection',
      socketId: socket.id,
      payload: { connected: true },
    });

    socket.on('notification:subscribe', (payload) => {
      logSocketEvent({
        event: 'notification:subscribe',
        socketId: socket.id,
        payload,
      });
    });

    socket.on('disconnect', (reason) => {
      logSocketEvent({
        event: 'disconnect',
        socketId: socket.id,
        payload: { reason },
      });
    });
  });

  httpServer.io = io;
  return io;
};

export const emitNotification = (io, notification) => {
  if (!io) {
    return;
  }

  io.emit('notification:new', notification);

  logSocketEvent({
    event: 'notification:new',
    payload: {
      notificationId: notification.id,
      type: notification.type,
    },
  });
};
