import app from './app';
import { runMigrations } from './db/migrations';

const PORT = process.env.PORT || 3001;

async function startServer() {
  try {
    // Run database migrations before starting the server
    runMigrations();

    app.listen(PORT, () => {
      console.log(`[Server] Corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[Server] Error al iniciar:', error);
    process.exit(1);
  }
}

startServer();
