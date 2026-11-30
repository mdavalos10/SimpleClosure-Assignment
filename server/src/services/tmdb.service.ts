import Joi from 'joi';
import { HttpError } from '../middleware/errorHandler.js';
import type { DiscoverFilters } from '../schemas/movies.schema.js';
import type { DiscoverMoviesResponse, Genre, MovieService, TmdbMovie } from '../types/tmdb.js';

const movieSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
  title: Joi.string().required(),
  overview: Joi.string().allow('').default(''),
  poster_path: Joi.string()
    .pattern(/^\/[\w.-]+$/)
    .allow(null)
    .default(null),
  backdrop_path: Joi.string()
    .pattern(/^\/[\w.-]+$/)
    .allow(null)
    .default(null),
  release_date: Joi.string().allow('').default(''),
  vote_average: Joi.number().min(0).max(10).required(),
  vote_count: Joi.number().integer().min(0).required(),
  genre_ids: Joi.array().items(Joi.number().integer()).required(),
}).unknown(true);

const discoverSchema = Joi.object({
  results: Joi.array().items(movieSchema).required(),
  total_results: Joi.number().integer().min(0).required(),
}).unknown(true);
const genresSchema = Joi.object({
  genres: Joi.array()
    .items(
      Joi.object({
        id: Joi.number().integer().positive().required(),
        name: Joi.string().required(),
      }).unknown(true),
    )
    .required(),
}).unknown(true);

export function createTmdbService(
  apiKey: string,
  fetcher: typeof fetch = fetch,
  timeoutMs = 8_000,
): MovieService {
  async function request(path: string, params: URLSearchParams, schema: Joi.ObjectSchema) {
    const url = new URL(`https://api.themoviedb.org/3${path}`);
    params.set('api_key', apiKey);
    params.set('language', 'en-US');
    url.search = params.toString();
    const signal = AbortSignal.timeout(timeoutMs);
    try {
      const response = await fetcher(url, { signal, headers: { Accept: 'application/json' } });
      if (!response.ok)
        throw new HttpError(502, 'The movie service is unavailable. Please try again shortly.');
      const { value, error } = schema.validate(await response.json());
      if (error)
        throw new HttpError(
          502,
          'The movie service returned an unexpected response. Please try again.',
        );
      return value;
    } catch (error) {
      if (signal.aborted || (error instanceof Error && error.name === 'TimeoutError')) {
        throw new HttpError(504, 'The movie service took too long to respond. Please try again.');
      }
      if (error instanceof HttpError) throw error;
      throw new HttpError(502, 'Unable to reach the movie service. Please try again shortly.');
    }
  }

  return {
    async discover(filters: DiscoverFilters): Promise<DiscoverMoviesResponse> {
      const params = new URLSearchParams({
        sort_by: filters.sortBy,
        include_adult: 'false',
        page: '1',
      });
      if (filters.genre !== undefined) params.set('with_genres', String(filters.genre));
      if (filters.year !== undefined) params.set('primary_release_year', String(filters.year));
      if (filters.sortBy.startsWith('vote_average.')) params.set('vote_count.gte', '100');
      const data = (await request('/discover/movie', params, discoverSchema)) as {
        results: TmdbMovie[];
        total_results: number;
      };
      return {
        movies: data.results.map((movie) => ({
          id: movie.id,
          title: movie.title,
          overview: movie.overview,
          posterPath: movie.poster_path,
          backdropPath: movie.backdrop_path,
          releaseDate: movie.release_date,
          rating: movie.vote_average,
          voteCount: movie.vote_count,
          genreIds: movie.genre_ids,
        })),
        totalResults: data.total_results,
      };
    },
    async genres(): Promise<Genre[]> {
      const data = (await request('/genre/movie/list', new URLSearchParams(), genresSchema)) as {
        genres: Genre[];
      };
      return data.genres.map(({ id, name }) => ({ id, name }));
    },
  };
}
