const { Server } = require("socket.io");
const http = require("http");
const fs = require("fs");

const server = http.createServer((req, res) => {

    if (req.url === "/") {

        const html = fs.readFileSync("index.html");

        res.writeHead(200, {
            "Content-Type": "text/html"
        });

        res.end(html);
    }

});

const io = new Server(server);


// =========================
// OYUNÇULAR
// =========================

let players = {};


// =========================
// TOP
// =========================

let ball = {
    x: 500,
    y: 300,
    vx: 0,
    vy: 0
};


// =========================
// OYUNÇU QOŞULDU
// =========================

io.on("connection", (socket) => {

    console.log("Oyunçu qoşuldu:", socket.id);

    players[socket.id] = {
        x: 200,
        y: 300
    };


    io.emit("gameState", {
        players: players,
        ball: ball
    });


    // =========================
    // OYUNÇU HƏRƏKƏTİ
    // =========================

    socket.on("move", (data) => {

        if (!players[socket.id]) return;

        players[socket.id].x = data.x;
        players[socket.id].y = data.y;

    });


    // =========================
    // SPACE ZƏRBƏSİ
    // =========================

    socket.on("kick", (data) => {

        ball.vx = data.vx;
        ball.vy = data.vy;

    });


    // =========================
    // OYUNÇU ÇIXDI
    // =========================

    socket.on("disconnect", () => {

        console.log("Oyunçu çıxdı:", socket.id);

        delete players[socket.id];

    });

});


// =========================
// SERVER FİZİKASI
// =========================

setInterval(() => {


    // Top hərəkəti
    ball.x += ball.vx;
    ball.y += ball.vy;


    // Sürtünmə
    ball.vx *= 0.985;
    ball.vy *= 0.985;


    if (Math.abs(ball.vx) < 0.03) {
        ball.vx = 0;
    }

    if (Math.abs(ball.vy) < 0.03) {
        ball.vy = 0;
    }


    // =========================
    // OYUNÇU - TOP TOXUNMASI
    // =========================

    for (let id in players) {

        let player = players[id];

        let dx = ball.x - player.x;
        let dy = ball.y - player.y;

        let distance = Math.sqrt(
            dx * dx + dy * dy
        );

        let minDistance = 30 + 15;


        if (distance < minDistance) {

            // Sıfıra bölünməsin
            if (distance === 0) {
                distance = 0.01;
            }


            // İstiqamət
            let dirX = dx / distance;
            let dirY = dy / distance;


            // Topu oyunçunun içindən çıxart
            ball.x =
                player.x +
                dirX * minDistance;

            ball.y =
                player.y +
                dirY * minDistance;


            // Yüngül itələmə
            ball.vx += dirX * 0.25;
            ball.vy += dirY * 0.25;

        }

    }


    // =========================
    // DIVARLAR
    // =========================

    // Üst
    if (ball.y - 15 < 0) {

        ball.y = 15;

        ball.vy *= -0.7;

    }


    // Alt
    if (ball.y + 15 > 600) {

        ball.y = 585;

        ball.vy *= -0.7;

    }


    // Sol
    if (ball.x - 15 < 0) {

        ball.x = 15;

        ball.vx *= -0.7;

    }


    // Sağ
    if (ball.x + 15 > 1000) {

        ball.x = 985;

        ball.vx *= -0.7;

    }


    // =========================
    // HAMISINA GÖNDƏR
    // =========================

    io.emit("gameState", {

        players: players,

        ball: ball

    });


}, 1000 / 60);


// =========================
// SERVER
// =========================

server.listen(3000, () => {

    console.log("Server başladı:");
    console.log("http://localhost:3000");

});