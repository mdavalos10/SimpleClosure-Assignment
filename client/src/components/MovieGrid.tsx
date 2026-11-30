import type { Movie } from '../types/movie';
import { MovieCard } from './MovieCard';

export function MovieGrid({
  movies,
  onSelect,
}: {
  movies: Movie[];
  onSelect: (movie: Movie) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-5 md:gap-x-6">
      {movies.map((movie, index) => (
        <MovieCard key={movie.id} movie={movie} onSelect={onSelect} eager={index < 5} />
      ))}
    </div>
  );
}
