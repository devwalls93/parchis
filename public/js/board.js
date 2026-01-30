/**
 * Tablero de Parchís - Circuito Rectangular Completo
 */

class BoardRenderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);

        // Configurar tamaño del canvas
        this.canvas.width = 900;
        this.canvas.height = 900;

        this.ctx = this.canvas.getContext('2d');
        this.fichas = {};

        this.colores = {
            ROJO: '#ef4444',
            AZUL: '#3b82f6',
            AMARILLO: '#fbbf24',
            VERDE: '#10b981'
        };

        this.S = 28; // Tamaño casilla
        this.C = 450; // Centro (ajustado para canvas más grande)
        this.casillas = [];

        this.crearCircuitoRectangular();
        this.dibujar();
    }

    crearCircuitoRectangular() {
        const S = this.S;
        const C = this.C;

        // Circuito rectangular de 68 casillas con doble fila y esquinas
        // Casillas especiales: 0 (salida AMARILLO), 17 (ROJO), 34 (AZUL), 51 (VERDE)

        // BRAZO INFERIOR EXTERIOR (0-7) - salida AMARILLO
        for (let i = 0; i < 8; i++) {
            this.casillas.push({
                x: C - 3 * S + i * S,
                y: C + 2 * S,
                segura: i === 4,
                especial: i === 0 // Casilla 0
            });
        }

        // ESQUINA INFERIOR DERECHA (8-11)
        this.casillas.push({ x: C + 2 * S, y: C + 2 * S, segura: false }); // 8
        this.casillas.push({ x: C + 3 * S, y: C + 2 * S, segura: false }); // 9
        this.casillas.push({ x: C + 3 * S, y: C + S, segura: false });   // 10
        this.casillas.push({ x: C + 3 * S, y: C, segura: false });       // 11

        // BRAZO DERECHO EXTERIOR (12-16)
        for (let i = 0; i < 5; i++) {
            this.casillas.push({
                x: C + 3 * S,
                y: C - i * S,
                segura: i === 3
            });
        }

        // Casilla 17 - Entrada ROJO (especial)
        this.casillas.push({ x: C + 3 * S, y: C - 2 * S, segura: false, especial: true }); // 17

        // ESQUINA SUPERIOR DERECHA (18-21)
        this.casillas.push({ x: C + 2 * S, y: C - 2 * S, segura: false }); // 18
        this.casillas.push({ x: C + 2 * S, y: C - 3 * S, segura: false }); // 19
        this.casillas.push({ x: C + S, y: C - 3 * S, segura: false });   // 20
        this.casillas.push({ x: C, y: C - 3 * S, segura: false });       // 21

        // BRAZO SUPERIOR EXTERIOR (22-26)
        for (let i = 0; i < 5; i++) {
            this.casillas.push({
                x: C - i * S,
                y: C - 3 * S,
                segura: i === 3
            });
        }

        // Casilla 27 + continuación superior
        this.casillas.push({ x: C - 2 * S, y: C - 3 * S, segura: false }); // 27
        this.casillas.push({ x: C - 3 * S, y: C - 3 * S, segura: false }); // 28
        this.casillas.push({ x: C - 3 * S, y: C - 2 * S, segura: false }); // 29
        this.casillas.push({ x: C - 3 * S, y: C - S, segura: false });   // 30
        this.casillas.push({ x: C - 3 * S, y: C, segura: false });       // 31

        // BRAZO IZQUIERDO EXTERIOR (32-33)
        this.casillas.push({ x: C - 3 * S, y: C + S, segura: false });   // 32
        this.casillas.push({ x: C - 3 * S, y: C + 2 * S, segura: false });  // 33

        // Casilla 34 - Entrada AZUL (especial)
        this.casillas.push({ x: C - 2 * S, y: C + 2 * S, segura: false, especial: true }); // 34

        // ESQUINA INFERIOR IZQUIERDA (35-38)
        this.casillas.push({ x: C - 2 * S, y: C + 3 * S, segura: false }); // 35
        this.casillas.push({ x: C - S, y: C + 3 * S, segura: false });   // 36
        this.casillas.push({ x: C - S, y: C + 2 * S, segura: false });   // 37
        this.casillas.push({ x: C - S, y: C + S, segura: false });     // 38

        // Transición al circuito interior
        this.casillas.push({ x: C - S, y: C, segura: false });         // 39
        this.casillas.push({ x: C, y: C + S, segura: false });         // 40

        // BRAZO INFERIOR INTERIOR (41-47)
        for (let i = 0; i < 7; i++) {
            this.casillas.push({
                x: C + i * S,
                y: C + S,
                segura: i === 3
            });
        }

        // Transición derecha
        this.casillas.push({ x: C + 2 * S, y: C + S, segura: false });   // 48
        this.casillas.push({ x: C + 2 * S, y: C, segura: false });       // 49
        this.casillas.push({ x: C + 2 * S, y: C - S, segura: false });   // 50

        // Casilla 51 - Entrada VERDE (especial)
        this.casillas.push({ x: C + 2 * S, y: C - 2 * S, segura: false, especial: true }); // 51

        // BRAZO SUPERIOR INTERIOR (52-58)
        for (let i = 0; i < 7; i++) {
            this.casillas.push({
                x: C + 2 * S - i * S,
                y: C - S,
                segura: i === 3
            });
        }

        // Transición izquierda (59-62)
        this.casillas.push({ x: C - 2 * S, y: C - S, segura: false });   // 59
        this.casillas.push({ x: C - 2 * S, y: C, segura: false });       // 60
        this.casillas.push({ x: C - 2 * S, y: C + S, segura: false });   // 61
        this.casillas.push({ x: C - S, y: C + S, segura: false });     // 62

        // Completar hasta 68
        for (let i = 0; i < 5; i++) {
            this.casillas.push({
                x: C - S + i * S,
                y: C + S,
                segura: false,
                especial: (63 + i) === 67 // Casilla 67 cerca de completar circuito
            });
        }

        // Casilla 68 si falta
        if (this.casillas.length < 68) {
            this.casillas.push({ x: C, y: C + 2 * S, segura: false, especial: true }); // 68
        }
    }

    dibujarTablero() {
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, 800, 800);

        this.dibujarCasas();
        this.dibujarCentro();
        this.dibujarPasarelas();
        this.dibujarCasillas();
    }

    dibujarCasas() {
        const C = this.C;
        const offset = 250;
        const size = 110;

        const casas = [
            { c: 'AMARILLO', x: C - offset, y: C + offset },
            { c: 'ROJO', x: C + offset, y: C + offset },
            { c: 'AZUL', x: C + offset, y: C - offset },
            { c: 'VERDE', x: C - offset, y: C - offset }
        ];

        casas.forEach(({ c, x, y }) => {
            this.ctx.fillStyle = this.colores[c];
            this.ctx.globalAlpha = 0.2;
            this.ctx.fillRect(x - size / 2, y - size / 2, size, size);
            this.ctx.globalAlpha = 1;
            this.ctx.strokeStyle = this.colores[c];
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(x - size / 2, y - size / 2, size, size);

            for (let i = 0; i < 2; i++) {
                for (let j = 0; j < 2; j++) {
                    this.ctx.beginPath();
                    this.ctx.arc(x - 20 + i * 40, y - 20 + j * 40, 10, 0, Math.PI * 2);
                    this.ctx.strokeStyle = this.colores[c];
                    this.ctx.lineWidth = 2;
                    this.ctx.stroke();
                }
            }
        });
    }

    dibujarCentro() {
        const C = this.C;
        const R = 55;

        const triangulos = [
            { c: 'AMARILLO', pts: [[C, C], [C - R, C], [C, C + R]] },
            { c: 'ROJO', pts: [[C, C], [C + R, C], [C, C + R]] },
            { c: 'AZUL', pts: [[C, C], [C + R, C], [C, C - R]] },
            { c: 'VERDE', pts: [[C, C], [C - R, C], [C, C - R]] }
        ];

        triangulos.forEach(({ c, pts }) => {
            this.ctx.beginPath();
            this.ctx.moveTo(pts[0][0], pts[0][1]);
            this.ctx.lineTo(pts[1][0], pts[1][1]);
            this.ctx.lineTo(pts[2][0], pts[2][1]);
            this.ctx.closePath();
            this.ctx.fillStyle = this.colores[c];
            this.ctx.globalAlpha = 0.6;
            this.ctx.fill();
            this.ctx.globalAlpha = 1;
            this.ctx.strokeStyle = '#fff';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        });

        this.ctx.beginPath();
        this.ctx.arc(C, C, 10, 0, Math.PI * 2);
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fill();
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }

    dibujarPasarelas() {
        const C = this.C;
        const S = this.S;

        const pasarelas = [
            { c: 'AMARILLO', inicio: [C - 7 * S, C], dir: [1, 0] },
            { c: 'ROJO', inicio: [C, C + 7 * S], dir: [0, -1] },
            { c: 'AZUL', inicio: [C + 7 * S, C], dir: [-1, 0] },
            { c: 'VERDE', inicio: [C, C - 7 * S], dir: [0, 1] }
        ];

        pasarelas.forEach(({ c, inicio, dir }) => {
            for (let i = 0; i < 7; i++) {
                const x = inicio[0] + i * dir[0] * S;
                const y = inicio[1] + i * dir[1] * S;
                this.ctx.fillStyle = i === 6 ? this.colores[c] : this.colores[c] + '40';
                this.ctx.fillRect(x - S / 2, y - S / 2, S, S);
                this.ctx.strokeStyle = this.colores[c];
                this.ctx.lineWidth = 1;
                this.ctx.strokeRect(x - S / 2, y - S / 2, S, S);
            }
        });
    }

    dibujarCasillas() {
        const S = this.S;

        this.casillas.forEach((cas, i) => {
            // Colores especiales para casillas clave
            let fillColor;
            if (cas.especial) {
                fillColor = 'rgba(255, 215, 0, 0.3)'; // Dorado para 0, 17, 34, 51, 68
            } else if (cas.segura) {
                fillColor = 'rgba(16,185,129,0.15)';
            } else {
                fillColor = 'rgba(255,255,255,0.05)';
            }

            this.ctx.fillStyle = fillColor;
            this.ctx.fillRect(cas.x - S / 2, cas.y - S / 2, S, S);
            this.ctx.strokeStyle = cas.especial ? 'rgba(255,215,0,0.6)' : 'rgba(255,255,255,0.15)';
            this.ctx.lineWidth = cas.especial ? 2 : 1;
            this.ctx.strokeRect(cas.x - S / 2, cas.y - S / 2, S, S);

            // Números más grandes y legibles
            this.ctx.fillStyle = cas.especial ? 'rgba(255,215,0,1)' : 'rgba(255,255,255,0.5)';
            this.ctx.font = cas.especial ? 'bold 12px Poppins' : 'bold 11px Poppins';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(i, cas.x, cas.y);

            if (cas.segura) {
                this.ctx.fillStyle = '#10b981';
                this.ctx.font = 'bold 16px Arial';
                this.ctx.fillText('★', cas.x, cas.y);
            }
        });
    }

    actualizarFichas(fichas) {
        this.fichas = fichas;
        this.dibujar();
    }

    dibujarFichas() {
        const C = this.C;
        const S = this.S;
        const offset = 250;

        Object.keys(this.fichas).forEach(color => {
            this.fichas[color].forEach((ficha, idx) => {
                let x, y;

                if (ficha.estado === 'EN_CASA') {
                    const casas = {
                        AMARILLO: [C - offset, C + offset],
                        ROJO: [C + offset, C + offset],
                        AZUL: [C + offset, C - offset],
                        VERDE: [C - offset, C - offset]
                    };
                    const [cx, cy] = casas[color];
                    x = cx - 20 + (idx % 2) * 40;
                    y = cy - 20 + Math.floor(idx / 2) * 40;

                } else if (ficha.estado === 'EN_TABLERO') {
                    const cas = this.casillas[ficha.posicion];
                    if (cas) { x = cas.x; y = cas.y; }

                } else if (ficha.estado === 'EN_META') {
                    const pasarelas = {
                        AMARILLO: [C - 7 * S, C, 1, 0],
                        ROJO: [C, C + 7 * S, 0, -1],
                        AZUL: [C + 7 * S, C, -1, 0],
                        VERDE: [C, C - 7 * S, 0, 1]
                    };
                    const [ix, iy, dx, dy] = pasarelas[color];
                    x = ix + ficha.posicionMeta * dx * S;
                    y = iy + ficha.posicionMeta * dy * S;

                } else {
                    return;
                }

                if (x && y) {
                    this.ctx.beginPath();
                    this.ctx.arc(x, y, 11, 0, Math.PI * 2);
                    this.ctx.fillStyle = this.colores[color];
                    this.ctx.fill();
                    this.ctx.strokeStyle = '#fff';
                    this.ctx.lineWidth = 2;
                    this.ctx.stroke();

                    this.ctx.fillStyle = '#fff';
                    this.ctx.font = 'bold 9px Poppins';
                    this.ctx.textAlign = 'center';
                    this.ctx.textBaseline = 'middle';
                    this.ctx.fillText(idx + 1, x, y);
                }
            });
        });
    }

    dibujar() {
        this.dibujarTablero();
        this.dibujarFichas();
    }
}
