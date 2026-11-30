import express from 'express';
import { moviesRouter } from './routes/movies.routes.js';
import { genresRouter } from './routes/genres.routes.js';
import { errorHandler } from './middleware/errorHandler.js';
import type { MovieService } from './types/tmdb.js';

export function createApp(service: MovieService) {
  const app = express();
  app.disable('x-powered-by');
  app.set('query parser', 'simple');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });
  app.use('/api/movies', moviesRouter(service));
  app.use('/api/genres', genresRouter(service));
  app.use((_req, res) => {
    res.status(404).json({ error: { message: 'Endpoint not found.' } });
  });
  app.use(errorHandler);
  return app;
}
