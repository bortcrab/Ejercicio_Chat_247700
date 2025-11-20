const express = require("express");
const app = express();
const http = require("node:http");
const server = http.createServer(app);
const { Server } = require("socket.io");
const io = new Server(server);

app.get("/", (req, res) => {
    res.sendFile(process.cwd() + "/cliente/index.html");
});

io.on("connection", (socket) => {
    console.log("Un usuario se conectó");

    // Guardamos el nombre del usuario cuando el cliente lo envía
    socket.on("set user", (user) => {
        socket.user = user;

        // Notificamos a todos menos al usuario que entra
        socket.broadcast.emit("user connected", {
            user: user
        });

        console.log(user + " se conectó");
    });

    // Cuando un usuario envía un mensaje normal
    socket.on("chat message", (data) => {
        io.emit("chat message", data);
    });

    // Cuando alguien reacciona a un mensaje
    socket.on("reaction", (data) => {
        io.emit("reaction", data);
    });

    // Desconexión de un usuario
    socket.on("disconnect", () => {
        if (socket.user) {
            // Le avisamos a todos menos al que se desconectó
            socket.broadcast.emit("user disconnected", {
                user: socket.user
            });
            console.log(socket.user + " se desconectó");
        }
    });
});

server.listen(3000, () => {
    console.log("Servidor corriendo en http://localhost:3000");
});
