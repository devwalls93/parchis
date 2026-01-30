/**
 * Gestor de la sala de juego
 * Maneja la única sala disponible para 4 jugadores
 */

const ParchisGame = require('./ParchisGame');
const { NUM_JUGADORES, AVATARES_DISPONIBLES } = require('./constants');

class GameManager {
    constructor(io) {
        this.io = io;
        this.jugadores = [];
        this.juego = null;
        this.mensajesChat = [];
        this.maxJugadores = NUM_JUGADORES;
    }

    /**
     * Agrega un jugador a la sala
     * @param {Object} socket - Socket del jugador
     * @param {string} nombre - Nombre del jugador
     * @param {string} avatar - Avatar seleccionado
     * @returns {Object} Resultado de la operación
     */
    agregarJugador(socket, nombre, avatar) {
        // Verificar si la sala está llena
        if (this.jugadores.length >= this.maxJugadores) {
            return {
                exito: false,
                mensaje: 'La sala está llena. Máximo 4 jugadores.'
            };
        }

        // Verificar si el avatar es válido
        if (!AVATARES_DISPONIBLES.includes(avatar)) {
            return {
                exito: false,
                mensaje: 'Avatar no válido.'
            };
        }

        // Crear jugador
        const jugador = {
            id: socket.id,
            nombre,
            avatar,
            conectado: true
        };

        this.jugadores.push(jugador);

        // Si hay 4 jugadores, iniciar el juego
        if (this.jugadores.length === this.maxJugadores) {
            this.iniciarJuego();
        }

        return {
            exito: true,
            jugador,
            totalJugadores: this.jugadores.length
        };
    }

    /**
     * Elimina un jugador de la sala
     * @param {string} socketId - ID del socket del jugador
     */
    eliminarJugador(socketId) {
        const index = this.jugadores.findIndex(j => j.id === socketId);
        if (index !== -1) {
            this.jugadores.splice(index, 1);

            // Si el juego estaba en curso, reiniciarlo
            if (this.juego && this.juego.estadoJuego === 'EN_CURSO') {
                this.juego = null;
                this.io.emit('juego-cancelado', {
                    mensaje: 'Un jugador se desconectó. El juego ha sido cancelado.'
                });
            }
        }
    }

    /**
     * Inicia el juego cuando hay 4 jugadores
     */
    iniciarJuego() {
        console.log('🎮 Iniciando juego con 4 jugadores...');

        // Pequeño retraso para asegurar que todos los clientes están sincronizados
        setTimeout(() => {
            this.juego = new ParchisGame();
            this.juego.inicializarJuego(this.jugadores);

            console.log('📢 Emitiendo evento juego-iniciado a todos los jugadores');

            // Notificar a todos que el juego comenzó
            this.io.emit('juego-iniciado', {
                estado: this.juego.obtenerEstado(),
                mensaje: '¡El juego ha comenzado! Turno de ' + this.juego.obtenerJugadorActual().nombre
            });
        }, 500);
    }

    /**
     * Maneja el lanzamiento de dados
     * @param {string} socketId - ID del socket del jugador
     * @returns {Object} Resultado del lanzamiento
     */
    lanzarDados(socketId) {
        if (!this.juego || this.juego.estadoJuego !== 'EN_CURSO') {
            return {
                exito: false,
                mensaje: 'El juego no está en curso.'
            };
        }

        const jugadorActual = this.juego.obtenerJugadorActual();
        if (jugadorActual.id !== socketId) {
            return {
                exito: false,
                mensaje: 'No es tu turno.'
            };
        }

        const resultado = this.juego.lanzarDados();
        const movimientos = this.juego.obtenerMovimientosValidos(resultado.dado1, resultado.dado2);

        // Broadcast a todos
        this.io.emit('dados-lanzados', {
            jugador: jugadorActual.nombre,
            resultado,
            movimientos
        });

        return {
            exito: true,
            resultado,
            movimientos
        };
    }

    /**
     * Ejecuta un movimiento
     * @param {string} socketId - ID del socket del jugador
     * @param {number} fichaId - ID de la ficha a mover
     * @param {number} pasos - Número de pasos a mover
     * @returns {Object} Resultado del movimiento
     */
    moverFicha(socketId, fichaId, pasos) {
        if (!this.juego || this.juego.estadoJuego !== 'EN_CURSO') {
            return {
                exito: false,
                mensaje: 'El juego no está en curso.'
            };
        }

        const jugadorActual = this.juego.obtenerJugadorActual();
        if (jugadorActual.id !== socketId) {
            return {
                exito: false,
                mensaje: 'No es tu turno.'
            };
        }

        const resultado = this.juego.ejecutarMovimiento(fichaId, pasos);

        if (resultado.exito) {
            // Broadcast del movimiento a todos
            this.io.emit('ficha-movida', {
                jugador: jugadorActual.nombre,
                color: jugadorActual.color,
                fichaId,
                pasos,
                captura: resultado.captura,
                entraEnMeta: resultado.entraEnMeta,
                completa: resultado.completa,
                victoria: resultado.victoria,
                estado: this.juego.obtenerEstado()
            });

            // Si no hay victoria ni turno extra, pasar turno
            if (!resultado.victoria && !this.juego.tieneTurnoExtra) {
                this.juego.siguienteTurno();
                const nuevoJugador = this.juego.obtenerJugadorActual();

                this.io.emit('cambio-turno', {
                    jugador: nuevoJugador.nombre,
                    color: nuevoJugador.color
                });
            } else if (this.juego.tieneTurnoExtra) {
                this.io.emit('turno-extra', {
                    jugador: jugadorActual.nombre,
                    mensaje: `¡${jugadorActual.nombre} sacó pares! Tiene otro turno.`
                });
            }

            if (resultado.victoria) {
                this.io.emit('juego-finalizado', {
                    ganador: jugadorActual
                });
            }
        }

        return resultado;
    }

    /**
     * Pasa el turno si no hay movimientos válidos
     * @param {string} socketId - ID del socket del jugador
     */
    pasarTurno(socketId) {
        if (!this.juego || this.juego.estadoJuego !== 'EN_CURSO') {
            return {
                exito: false,
                mensaje: 'El juego no está en curso.'
            };
        }

        const jugadorActual = this.juego.obtenerJugadorActual();
        if (jugadorActual.id !== socketId) {
            return {
                exito: false,
                mensaje: 'No es tu turno.'
            };
        }

        this.juego.siguienteTurno();
        const nuevoJugador = this.juego.obtenerJugadorActual();

        this.io.emit('cambio-turno', {
            jugador: nuevoJugador.nombre,
            color: nuevoJugador.color
        });

        return { exito: true };
    }

    /**
     * Envía un mensaje de chat
     * @param {string} socketId - ID del socket del jugador
     * @param {string} mensaje - Mensaje a enviar
     */
    enviarMensaje(socketId, mensaje) {
        const jugador = this.jugadores.find(j => j.id === socketId);
        if (!jugador) return;

        const mensajeChat = {
            jugador: jugador.nombre,
            avatar: jugador.avatar,
            mensaje,
            timestamp: new Date().toISOString()
        };

        this.mensajesChat.push(mensajeChat);

        // Broadcast a todos
        this.io.emit('nuevo-mensaje', mensajeChat);
    }

    /**
     * Obtiene el estado actual de la sala
     * @returns {Object} Estado de la sala
     */
    obtenerEstadoSala() {
        return {
            jugadores: this.jugadores,
            totalJugadores: this.jugadores.length,
            maxJugadores: this.maxJugadores,
            juegoIniciado: this.juego !== null && this.juego.estadoJuego === 'EN_CURSO',
            estadoJuego: this.juego ? this.juego.obtenerEstado() : null
        };
    }
}

module.exports = GameManager;
