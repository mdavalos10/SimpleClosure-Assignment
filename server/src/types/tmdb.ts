export interface TmdbMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
}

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

export interface MovieService {
  discover(
    filters: import('../schemas/movies.schema.js').DiscoverFilters,
  ): Promise<DiscoverMoviesResponse>;
  genres(): Promise<Genre[]>;
}
