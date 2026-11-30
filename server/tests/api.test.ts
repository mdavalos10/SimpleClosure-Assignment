import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createTmdbService } from '../src/services/tmdb.service.js';

const upstreamMovie = {
  id: 157336,
  title: 'Interstellar',
  overview: 'Explorers journey beyond this galaxy.',
  poster_path: '/poster.jpg',
  backdrop_path: '/backdrop.jpg',
  release_date: '2014-11-05',
  vote_average: 8.5,
  vote_count: 35000,
  genre_ids: [878, 18],
  extra_private_field: 'not in API response',
};
const responseBody = { results: [upstreamMovie], total_results: 120 };
const makeFetch = () => vi.fn<typeof fetch>().mockResolvedValue(Response.json(responseBody));
const makeApp = (fetcher = makeFetch()) => createApp(createTmdbService('test-secret-key', fetcher));

describe('movie discovery API', () => {
  it('normalizes movies and maps valid filters to TMDB', async () => {
    const fetcher = makeFetch();
    const result = await request(makeApp(fetcher)).get(
      '/api/movies?genre=878&year=2014&sortBy=vote_average.desc',
    );
    expect(result.status).toBe(200);
    expect(result.body).toEqual({
      movies: [
        {
          id: 157336,
          title: 'Interstellar',
          overview: upstreamMovie.overview,
          posterPath: '/poster.jpg',
          backdropPath: '/backdrop.jpg',
          releaseDate: '2014-11-05',
          rating: 8.5,
          voteCount: 35000,
          genreIds: [878, 18],
        },
      ],
      totalResults: 120,
    });
    const url = new URL(String(fetcher.mock.calls[0][0]));
    expect(url.origin + url.pathname).toBe('https://api.themoviedb.org/3/discover/movie');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      api_key: 'test-secret-key',
      with_genres: '878',
      primary_release_year: '2014',
      sort_by: 'vote_average.desc',
      include_adult: 'false',
      language: 'en-US',
      page: '1',
      'vote_count.gte': '100',
    });
    expect(fetcher.mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.stringify(result.body)).not.toContain('test-secret-key');
  });

  it('defaults to popularity and omits optional filters and vote threshold', async () => {
    const fetcher = makeFetch();
    await request(makeApp(fetcher)).get('/api/movies').expect(200);
    const query = new URL(String(fetcher.mock.calls[0][0])).searchParams;
    expect(query.get('sort_by')).toBe('popularity.desc');
    for (const name of ['with_genres', 'primary_release_year', 'vote_count.gte'])
      expect(query.has(name)).toBe(false);
  });

  it.each([
    'genre=-1',
    'genre=abc',
    'genre=0',
    'genre=1.5',
    'genre=28&genre=12',
    'genre[]=28',
    'year=1887',
    `year=${new Date().getFullYear() + 1}`,
    'year=2020.5',
    'sortBy=title.asc',
    'page=2',
    'api_key=override',
  ])('rejects invalid query %s before calling TMDB', async (query) => {
    const fetcher = makeFetch();
    const result = await request(makeApp(fetcher)).get(`/api/movies?${query}`);
    expect(result.status).toBe(400);
    expect(result.body.error.message).toBe('Invalid movie filters.');
    expect(result.body.error.details.length).toBeGreaterThan(0);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each([
    'popularity.asc',
    'vote_average.asc',
    'primary_release_date.desc',
    'primary_release_date.asc',
  ])('accepts supported sorting %s', async (sort) => {
    const fetcher = makeFetch();
    await request(makeApp(fetcher)).get(`/api/movies?sortBy=${sort}`).expect(200);
    const query = new URL(String(fetcher.mock.calls[0][0])).searchParams;
    expect(query.get('sort_by')).toBe(sort);
    expect(query.has('vote_count.gte')).toBe(sort.startsWith('vote_average.'));
  });

  it('handles absent optional movie metadata', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json({
        results: [{ id: 1, title: 'Unknown', vote_average: 0, vote_count: 0, genre_ids: [] }],
        total_results: 1,
      }),
    );
    const result = await request(makeApp(fetcher)).get('/api/movies').expect(200);
    expect(result.body.movies[0]).toMatchObject({
      posterPath: null,
      backdropPath: null,
      overview: '',
      releaseDate: '',
    });
  });

  it('returns empty results without treating them as an error', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json({ results: [], total_results: 0 }));
    const result = await request(makeApp(fetcher)).get('/api/movies').expect(200);
    expect(result.body).toEqual({ movies: [], totalResults: 0 });
  });

  it.each([401, 429, 500])('sanitizes upstream HTTP %s failures', async (status) => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('secret upstream detail', { status }));
    const result = await request(makeApp(fetcher)).get('/api/movies').expect(502);
    expect(JSON.stringify(result.body)).not.toMatch(/secret|stack|api_key/);
  });

  it('sanitizes network errors', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new Error('https://api.themoviedb.org?api_key=test-secret-key'));
    const result = await request(makeApp(fetcher)).get('/api/movies').expect(502);
    expect(JSON.stringify(result.body)).not.toMatch(/test-secret-key|api_key|stack/);
  });

  it.each([{}, { results: [{ id: 1 }], total_results: 1 }])(
    'handles malformed upstream JSON',
    async (body) => {
      const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json(body));
      await request(makeApp(fetcher)).get('/api/movies').expect(502);
    },
  );

  it('handles upstream non-JSON responses', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response('<html>Error</html>'));
    await request(makeApp(fetcher)).get('/api/movies').expect(502);
  });

  it('actually aborts an unresponsive upstream request and returns 504', async () => {
    const fetcher = vi.fn<typeof fetch>().mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(init.signal?.reason), {
            once: true,
          });
        }),
    );
    const result = await request(createApp(createTmdbService('test-secret-key', fetcher, 15)))
      .get('/api/movies')
      .expect(504);
    expect(result.body.error.message).toContain('too long');
  });

  it('returns safe unexpected internal errors and JSON 404s', async () => {
    const app = createApp({
      discover: async () => {
        throw new Error('secret stack details');
      },
      genres: async () => [],
    });
    const result = await request(app).get('/api/movies').expect(500);
    expect(result.body).toEqual({ error: { message: 'Something went wrong. Please try again.' } });
    await request(app).get('/api/unknown').expect(404);
  });
});

describe('genres API', () => {
  it('returns only genre IDs and names from the correct endpoint', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        Response.json({ genres: [{ id: 878, name: 'Science Fiction', extra: true }] }),
      );
    const result = await request(makeApp(fetcher)).get('/api/genres').expect(200);
    expect(result.body).toEqual({ genres: [{ id: 878, name: 'Science Fiction' }] });
    expect(new URL(String(fetcher.mock.calls[0][0])).pathname).toBe('/3/genre/movie/list');
  });
  it('rejects unsupported query parameters', async () => {
    const fetcher = makeFetch();
    await request(makeApp(fetcher)).get('/api/genres?language=de').expect(400);
    expect(fetcher).not.toHaveBeenCalled();
  });
});
