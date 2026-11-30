import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { createTmdbService } from './services/tmdb.service.js';

try {
  const env = loadEnv();
  const server = createApp(createTmdbService(env.TMDB_API_KEY)).listen(
    env.PORT,
    '127.0.0.1',
    () => {
      console.info(`CineScope API listening on http://localhost:${env.PORT}`);
    },
  );
  server.on('error', () => {
    console.error('Could not start the API. Check that PORT is available.');
    process.exit(1);
  });
  const shutdown = () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 5_000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Unable to start the API.');
  process.exit(1);
}
