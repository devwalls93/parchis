/**
 * Motor de reglas del juego de Parchís
 * Implementa toda la lógica del juego siguiendo las reglas tradicionales españolas
 */

const {
    NUM_JUGADORES,
    FICHAS_POR_JUGADOR,
    CASILLAS_TABLERO,
    CASILLAS_META,
    COLORES,
    POSICIONES_SALIDA,
    POSICIONES_ENTRADA_META,
    CASILLAS_SEGURAS,
    NUMERO_SACAR_FICHA,
    ESTADOS_FICHA
} = require('./constants');

class ParchisGame {
    constructor() {
        this.jugadores = [];
        this.turnoActual = 0;
        this.estadoJuego = 'ESPERANDO'; // ESPERANDO, EN_CURSO, FINALIZADO
        this.ganador = null;
        this.fichas = {};
        this.ultimosDados = [0, 0];
        this.tieneTurnoExtra = false;
    }

    /**
     * Inicializa el juego con los jugadores
     * @param {Array} jugadores - Array de objetos con información de jugadores
     */
    inicializarJuego(jugadores) {
        this.jugadores = jugadores.map((jugador, index) => ({
            ...jugador,
            color: COLORES[index],
            posicion: index
        }));

        // Inicializar fichas para cada jugador
        this.jugadores.forEach(jugador => {
            this.fichas[jugador.color] = [];
            for (let i = 0; i < FICHAS_POR_JUGADOR; i++) {
                this.fichas[jugador.color].push({
                    id: i,
                    estado: ESTADOS_FICHA.EN_CASA,
                    posicion: -1, // -1 significa en casa
                    posicionMeta: -1 // -1 significa no está en meta
                });
            }
        });

        this.estadoJuego = 'EN_CURSO';
        this.turnoActual = 0;
    }

    /**
     * Lanza dos dados
     * @returns {Object} Resultado con los valores de ambos dados y si hay turno extra
     */
    lanzarDados() {
        const dado1 = Math.floor(Math.random() * 6) + 1;
        const dado2 = Math.floor(Math.random() * 6) + 1;
        const suma = dado1 + dado2;
        const esPar = dado1 === dado2; // Pares dan turno extra

        this.ultimosDados = [dado1, dado2];
        this.tieneTurnoExtra = esPar;

        return {
            dado1,
            dado2,
            suma,
            esPar,
            tieneTurnoExtra: esPar
        };
    }

    /**
     * Obtiene el jugador actual
     * @returns {Object} Jugador actual
     */
    obtenerJugadorActual() {
        return this.jugadores[this.turnoActual];
    }

    /**
     * Obtiene los movimientos válidos para el turno actual
     * @param {number} dado1 - Valor del primer dado
     * @param {number} dado2 - Valor del segundo dado
     * @returns {Array} Array de movimientos posibles
     */
    obtenerMovimientosValidos(dado1, dado2) {
        const jugadorActual = this.obtenerJugadorActual();
        const fichasJugador = this.fichas[jugadorActual.color];
        const movimientos = [];
        const suma = dado1 + dado2;

        fichasJugador.forEach((ficha, index) => {
            // Si la ficha está en casa, verificar si puede salir
            if (ficha.estado === ESTADOS_FICHA.EN_CASA) {
                if (suma === NUMERO_SACAR_FICHA) {
                    movimientos.push({
                        fichaId: index,
                        tipo: 'SACAR',
                        desde: 'CASA',
                        hasta: POSICIONES_SALIDA[jugadorActual.color]
                    });
                }
            }
            // Si la ficha está en el tablero
            else if (ficha.estado === ESTADOS_FICHA.EN_TABLERO) {
                // Intentar mover con la suma
                const movimientoSuma = this.calcularMovimiento(ficha, suma, jugadorActual.color);
                if (movimientoSuma.valido) {
                    movimientos.push({
                        fichaId: index,
                        tipo: 'MOVER',
                        pasos: suma,
                        desde: ficha.posicion,
                        hasta: movimientoSuma.destino,
                        entraEnMeta: movimientoSuma.entraEnMeta
                    });
                }

                // Intentar mover con dado1
                const movimientoDado1 = this.calcularMovimiento(ficha, dado1, jugadorActual.color);
                if (movimientoDado1.valido) {
                    movimientos.push({
                        fichaId: index,
                        tipo: 'MOVER',
                        pasos: dado1,
                        desde: ficha.posicion,
                        hasta: movimientoDado1.destino,
                        entraEnMeta: movimientoDado1.entraEnMeta
                    });
                }

                // Intentar mover con dado2
                const movimientoDado2 = this.calcularMovimiento(ficha, dado2, jugadorActual.color);
                if (movimientoDado2.valido) {
                    movimientos.push({
                        fichaId: index,
                        tipo: 'MOVER',
                        pasos: dado2,
                        desde: ficha.posicion,
                        hasta: movimientoDado2.destino,
                        entraEnMeta: movimientoDado2.entraEnMeta
                    });
                }
            }
            // Si la ficha está en la meta
            else if (ficha.estado === ESTADOS_FICHA.EN_META) {
                // Intentar avanzar en la meta
                if (ficha.posicionMeta + suma < CASILLAS_META) {
                    movimientos.push({
                        fichaId: index,
                        tipo: 'MOVER_META',
                        pasos: suma,
                        desde: ficha.posicionMeta,
                        hasta: ficha.posicionMeta + suma
                    });
                } else if (ficha.posicionMeta + suma === CASILLAS_META) {
                    movimientos.push({
                        fichaId: index,
                        tipo: 'COMPLETAR',
                        pasos: suma,
                        desde: ficha.posicionMeta,
                        hasta: CASILLAS_META
                    });
                }
            }
        });

        return movimientos;
    }

    /**
     * Calcula si un movimiento es válido
     * @param {Object} ficha - Ficha a mover
     * @param {number} pasos - Número de pasos a mover
     * @param {string} color - Color del jugador
     * @returns {Object} Información del movimiento
     */
    calcularMovimiento(ficha, pasos, color) {
        let posicionActual = ficha.posicion;
        let nuevaPosicion = (posicionActual + pasos) % CASILLAS_TABLERO;

        // Verificar si la ficha debe entrar en la meta
        const posicionEntradaMeta = POSICIONES_ENTRADA_META[color];
        const posicionSalida = POSICIONES_SALIDA[color];

        // Calcular si cruza la entrada a la meta
        let pasaPorEntrada = false;
        for (let i = 1; i <= pasos; i++) {
            const pos = (posicionActual + i) % CASILLAS_TABLERO;
            if (pos === posicionEntradaMeta) {
                pasaPorEntrada = true;
                break;
            }
        }

        if (pasaPorEntrada) {
            // Calcular cuántos pasos quedan después de la entrada
            let pasosHastaEntrada = 0;
            let pos = posicionActual;
            while (pos !== posicionEntradaMeta) {
                pos = (pos + 1) % CASILLAS_TABLERO;
                pasosHastaEntrada++;
            }

            const pasosEnMeta = pasos - pasosHastaEntrada;

            if (pasosEnMeta <= CASILLAS_META) {
                return {
                    valido: true,
                    destino: nuevaPosicion,
                    entraEnMeta: true,
                    posicionMeta: pasosEnMeta - 1
                };
            } else {
                return { valido: false };
            }
        }

        return {
            valido: true,
            destino: nuevaPosicion,
            entraEnMeta: false
        };
    }

    /**
     * Ejecuta un movimiento
     * @param {number} fichaId - ID de la ficha
     * @param {number} pasos - Número de pasos
     * @returns {Object} Resultado del movimiento
     */
    ejecutarMovimiento(fichaId, pasos) {
        const jugadorActual = this.obtenerJugadorActual();
        const ficha = this.fichas[jugadorActual.color][fichaId];
        const resultado = {
            exito: false,
            captura: null,
            entraEnMeta: false,
            completa: false
        };

        // Sacar ficha de casa
        if (ficha.estado === ESTADOS_FICHA.EN_CASA && pasos === NUMERO_SACAR_FICHA) {
            ficha.estado = ESTADOS_FICHA.EN_TABLERO;
            ficha.posicion = POSICIONES_SALIDA[jugadorActual.color];
            resultado.exito = true;

            // Verificar captura en la casilla de salida
            this.verificarCaptura(ficha.posicion, jugadorActual.color);
        }
        // Mover en tablero
        else if (ficha.estado === ESTADOS_FICHA.EN_TABLERO) {
            const movimiento = this.calcularMovimiento(ficha, pasos, jugadorActual.color);

            if (movimiento.valido) {
                if (movimiento.entraEnMeta) {
                    ficha.estado = ESTADOS_FICHA.EN_META;
                    ficha.posicionMeta = movimiento.posicionMeta;
                    ficha.posicion = -1;
                    resultado.entraEnMeta = true;

                    if (movimiento.posicionMeta === CASILLAS_META - 1) {
                        ficha.estado = ESTADOS_FICHA.COMPLETADA;
                        resultado.completa = true;
                    }
                } else {
                    ficha.posicion = movimiento.destino;

                    // Verificar captura solo si no es casilla segura
                    if (!CASILLAS_SEGURAS.includes(ficha.posicion)) {
                        const captura = this.verificarCaptura(ficha.posicion, jugadorActual.color);
                        if (captura) {
                            resultado.captura = captura;
                        }
                    }
                }
                resultado.exito = true;
            }
        }
        // Mover en meta
        else if (ficha.estado === ESTADOS_FICHA.EN_META) {
            if (ficha.posicionMeta + pasos === CASILLAS_META) {
                ficha.posicionMeta = CASILLAS_META;
                ficha.estado = ESTADOS_FICHA.COMPLETADA;
                resultado.completa = true;
                resultado.exito = true;
            } else if (ficha.posicionMeta + pasos < CASILLAS_META) {
                ficha.posicionMeta += pasos;
                resultado.exito = true;
            }
        }

        // Verificar si el jugador ganó
        if (this.verificarVictoria(jugadorActual.color)) {
            this.estadoJuego = 'FINALIZADO';
            this.ganador = jugadorActual;
            resultado.victoria = true;
        }

        return resultado;
    }

    /**
     * Verifica si hay captura en una posición
     * @param {number} posicion - Posición en el tablero
     * @param {string} colorActual - Color del jugador que mueve
     * @returns {Object|null} Información de la captura o null
     */
    verificarCaptura(posicion, colorActual) {
        for (const color of COLORES) {
            if (color !== colorActual) {
                const fichasEnemigo = this.fichas[color];
                for (let i = 0; i < fichasEnemigo.length; i++) {
                    const fichaEnemigo = fichasEnemigo[i];
                    if (fichaEnemigo.estado === ESTADOS_FICHA.EN_TABLERO &&
                        fichaEnemigo.posicion === posicion) {
                        // Capturar ficha
                        fichaEnemigo.estado = ESTADOS_FICHA.EN_CASA;
                        fichaEnemigo.posicion = -1;
                        return {
                            color,
                            fichaId: i
                        };
                    }
                }
            }
        }
        return null;
    }

    /**
     * Verifica si un jugador ha ganado
     * @param {string} color - Color del jugador
     * @returns {boolean} True si ganó
     */
    verificarVictoria(color) {
        const fichasJugador = this.fichas[color];
        return fichasJugador.every(ficha => ficha.estado === ESTADOS_FICHA.COMPLETADA);
    }

    /**
     * Pasa al siguiente turno
     */
    siguienteTurno() {
        if (!this.tieneTurnoExtra) {
            this.turnoActual = (this.turnoActual + 1) % NUM_JUGADORES;
        }
        this.tieneTurnoExtra = false;
    }

    /**
     * Obtiene el estado completo del juego
     * @returns {Object} Estado del juego
     */
    obtenerEstado() {
        return {
            jugadores: this.jugadores,
            fichas: this.fichas,
            turnoActual: this.turnoActual,
            jugadorActual: this.obtenerJugadorActual(),
            estadoJuego: this.estadoJuego,
            ganador: this.ganador,
            ultimosDados: this.ultimosDados,
            tieneTurnoExtra: this.tieneTurnoExtra
        };
    }
}

module.exports = ParchisGame;
