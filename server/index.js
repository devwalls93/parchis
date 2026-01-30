/**
 * Servidor principal de la aplicación de Parchís
 * Configura Express y Socket.io para comunicación en tiempo real
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const GameManager = require('./game/GameManager');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Servir archivos estáticos desde la carpeta public
app.use(express.static(path.join(__dirname, '../public')));

// Crear instancia del gestor de juego
const gameManager = new GameManager(io);

// Manejo de conexiones de Socket.io
io.on('connection', (socket) => {
    console.log(`🎮 Usuario conectado: ${socket.id}`);

    // Enviar estado actual de la sala
    socket.emit('estado-sala', gameManager.obtenerEstadoSala());

    // Unirse a la sala
    socket.on('unir-sala', ({ nombre, avatar }) => {
        console.log(`👤 ${nombre} quiere unirse con avatar ${avatar}`);

        const resultado = gameManager.agregarJugador(socket, nombre, avatar);

        if (resultado.exito) {
            socket.emit('union-exitosa', resultado);

            // Notificar a todos los jugadores
            io.emit('jugador-unido', {
                jugador: resultado.jugador,
                totalJugadores: resultado.totalJugadores
            });

            // Actualizar estado de la sala
            io.emit('estado-sala', gameManager.obtenerEstadoSala());
        } else {
            socket.emit('error', { mensaje: resultado.mensaje });
        }
    });

    // Lanzar dados
    socket.on('lanzar-dados', () => {
        console.log(`🎲 ${socket.id} lanza los dados`);
        const resultado = gameManager.lanzarDados(socket.id);

        if (!resultado.exito) {
            socket.emit('error', { mensaje: resultado.mensaje });
        }
    });

    // Mover ficha
    socket.on('mover-ficha', ({ fichaId, pasos }) => {
        console.log(`🚶 ${socket.id} mueve ficha ${fichaId} con ${pasos} pasos`);
        const resultado = gameManager.moverFicha(socket.id, fichaId, pasos);

        if (!resultado.exito) {
            socket.emit('error', { mensaje: resultado.mensaje });
        }
    });

    // Pasar turno
    socket.on('pasar-turno', () => {
        console.log(`⏭️ ${socket.id} pasa el turno`);
        const resultado = gameManager.pasarTurno(socket.id);

        if (!resultado.exito) {
            socket.emit('error', { mensaje: resultado.mensaje });
        }
    });

    // Enviar mensaje de chat
    socket.on('enviar-mensaje', ({ mensaje }) => {
        console.log(`💬 Mensaje de ${socket.id}: ${mensaje}`);
        gameManager.enviarMensaje(socket.id, mensaje);
    });

    // Desconexión
    socket.on('disconnect', () => {
        console.log(`👋 Usuario desconectado: ${socket.id}`);
        gameManager.eliminarJugador(socket.id);

        // Notificar a todos
        io.emit('estado-sala', gameManager.obtenerEstadoSala());
    });
});

// Iniciar servidor
server.listen(PORT, () => {
    console.log(`🚀 Servidor de Parchís iniciado en http://localhost:${PORT}`);
    console.log(`📡 Socket.io está escuchando conexiones`);
});

module.exports = server;
