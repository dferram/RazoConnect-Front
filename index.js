// HTTP composition lives in app.js; this entrypoint owns process lifecycle.
const app = require('./app');
const db = require('./db');
const { initRedisClient, closeRedisConnection } = require('./config/redisClient');
const { scheduleDailyMaintenance } = require('./cron/dailyMaintenance');
const logger = require('./utils/logger');
const PORT = process.env.PORT || 3000;

// Iniciar el servidor solo si NO estamos en modo test
let server;
if (process.env.NODE_ENV !== 'test') {
  server = app.listen(PORT, async () => {
    logger.info('Servidor iniciado', { port: PORT });

    // Probar conexión a la base de datos
    await db.testConnection();

    // Inicializar Redis para gestión de refresh tokens
    try {
      await initRedisClient();
      logger.info('Redis cliente inicializado');
    } catch (error) {
      logger.error('Redis inicialización fallida', { error: error.message });
      logger.warn('Sistema continuará sin Redis');
    }

    scheduleDailyMaintenance();
    logger.info('Sistema de mantenimiento diario activado');
  });
}

// ============================================================================
// GRACEFUL SHUTDOWN
// ============================================================================
// Cerrar conexiones correctamente al detener el servidor
const gracefulShutdown = async (signal) => {
  logger.info('Shutdown iniciado', { signal });
  
  const closeConnections = async () => {
    logger.info('Servidor HTTP cerrado');
    
    // Cerrar conexión de Redis
    try {
      await closeRedisConnection();
      logger.info('Redis desconectado');
    } catch (error) {
      logger.error('Error al cerrar Redis', { error: error.message });
    }
    
    // Cerrar pool de PostgreSQL
    try {
      await db.pool.end();
      logger.info('PostgreSQL desconectado');
    } catch (error) {
      logger.error('Error al cerrar PostgreSQL', { error: error.message });
    }
    
    logger.info('Proceso terminado correctamente');
    process.exit(0);
  };
  
  if (server) {
    server.close(closeConnections);
  } else {
    await closeConnections();
  }
  
  // Forzar cierre después de 10 segundos
  setTimeout(() => {
    logger.error('Forzando cierre después de timeout');
    process.exit(1);
  }, 10000);
};

// Escuchar señales de terminación
if (process.env.NODE_ENV !== 'test') {
  process.once('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.once('SIGINT', () => gracefulShutdown('SIGINT'));
}

module.exports = app;
