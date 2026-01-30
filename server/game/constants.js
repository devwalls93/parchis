/**
 * Constantes del juego de Parchís
 */

// Configuración del juego
const NUM_JUGADORES = 4;
const FICHAS_POR_JUGADOR = 4;
const CASILLAS_TABLERO = 68;
const CASILLAS_META = 8;

// Colores de los jugadores (en orden de turnos)
const COLORES = ['ROJO', 'AZUL', 'AMARILLO', 'VERDE'];

// Posiciones iniciales (casilla de salida) para cada color
const POSICIONES_SALIDA = {
    ROJO: 0,
    AZUL: 17,
    AMARILLO: 34,
    VERDE: 51
};

// Posiciones de entrada a la meta para cada color
const POSICIONES_ENTRADA_META = {
    ROJO: 67,
    AZUL: 16,
    AMARILLO: 33,
    VERDE: 50
};

// Casillas seguras donde no se puede capturar
const CASILLAS_SEGURAS = [5, 12, 17, 22, 29, 34, 39, 46, 51, 56, 63, 0];

// Número necesario para sacar una ficha de casa
const NUMERO_SACAR_FICHA = 5;

// Estados de las fichas
const ESTADOS_FICHA = {
    EN_CASA: 'EN_CASA',
    EN_TABLERO: 'EN_TABLERO',
    EN_META: 'EN_META',
    COMPLETADA: 'COMPLETADA'
};

// Iconos disponibles para avatares
const AVATARES_DISPONIBLES = [
    '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', 
    '🐻', '🐼', '🐨', '🐯', '🦁', '🐮'
];

module.exports = {
    NUM_JUGADORES,
    FICHAS_POR_JUGADOR,
    CASILLAS_TABLERO,
    CASILLAS_META,
    COLORES,
    POSICIONES_SALIDA,
    POSICIONES_ENTRADA_META,
    CASILLAS_SEGURAS,
    NUMERO_SACAR_FICHA,
    ESTADOS_FICHA,
    AVATARES_DISPONIBLES
};
