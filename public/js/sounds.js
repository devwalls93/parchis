/**
 * Sistema de efectos de sonido
 * Genera y reproduce sonidos usando Web Audio API
 */

class SoundManager {
    constructor() {
        this.audioContext = null;
        this.sounds = {};
        this.habilitado = true;
        this.volumen = 0.3;

        // Inicializar AudioContext de forma lazy (para evitar problemas de autoplay)
        this.inicializarAudioContext();
    }

    /**
     * Inicializa el contexto de audio
     */
    inicializarAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (error) {
            console.warn('Web Audio API no soportada:', error);
            this.habilitado = false;
        }
    }

    /**
     * Reproduce un tono
     * @param {number} frecuencia - Frecuencia en Hz
     * @param {number} duracion - Duración en segundos
     * @param {string} tipo - Tipo de onda ('sine', 'square', 'sawtooth', 'triangle')
     */
    reproducirTono(frecuencia, duracion, tipo = 'sine') {
        if (!this.habilitado || !this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.value = frecuencia;
        oscillator.type = tipo;

        gainNode.gain.setValueAtTime(this.volumen, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            this.audioContext.currentTime + duracion
        );

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duracion);
    }

    /**
     * Sonido de lanzamiento de dados
     */
    sonidoDado() {
        if (!this.habilitado) return;

        // Simular el sonido de dados con tonos rápidos
        const tiempoActual = this.audioContext.currentTime;

        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                const frecuencia = 200 + Math.random() * 100;
                this.reproducirTono(frecuencia, 0.05, 'square');
            }, i * 50);
        }
    }

    /**
     * Sonido de movimiento de ficha
     */
    sonidoMovimiento() {
        if (!this.habilitado) return;

        // Tono ascendente corto
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(
            600,
            this.audioContext.currentTime + 0.15
        );

        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(this.volumen * 0.5, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            this.audioContext.currentTime + 0.15
        );

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.15);
    }

    /**
     * Sonido de captura
     */
    sonidoCaptura() {
        if (!this.habilitado) return;

        // Tono descendente dramático
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(
            200,
            this.audioContext.currentTime + 0.3
        );

        oscillator.type = 'sawtooth';
        gainNode.gain.setValueAtTime(this.volumen * 0.7, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            this.audioContext.currentTime + 0.3
        );

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.3);
    }

    /**
     * Sonido de victoria
     */
    sonidoVictoria() {
        if (!this.habilitado) return;

        // Secuencia de tonos ascendentes (fanfarria)
        const notas = [523, 659, 784, 1047]; // Do, Mi, Sol, Do alto
        const duracionNota = 0.2;

        notas.forEach((frecuencia, index) => {
            setTimeout(() => {
                this.reproducirTono(frecuencia, duracionNota, 'triangle');
            }, index * duracionNota * 1000);
        });
    }

    /**
     * Sonido de notificación (chat)
     */
    sonidoNotificacion() {
        if (!this.habilitado) return;

        // Tono doble suave
        this.reproducirTono(600, 0.1, 'sine');
        setTimeout(() => {
            this.reproducirTono(800, 0.1, 'sine');
        }, 100);
    }

    /**
     * Sonido de turno extra (pares)
     */
    sonidoTurnoExtra() {
        if (!this.habilitado) return;

        // Secuencia rápida ascendente
        const notas = [440, 554, 659, 880];
        notas.forEach((frecuencia, index) => {
            setTimeout(() => {
                this.reproducirTono(frecuencia, 0.15, 'triangle');
            }, index * 80);
        });
    }

    /**
     * Alterna el sonido
     */
    alternarSonido() {
        this.habilitado = !this.habilitado;
        return this.habilitado;
    }

    /**
     * Establece el volumen
     * @param {number} nivel - Nivel de volumen (0.0 a 1.0)
     */
    establecerVolumen(nivel) {
        this.volumen = Math.max(0, Math.min(1, nivel));
    }
}

// Crear instancia global
const soundManager = new SoundManager();
