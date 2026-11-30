import { useQuery } from '@tanstack/react-query';
import { fetchMovies } from '../api/movies.api';
import type { MovieFilters } from '../types/movie';

export function useMovies(filters: MovieFilters) {
  return useQuery({
    queryKey: ['movies', filters],
    queryFn: ({ signal }) => fetchMovies(filters, signal),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
