import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import fs from 'fs';

function logMessageToFile(message) {
  const line = `${message.time.toLocaleTimeString()}\t${message.user}\t${message.message}`;
  fs.appendFile('chat.log', line + '\n', (err) => {
    if(err) {
      console.error('Failed to log message:', err);
    }
  });
}

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  },
  serveClient: false,
});

io.on("connection", async (socket) => {
  const username = socket.handshake.auth.user;

  const joinMessage = { user: "SYSTEM", message: `${username} has joined the chat`, time: new Date() };
  io.emit("message", joinMessage);
  logMessageToFile(joinMessage);

  socket.emit("message", { user: "SYSTEM", message: "Welcome to THE chat room! Please follow the rules and be respectful to others. Enjoy :)" , time: new Date()});

  socket.on("message", (message) => {
    const messageObject = { user: username, message: message, time: new Date() };
    io.emit("message", messageObject);
    logMessageToFile(messageObject);
  });

  socket.on("disconnect", () => {
    const disconnectMessage = { user: "SYSTEM", message: `${username} has left the chat`, time: new Date() };
    io.emit("message", disconnectMessage);
    logMessageToFile(disconnectMessage);
  });
});

server.listen(4000, () => {
  console.log("WebSocket server is running on http://localhost:4000");
});
