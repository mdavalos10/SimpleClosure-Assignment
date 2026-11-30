import { SORT_OPTIONS, type MovieFilters } from '../types/movie';

export const currentYear = new Date().getFullYear();
export const defaultFilters: MovieFilters = { year: currentYear, sortBy: 'popularity.desc' };
export const imageUrl = (path: string | null, size: 'w500' | 'w1280' = 'w500') =>
  path && /^\/[\w.-]+$/.test(path) ? `https://image.tmdb.org/t/p/${size}${path}` : undefined;
export const releaseYear = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.slice(0, 4) : 'Year unavailable';
export const releaseDate = (date: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'Release date unavailable';
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(parsed.getTime())
    ? 'Release date unavailable'
    : new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(parsed);
};

export function readFilters(search: string): MovieFilters {
  const params = new URLSearchParams(search);
  if (![...params.keys()].some((key) => ['genre', 'year', 'sortBy'].includes(key)))
    return { ...defaultFilters };
  const genre = Number(params.get('genre'));
  const year = Number(params.get('year'));
  const sort = params.get('sortBy');
  return {
    genre: Number.isSafeInteger(genre) && genre > 0 ? genre : undefined,
    year: Number.isInteger(year) && year >= 1888 && year <= currentYear ? year : undefined,
    sortBy: SORT_OPTIONS.find(([value]) => value === sort)?.[0] ?? 'popularity.desc',
  };
}

export function filtersSearch(filters: MovieFilters) {
  const params = new URLSearchParams({ sortBy: filters.sortBy });
  if (filters.genre !== undefined) params.set('genre', String(filters.genre));
  if (filters.year !== undefined) params.set('year', String(filters.year));
  return `?${params}`;
}
