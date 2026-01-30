# 🎲 Parchís Online - Juego Multijugador

Aplicación web de Parchís en línea para 4 jugadores con sincronización en tiempo real, chat integrado y efectos de sonido.

## 📋 Características

- ✅ **Partidas para 4 jugadores** con asignación automática de colores
- ✅ **Sincronización en tiempo real** usando Socket.io
- ✅ **Reglas completas del Parchís español**
  - 2 dados por turno
  - Turno extra al sacar pares (mismo número en ambos dados)
  - Sacar fichas con 5 (suma de dados)
  - Captura de fichas enemigas
  - Casillas seguras
  - Meta de 8 casillas
- ✅ **Chat en tiempo real** entre jugadores
- ✅ **Efectos de sonido** generados con Web Audio API
- ✅ **Diseño premium** con glassmorphism y animaciones
- ✅ **Tunnel automático** con localtunnel para jugar desde cualquier lugar

## 🎯 Requisitos

- **Node.js** versión 14 o superior
- Navegador web moderno (Chrome, Firefox, Edge, Safari)

## 🚀 Instalación

1. **Navega a la carpeta del proyecto:**
   ```bash
   cd c:\Users\desta\OneDrive\Documentos\parchis
   ```

2. **Instala las dependencias:**
   ```bash
   npm install
   ```

## 🎮 Cómo Jugar

### Iniciar el Servidor

Ejecuta el siguiente comando:

```bash
npm start
```

El script automáticamente:
1. Iniciará el servidor Node.js en el puerto 3000
2. Creará un tunnel público con localtunnel
3. Mostrará dos URLs:
   - **URL LOCAL**: Para jugar en tu red local
   - **URL PÚBLICA**: Para compartir con tus amigos

### Ejemplo de Salida

```
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║          🎲  PARCHÍS EN LÍNEA - SERVIDOR ACTIVO  🎲          ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝

📍 URL LOCAL:    http://localhost:3000
🌍 URL PÚBLICA:  https://xxxx-xx-xxx-xxx-xx.loca.lt

╔═══════════════════════════════════════════════════════════════╗
║  COMPARTE LA URL PÚBLICA CON TUS AMIGOS PARA QUE SE UNAN    ║
╚═══════════════════════════════════════════════════════════════╝
```

### Unirse al Juego

1. Abre la URL en tu navegador
2. Ingresa tu nombre
3. Selecciona un avatar
4. Haz clic en "Unirse a la Sala"
5. Espera a que los 4 jugadores se conecten
6. ¡El juego comenzará automáticamente!

## 📖 Reglas del Juego

### Objetivo
Ser el primero en meter las 4 fichas en la meta.

### Mecánica de Dados
- Se lanzan **2 dados** en cada turno
- Si sacas **pares** (mismo número en ambos dados), obtienes otro turno
- Puedes mover con la suma de ambos dados o con cada dado individualmente

### Movimientos
- **Sacar fichas**: Necesitas que la suma de los dados sea **5**
- **Mover fichas**: Usa la suma o cada dado por separado
- **Captura**: Si caes en una casilla ocupada por un enemigo (excepto casillas seguras), lo capturas
- **Casillas seguras**: Marcadas con ★, no se puede capturar aquí
- **Meta**: Últimas 8 casillas de tu color, debes llegar exacto

### Colores
- 🔴 **ROJO** - Jugador 1
- 🔵 **AZUL** - Jugador 2
- 🟡 **AMARILLO** - Jugador 3
- 🟢 **VERDE** - Jugador 4

## 🎨 Características Técnicas

### Backend
- **Express**: Servidor HTTP
- **Socket.io**: WebSockets para tiempo real
- **Node.js**: Runtime

### Frontend
- **Vanilla JavaScript**: Sin frameworks pesados
- **Canvas API**: Renderizado del tablero
- **Web Audio API**: Efectos de sonido
- **CSS3**: Animaciones y glassmorphism

### Comunicación
- **Socket.io**: Eventos bidireccionales en tiempo real
- **Localtunnel**: Tunnel HTTPS para acceso externo

## 🛠️ Comandos Disponibles

```bash
# Iniciar con tunnel (recomendado)
npm start

# Solo iniciar servidor local (sin tunnel)
npm run dev
```

## 🔧 Solución de Problemas

### El tunnel no funciona
- Algunos navegadores o antivirus bloquean localtunnel
- Alternativa: Usa la URL local si todos están en la misma red
- Considera instalar ngrok como alternativa

### No se conectan los jugadores
- Verifica que el servidor esté corriendo
- Asegúrate de compartir la URL correcta
- Revisa el firewall de tu computadora

### Los sonidos no se reproducen
- Algunos navegadores requieren interacción del usuario primero
- Haz clic en cualquier parte de la página antes de que empiecen los sonidos

## 👥 Créditos

Desarrollado como aplicación de Parchís multijugador en línea.

## 📄 Licencia

MIT License - Libre para usar y modificar.

---

¡Disfruta jugando Parchís con tus amigos! 🎲🎉
