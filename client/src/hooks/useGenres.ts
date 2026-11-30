import { useQuery } from '@tanstack/react-query';
import { fetchGenres } from '../api/movies.api';

export function useGenres() {
  return useQuery({
    queryKey: ['genres'],
    queryFn: ({ signal }) => fetchGenres(signal),
    staleTime: 60 * 60 * 1000,
    retry: 1,
  });
}
