import { Router } from 'express';
import { discoverMoviesSchema } from '../schemas/movies.schema.js';
import { HttpError } from '../middleware/errorHandler.js';
import type { MovieService } from '../types/tmdb.js';

export function moviesRouter(service: MovieService) {
  const router = Router();
  router.get('/', async (req, res) => {
    const { value, error } = discoverMoviesSchema.validate(req.query, { abortEarly: false });
    if (error)
      throw new HttpError(
        400,
        'Invalid movie filters.',
        error.details.map((detail) => detail.message),
      );
    res.json(await service.discover(value));
  });
  return router;
}
