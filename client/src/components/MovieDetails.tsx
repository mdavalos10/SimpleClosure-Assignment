import { useEffect, useRef } from 'react';
import { Star, X } from 'lucide-react';
import type { Genre, Movie } from '../types/movie';
import { releaseDate, imageUrl } from '../utils/movies';
import { MoviePoster } from './MoviePoster';

export function MovieDetails({
  movie,
  genres,
  onClose,
}: {
  movie: Movie;
  genres: Genre[];
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);
  const genreNames = movie.genreIds
    .map((id) => genres.find((genre) => genre.id === id)?.name)
    .filter(Boolean);
  return (
    <dialog
      className="movie-dialog"
      ref={dialog}
      aria-labelledby="movie-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        )
          onClose();
      }}
    >
      <div
        className="dialog-backdrop"
        style={{
          backgroundImage: imageUrl(movie.backdropPath, 'w1280')
            ? `url(${imageUrl(movie.backdropPath, 'w1280')})`
            : undefined,
        }}
      />
      <button className="close-button" aria-label="Close movie details" onClick={onClose}>
        <X size={20} />
      </button>
      <div className="dialog-content">
        <div className="dialog-poster">
          <MoviePoster path={movie.posterPath} title={movie.title} eager />
        </div>
        <div className="dialog-copy">
          <p className="eyebrow">A closer look</p>
          <h2 id="movie-title">{movie.title}</h2>
          <p className="dialog-date">{releaseDate(movie.releaseDate)}</p>
          <p className="dialog-rating">
            <Star size={16} fill="currentColor" aria-hidden="true" />
            {movie.voteCount ? `${movie.rating.toFixed(1)} / 10` : 'Not yet rated'}
            <span>{movie.voteCount.toLocaleString()} votes</span>
          </p>
          {genreNames.length > 0 && (
            <div className="genre-tags">
              {genreNames.map((name) => (
                <span key={name}>{name}</span>
              ))}
            </div>
          )}
          <h3>The story</h3>
          <p className="overview">
            {movie.overview || 'No synopsis is available for this film yet.'}
          </p>
        </div>
      </div>
    </dialog>
  );
}
