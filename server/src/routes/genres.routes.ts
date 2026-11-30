import { Router } from 'express';
import type { MovieService } from '../types/tmdb.js';
import { HttpError } from '../middleware/errorHandler.js';

export function genresRouter(service: MovieService) {
  const router = Router();
  router.get('/', async (req, res) => {
    if (Object.keys(req.query).length)
      throw new HttpError(400, 'The genres endpoint does not accept query parameters.');
    res.json({ genres: await service.genres() });
  });
  return router;
}
