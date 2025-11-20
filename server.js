
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

// Initialize Express and HTTP Server
const app = express();
const server = http.createServer(app);

// Initialize Socket.IO with CORS enabled
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Create '/chat' namespace
const chatNamespace = io.of('/chat');

// Handle connections on /chat
chatNamespace.on('connection', (socket) => {
  console.log(`[Server] New connection to /chat | Socket ID: ${socket.id}`);

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`[Server] Disconnection from /chat | Socket ID: ${socket.id}`);
  });
});

// Start server
const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Socket.IO listening on namespace /chat`);
});
