const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

const players = {};
io.on("connection", (socket) => {
  socket.emit("players:init", players);
  socket.on("player:update", (data) => {
    players[socket.id] = {
      x: Number(data.x) || 50,
      avatar: data.avatar === "boy" ? "boy" : "girl",
      name: String(data.name || "Player").slice(0, 18)
    };
    socket.broadcast.emit("player:joined", { id: socket.id, ...players[socket.id] });
    socket.broadcast.emit("player:update", { id: socket.id, ...players[socket.id] });
  });
  socket.on("disconnect", () => {
    delete players[socket.id];
    io.emit("player:left", socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Island server listening on ${PORT}`));
