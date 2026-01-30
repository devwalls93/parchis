/**
 * Módulo de interfaz de usuario
 * Maneja las interacciones y actualizaciones visuales
 */

class UIManager {
    constructor() {
        this.pantallas = {
            bienvenida: document.getElementById('pantalla-bienvenida'),
            lobby: document.getElementById('pantalla-lobby'),
            juego: document.getElementById('pantalla-juego')
        };

        this.avatarSeleccionado = null;
        this.inicializarEventos();
    }

    /**
     * Inicializa eventos de la UI
     */
    inicializarEventos() {
        // Input de nombre habilita botón
        const inputNombre = document.getElementById('input-nombre');
        const btnUnirse = document.getElementById('btn-unirse');

        inputNombre.addEventListener('input', () => {
            const habilitado = inputNombre.value.trim().length > 0 && this.avatarSeleccionado;
            btnUnirse.disabled = !habilitado;
        });
    }

    /**
     * Genera la selección de avatares
     * @param {Array} avatares - Lista de avatares disponibles
     */
    generarAvatares(avatares) {
        console.log('🎨 Generando avatares:', avatares);

        const contenedor = document.getElementById('seleccion-avatares');
        if (!contenedor) {
            console.error('❌ No se encontró el contenedor de avatares');
            return;
        }

        contenedor.innerHTML = '';
        console.log('✅ Contenedor de avatares encontrado');

        avatares.forEach((avatar, index) => {
            const div = document.createElement('div');
            div.className = 'avatar-opcion';
            div.textContent = avatar;
            div.dataset.avatar = avatar;
            div.setAttribute('role', 'button');
            div.setAttribute('aria-label', `Seleccionar avatar ${avatar}`);
            div.setAttribute('tabindex', '0');

            div.addEventListener('click', () => {
                // Deseleccionar otros
                document.querySelectorAll('.avatar-opcion').forEach(el => {
                    el.classList.remove('seleccionado');
                });

                // Seleccionar este
                div.classList.add('seleccionado');
                this.avatarSeleccionado = avatar;
                console.log('✅ Avatar seleccionado:', avatar);

                // Actualizar botón
                const inputNombre = document.getElementById('input-nombre');
                const btnUnirse = document.getElementById('btn-unirse');
                btnUnirse.disabled = !(inputNombre.value.trim().length > 0);
            });

            // También permitir selección con teclado
            div.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    div.click();
                }
            });

            contenedor.appendChild(div);
        });

        console.log(`✅ ${avatares.length} avatares generados correctamente`);
    }

    /**
     * Cambia entre pantallas
     * @param {string} nombrePantalla - Nombre de la pantalla a mostrar
     */
    cambiarPantalla(nombrePantalla) {
        Object.values(this.pantallas).forEach(pantalla => {
            pantalla.classList.remove('activa');
        });

        if (this.pantallas[nombrePantalla]) {
            this.pantallas[nombrePantalla].classList.add('activa');
        }
    }

    /**
     * Muestra un error
     * @param {string} mensaje - Mensaje de error
     */
    mostrarError(mensaje) {
        const mensajeError = document.getElementById('mensaje-error');
        mensajeError.textContent = mensaje;
        mensajeError.classList.remove('oculto');

        setTimeout(() => {
            mensajeError.classList.add('oculto');
        }, 3000);
    }

    /**
     * Actualiza la sala de espera
     * @param {Array} jugadores - Lista de jugadores
     */
    actualizarLobby(jugadores) {
        const gridJugadores = document.getElementById('grid-jugadores');
        const contadorJugadores = document.getElementById('contador-jugadores');

        gridJugadores.innerHTML = '';

        // Crear 4 tarjetas (algunas pueden estar vacías)
        for (let i = 0; i < 4; i++) {
            const div = document.createElement('div');
            div.className = 'tarjeta-jugador';

            if (jugadores[i]) {
                const jugador = jugadores[i];
                div.innerHTML = `
                    <div class="jugador-avatar">${jugador.avatar}</div>
                    <div class="jugador-nombre">${jugador.nombre}</div>
                    <span class="jugador-color color-${jugador.color}">${jugador.color}</span>
                `;
            } else {
                div.classList.add('vacia');
                div.innerHTML = `
                    <div class="jugador-avatar">❔</div>
                    <div class="jugador-nombre">Esperando...</div>
                `;
            }

            gridJugadores.appendChild(div);
        }

        contadorJugadores.textContent = `${jugadores.length}/4`;
    }

    /**
     * Actualiza la lista de jugadores en la partida
     * @param {Array} jugadores - Lista de jugadores
     * @param {string} jugadorActualId - ID del jugador con el turno
     */
    actualizarListaJugadores(jugadores, jugadorActualId) {
        const listaJugadores = document.getElementById('lista-jugadores');
        listaJugadores.innerHTML = '';

        jugadores.forEach(jugador => {
            const div = document.createElement('div');
            div.className = 'item-jugador';
            if (jugador.id === jugadorActualId) {
                div.classList.add('turno-activo');
            }

            div.innerHTML = `
                <div class="item-jugador-avatar">${jugador.avatar}</div>
                <div class="item-jugador-info">
                    <div class="item-jugador-nombre">${jugador.nombre}</div>
                    <div class="item-jugador-color">${jugador.color}</div>
                </div>
            `;

            listaJugadores.appendChild(div);
        });
    }

    /**
     * Actualiza el turno actual
     * @param {Object} jugador - Jugador con el turno
     */
    actualizarTurno(jugador) {
        const jugadorTurno = document.getElementById('jugador-turno');
        jugadorTurno.textContent = `${jugador.avatar} ${jugador.nombre}`;
        jugadorTurno.style.background = `linear-gradient(135deg, ${this.obtenerColorJugador(jugador.color)}, ${this.obtenerColorJugador(jugador.color)}dd)`;
    }

    /**
     * Obtiene el color hex de un jugador
     * @param {string} color - Nombre del color
     * @returns {string} Color hex
     */
    obtenerColorJugador(color) {
        const colores = {
            ROJO: '#ef4444',
            AZUL: '#3b82f6',
            AMARILLO: '#fbbf24',
            VERDE: '#10b981'
        };
        return colores[color] || '#ffffff';
    }

    /**
     * Muestra los dados lanzados con animación
     * @param {number} dado1 - Valor del primer dado
     * @param {number} dado2 - Valor del segundo dado
     */
    mostrarDados(dado1, dado2) {
        const dado1Display = document.getElementById('dado1-display');
        const dado2Display = document.getElementById('dado2-display');

        // Animación de lanzamiento
        dado1Display.classList.add('lanzando');
        dado2Display.classList.add('lanzando');

        setTimeout(() => {
            dado1Display.textContent = dado1;
            dado2Display.textContent = dado2;

            dado1Display.classList.remove('lanzando');
            dado2Display.classList.remove('lanzando');
        }, 500);
    }

    /**
     * Muestra los movimientos disponibles
     * @param {Array} movimientos - Lista de movimientos
     * @param {Function} onMovimiento - Callback al seleccionar movimiento
     */
    mostrarMovimientos(movimientos, onMovimiento) {
        const panelMovimientos = document.getElementById('panel-movimientos');
        const listaMovimientos = document.getElementById('lista-movimientos');

        listaMovimientos.innerHTML = '';

        if (movimientos.length === 0) {
            panelMovimientos.classList.add('oculto');
            return;
        }

        panelMovimientos.classList.remove('oculto');

        movimientos.forEach((mov, index) => {
            const btn = document.createElement('button');
            btn.className = 'btn-movimiento';

            let texto = '';
            if (mov.tipo === 'SACAR') {
                texto = `Sacar ficha ${mov.fichaId + 1}`;
            } else if (mov.tipo === 'MOVER') {
                texto = `Mover ficha ${mov.fichaId + 1} (${mov.pasos} pasos)`;
            } else if (mov.tipo === 'MOVER_META') {
                texto = `Avanzar ficha ${mov.fichaId + 1} en meta`;
            } else if (mov.tipo === 'COMPLETAR') {
                texto = `¡Completar ficha ${mov.fichaId + 1}!`;
            }

            btn.textContent = texto;
            btn.addEventListener('click', () => onMovimiento(mov));

            listaMovimientos.appendChild(btn);
        });
    }

    /**
     * Oculta el panel de movimientos
     */
    ocultarMovimientos() {
        const panelMovimientos = document.getElementById('panel-movimientos');
        panelMovimientos.classList.add('oculto');
    }

    /**
     * Agrega un mensaje al chat
     * @param {Object} mensaje - Objeto con datos del mensaje
     */
    agregarMensajeChat(mensaje) {
        const mensajesChat = document.getElementById('mensajes-chat');

        const div = document.createElement('div');
        div.className = 'mensaje-chat';
        div.innerHTML = `
            <div class="mensaje-chat-header">
                <span class="mensaje-chat-avatar">${mensaje.avatar}</span>
                <span class="mensaje-chat-nombre">${mensaje.jugador}</span>
            </div>
            <div class="mensaje-chat-texto">${this.escaparHTML(mensaje.mensaje)}</div>
        `;

        mensajesChat.appendChild(div);

        // Scroll al final
        mensajesChat.scrollTop = mensajesChat.scrollHeight;
    }

    /**
     * Escapa HTML para prevenir XSS
     * @param {string} texto - Texto a escapar
     * @returns {string} Texto escapado
     */
    escaparHTML(texto) {
        const div = document.createElement('div');
        div.textContent = texto;
        return div.innerHTML;
    }

    /**
     * Muestra una notificación en el tablero
     * @param {string} mensaje - Mensaje a mostrar
     * @param {number} duracion - Duración en ms
     */
    mostrarNotificacion(mensaje, duracion = 2000) {
        const notificacion = document.getElementById('notificacion-juego');
        notificacion.textContent = mensaje;
        notificacion.classList.remove('oculto');

        setTimeout(() => {
            notificacion.classList.add('oculto');
        }, duracion);
    }

    /**
     * Muestra el modal de victoria
     * @param {Object} ganador - Datos del ganador
     */
    mostrarVictoria(ganador) {
        const modal = document.getElementById('modal-victoria');
        const mensajeVictoria = document.getElementById('mensaje-victoria');

        mensajeVictoria.textContent = `${ganador.avatar} ${ganador.nombre} ha ganado la partida!`;
        modal.classList.remove('oculto');
    }

    /**
     * Habilita o deshabilita el botón de lanzar dados
     * @param {boolean} habilitado - Estado del botón
     */
    habilitarBotonDados(habilitado) {
        const btnLanzar = document.getElementById('btn-lanzar-dados');
        btnLanzar.disabled = !habilitado;
    }
}
