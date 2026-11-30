export interface Movie {
  id: number;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  rating: number;
  voteCount: number;
  genreIds: number[];
}
export interface Genre {
  id: number;
  name: string;
}
export interface DiscoverMoviesResponse {
  movies: Movie[];
  totalResults: number;
}
export const SORT_OPTIONS = [
  ['popularity.desc', 'Most popular'],
  ['popularity.asc', 'Least popular'],
  ['vote_average.desc', 'Highest rated'],
  ['vote_average.asc', 'Lowest rated'],
  ['primary_release_date.desc', 'Newest first'],
  ['primary_release_date.asc', 'Oldest first'],
] as const;
export type SortBy = (typeof SORT_OPTIONS)[number][0];
export interface MovieFilters {
  genre?: number;
  year?: number;
  sortBy: SortBy;
}
