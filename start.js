/**
 * Script para iniciar el servidor con localtunnel
 * Crea un tunnel público para que tus amigos puedan conectarse
 */

const { spawn } = require('child_process');
const localtunnel = require('localtunnel');

const PORT = process.env.PORT || 3000;

console.log('🎮 Iniciando servidor de Parchís...\n');

// Iniciar servidor
const serverProcess = spawn('node', ['server/index.js'], {
    stdio: 'inherit',
    shell: true
});

// Esperar a que el servidor esté listo
setTimeout(async () => {
    try {
        console.log('\n🌐 Creando tunnel público con localtunnel...\n');

        const tunnel = await localtunnel({ port: PORT });

        console.log('╔═══════════════════════════════════════════════════════════════╗');
        console.log('║                                                               ║');
        console.log('║          🎲  PARCHÍS EN LÍNEA - SERVIDOR ACTIVO  🎲          ║');
        console.log('║                                                               ║');
        console.log('╚═══════════════════════════════════════════════════════════════╝\n');
        console.log(`📍 URL LOCAL:    http://localhost:${PORT}`);
        console.log(`🌍 URL PÚBLICA:  ${tunnel.url}\n`);
        console.log('╔═══════════════════════════════════════════════════════════════╗');
        console.log('║  COMPARTE LA URL PÚBLICA CON TUS AMIGOS PARA QUE SE UNAN    ║');
        console.log('╚═══════════════════════════════════════════════════════════════╝\n');
        console.log('💡 Presiona Ctrl+C para detener el servidor\n');

        tunnel.on('close', () => {
            console.log('🔴 Tunnel cerrado');
            process.exit();
        });

    } catch (error) {
        console.error('❌ Error al crear el tunnel:', error);
        console.log('\n💡 Intenta ejecutar: npm start\n');
        process.exit(1);
    }
}, 3000);

// Manejar cierre del proceso
process.on('SIGINT', () => {
    console.log('\n\n👋 Cerrando servidor...');
    serverProcess.kill();
    process.exit();
});
