import { Plus, Star } from 'lucide-react';
import type { Movie } from '../types/movie';
import { releaseYear } from '../utils/movies';
import { MoviePoster } from './MoviePoster';

export function MovieCard({
  movie,
  onSelect,
  eager = false,
}: {
  movie: Movie;
  onSelect: (movie: Movie) => void;
  eager?: boolean;
}) {
  return (
    <button
      className="movie-card group"
      onClick={() => onSelect(movie)}
      aria-label={`View details for ${movie.title}`}
    >
      <div className="poster-wrap">
        <MoviePoster
          key={movie.posterPath}
          path={movie.posterPath}
          title={movie.title}
          eager={eager}
        />
        <span className="rating">
          <Star size={12} fill="currentColor" aria-hidden="true" />
          {movie.voteCount ? movie.rating.toFixed(1) : 'NR'}
          <span className="sr-only"> out of 10</span>
        </span>
        <span className="poster-overlay">
          <span>
            <Plus size={16} aria-hidden="true" /> Explore film
          </span>
        </span>
      </div>
      <h3>{movie.title}</h3>
      <p>
        {releaseYear(movie.releaseDate)}
        <span>Movie</span>
      </p>
    </button>
  );
}
