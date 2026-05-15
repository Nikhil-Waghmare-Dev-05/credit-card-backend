const socketIo = require('socket.io');

let io;

const initSocket = (server) => {
  io = socketIo(server, {
    cors: {
      origin: '*', // In production, restrict this
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    socket.on('join_room', (room) => {
      socket.join(room);
      console.log(`User joined room: ${room}`);
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected');
    });
  });

  return io;
};

const getIo = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};

const emitNewTransaction = (transaction) => {
  if (io) {
    io.emit('new_transaction', transaction);
  }
};

const emitAlert = (alert) => {
  if (io) {
    io.emit('new_alert', alert);
  }
};

module.exports = { initSocket, getIo, emitNewTransaction, emitAlert };
