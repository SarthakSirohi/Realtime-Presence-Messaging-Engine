const { timeStamp } = require('console');
const express = require('express');
const http = require('http')
const { Server } = require('socket.io')

const app = express();
const server = http.createServer(app);

// Attach Socket.IO to the HTTP server
const io = new Server(server);

// Serve static files
app.use(express.static("public"));

let activeUsernames = new Set();


io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on('join', (username, callback) => {
    if(!username) return;

    if(activeUsernames.has(username)){
      callback({ success: false, message: "Username already taken" })
      return;
    }

    socket.username = username;
    activeUsernames.add(username)

    io.emit('broadcast', `${username} joined the chat`)
    io.emit('showActiveUsers', activeUsernames.size)

    callback({ success: true });
  })

  // Receive chat message from client
  socket.on("chat", (data) => {
    if(!socket.username) return;

    io.emit("chat", {
      user: data.user,
      text: data.text,
      timeStamp: Date.now()
    })
  });

  socket.on("disconnect", () => {
    console.log(`${socket.username} disconnected`);
    if(socket.username){
      activeUsernames.delete(socket.username)
      io.emit("showActiveUsers", activeUsernames.size)
    }
  });
});

server.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});