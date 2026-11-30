import type { DiscoverMoviesResponse, Genre, MovieFilters } from '../types/movie';

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(path, { signal });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error?.message || 'We couldn’t load the movies. Please try again.');
  }
  return response.json() as Promise<T>;
}

export function fetchMovies(filters: MovieFilters, signal?: AbortSignal) {
  const query = new URLSearchParams({ sortBy: filters.sortBy });
  if (filters.genre !== undefined) query.set('genre', String(filters.genre));
  if (filters.year !== undefined) query.set('year', String(filters.year));
  return get<DiscoverMoviesResponse>(`/api/movies?${query}`, signal);
}
export const fetchGenres = (signal?: AbortSignal) =>
  get<{ genres: Genre[] }>('/api/genres', signal);
