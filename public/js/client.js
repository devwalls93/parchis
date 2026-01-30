/**
 * Cliente principal de la aplicación de Parchís
 * Coordina la lógica del cliente y la comunicación con el servidor
 */

// Instancias globales
let socket;
let uiManager;
let boardRenderer;
let miId = null;
let estadoJuegoActual = null;
let movimientosDisponibles = [];

// Avatares disponibles (deben coincidir con el servidor)
const AVATARES = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮'];

/**
 * Inicialización
 */
document.addEventListener('DOMContentLoaded', () => {
    inicializarUI();
    conectarServidor();
});

/**
 * Inicializa la interfaz de usuario
 */
function inicializarUI() {
    console.log('🚀 Inicializando UI...');

    uiManager = new UIManager();
    boardRenderer = new BoardRenderer('canvas-tablero');
    console.log('✅ UIManager y BoardRenderer creados');

    // Generar avatares
    console.log('📋 Avatares disponibles:', AVATARES);
    uiManager.generarAvatares(AVATARES);

    // Event listeners
    document.getElementById('btn-unirse').addEventListener('click', unirseASala);
    document.getElementById('btn-lanzar-dados').addEventListener('click', lanzarDados);
    document.getElementById('btn-pasar-turno').addEventListener('click', pasarTurno);
    document.getElementById('btn-enviar-chat').addEventListener('click', enviarMensaje);

    // Enter en input de nombre
    document.getElementById('input-nombre').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            unirseASala();
        }
    });

    // Enter en input de chat
    document.getElementById('input-chat').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            enviarMensaje();
        }
    });

    console.log('✅ UI inicializada correctamente');
}

/**
 * Conecta con el servidor usando Socket.io
 */
function conectarServidor() {
    socket = io();

    // Evento de conexión
    socket.on('connect', () => {
        console.log('✅ Conectado al servidor');
        miId = socket.id;
    });

    // Estado de la sala
    socket.on('estado-sala', (estado) => {
        console.log('📊 Estado de sala:', estado);
    });

    // Unión exitosa
    socket.on('union-exitosa', (data) => {
        console.log('✅ Unión exitosa:', data);
        uiManager.cambiarPantalla('lobby');
    });

    // Jugador unido
    socket.on('jugador-unido', (data) => {
        console.log('👤 Jugador unido:', data);
    });

    // Actualizar estado de sala
    socket.on('estado-sala', (estado) => {
        if (estado.jugadores && estado.jugadores.length > 0) {
            uiManager.actualizarLobby(estado.jugadores);
        }
    });

    // Juego iniciado
    socket.on('juego-iniciado', (data) => {
        console.log('🎮 ¡Juego iniciado!', data);
        soundManager.sonidoVictoria(); // Sonido de inicio

        estadoJuegoActual = data.estado;
        uiManager.cambiarPantalla('juego');
        uiManager.actualizarListaJugadores(data.estado.jugadores, data.estado.jugadorActual.id);
        uiManager.actualizarTurno(data.estado.jugadorActual);
        uiManager.mostrarNotificacion(data.mensaje, 3000);

        // Renderizar tablero
        boardRenderer.actualizarFichas(data.estado.fichas);

        // Habilitar botón de dados si es mi turno
        uiManager.habilitarBotonDados(data.estado.jugadorActual.id === miId);
    });

    // Dados lanzados
    socket.on('dados-lanzados', (data) => {
        console.log('🎲 Dados lanzados:', data);
        soundManager.sonidoDado();

        uiManager.mostrarDados(data.resultado.dado1, data.resultado.dado2);

        // Mostrar si hay pares
        if (data.resultado.esPar) {
            soundManager.sonidoTurnoExtra();
            uiManager.mostrarNotificacion(`¡${data.jugador} sacó pares (${data.resultado.dado1}-${data.resultado.dado2})! Tiene turno extra.`, 3000);
        } else {
            uiManager.mostrarNotificacion(`${data.jugador} lanzó: ${data.resultado.dado1} y ${data.resultado.dado2}`, 2000);
        }

        // Guardar movimientos disponibles
        movimientosDisponibles = data.movimientos;

        // Mostrar movimientos si soy yo
        if (data.jugador === obtenerMiNombre()) {
            uiManager.mostrarMovimientos(data.movimientos, ejecutarMovimiento);
            uiManager.habilitarBotonDados(false);
        }
    });

    // Ficha movida
    socket.on('ficha-movida', (data) => {
        console.log('🚶 Ficha movida:', data);
        soundManager.sonidoMovimiento();

        // Actualizar tablero
        boardRenderer.actualizarFichas(data.estado.fichas);

        // Notificaciones
        if (data.captura) {
            soundManager.sonidoCaptura();
            uiManager.mostrarNotificacion(`¡${data.jugador} capturó una ficha ${data.captura.color}!`, 2500);
        }

        if (data.entraEnMeta) {
            uiManager.mostrarNotificacion(`${data.jugador} entró en la meta!`, 2000);
        }

        if (data.completa) {
            uiManager.mostrarNotificacion(`${data.jugador} completó una ficha!`, 2000);
        }

        if (data.victoria) {
            soundManager.sonidoVictoria();
            setTimeout(() => {
                uiManager.mostrarVictoria(data.estado.ganador);
            }, 1000);
        }

        // Ocultar movimientos
        uiManager.ocultarMovimientos();

        estadoJuegoActual = data.estado;
    });

    // Cambio de turno
    socket.on('cambio-turno', (data) => {
        console.log('🔄 Cambio de turno:', data);

        uiManager.actualizarTurno({ nombre: data.jugador, color: data.color, avatar: obtenerAvatar(data.jugador) });
        uiManager.actualizarListaJugadores(estadoJuegoActual.jugadores, obtenerIdPorNombre(data.jugador));
        uiManager.mostrarNotificacion(`Turno de ${data.jugador}`, 1500);

        // Habilitar botón de dados si es mi turno
        const esMiTurno = data.jugador === obtenerMiNombre();
        uiManager.habilitarBotonDados(esMiTurno);

        // Resetear dados
        document.getElementById('dado1-display').textContent = '?';
        document.getElementById('dado2-display').textContent = '?';
    });

    // Turno extra
    socket.on('turno-extra', (data) => {
        console.log('🎉 Turno extra:', data);
        uiManager.mostrarNotificacion(data.mensaje, 2500);

        // Habilitar dados nuevamente para el mismo jugador
        const esMiTurno = data.jugador === obtenerMiNombre();
        uiManager.habilitarBotonDados(esMiTurno);

        // Resetear dados
        document.getElementById('dado1-display').textContent = '?';
        document.getElementById('dado2-display').textContent = '?';
    });

    // Nuevo mensaje de chat
    socket.on('nuevo-mensaje', (mensaje) => {
        soundManager.sonidoNotificacion();
        uiManager.agregarMensajeChat(mensaje);
    });

    // Juego cancelado
    socket.on('juego-cancelado', (data) => {
        console.log('❌ Juego cancelado:', data);
        uiManager.mostrarNotificacion(data.mensaje, 5000);

        setTimeout(() => {
            location.reload();
        }, 5000);
    });

    // Juego finalizado
    socket.on('juego-finalizado', (data) => {
        console.log('🏆 Juego finalizado:', data);
    });

    // Errores
    socket.on('error', (data) => {
        console.error('❌ Error:', data);
        uiManager.mostrarError(data.mensaje);
    });

    // Desconexión
    socket.on('disconnect', () => {
        console.log('❌ Desconectado del servidor');
        uiManager.mostrarNotificacion('Desconectado del servidor. Intentando reconectar...', 5000);
    });
}

/**
 * Unirse a la sala
 */
function unirseASala() {
    const nombre = document.getElementById('input-nombre').value.trim();
    const avatar = uiManager.avatarSeleccionado;

    if (!nombre || !avatar) {
        uiManager.mostrarError('Por favor ingresa tu nombre y selecciona un avatar');
        return;
    }

    console.log('📤 Enviando unión:', { nombre, avatar });
    socket.emit('unir-sala', { nombre, avatar });
}

/**
 * Lanzar dados
 */
function lanzarDados() {
    console.log('🎲 Lanzando dados...');
    socket.emit('lanzar-dados');
}

/**
 * Ejecutar un movimiento
 * @param {Object} movimiento - Datos del movimiento
 */
function ejecutarMovimiento(movimiento) {
    console.log('🚶 Ejecutando movimiento:', movimiento);
    socket.emit('mover-ficha', {
        fichaId: movimiento.fichaId,
        pasos: movimiento.pasos
    });
}

/**
 * Pasar turno
 */
function pasarTurno() {
    console.log('⏭️ Pasando turno...');
    socket.emit('pasar-turno');
    uiManager.ocultarMovimientos();
}

/**
 * Enviar mensaje de chat
 */
function enviarMensaje() {
    const input = document.getElementById('input-chat');
    const mensaje = input.value.trim();

    if (!mensaje) return;

    socket.emit('enviar-mensaje', { mensaje });
    input.value = '';
}

/**
 * Obtiene el nombre del jugador actual
 * @returns {string} Nombre del jugador
 */
function obtenerMiNombre() {
    if (!estadoJuegoActual) return '';
    const jugador = estadoJuegoActual.jugadores.find(j => j.id === miId);
    return jugador ? jugador.nombre : '';
}

/**
 * Obtiene el avatar de un jugador por nombre
 * @param {string} nombre - Nombre del jugador
 * @returns {string} Avatar
 */
function obtenerAvatar(nombre) {
    if (!estadoJuegoActual) return '';
    const jugador = estadoJuegoActual.jugadores.find(j => j.nombre === nombre);
    return jugador ? jugador.avatar : '';
}

/**
 * Obtiene el ID de un jugador por nombre
 * @param {string} nombre - Nombre del jugador
 * @returns {string} ID del jugador
 */
function obtenerIdPorNombre(nombre) {
    if (!estadoJuegoActual) return '';
    const jugador = estadoJuegoActual.jugadores.find(j => j.nombre === nombre);
    return jugador ? jugador.id : '';
}
