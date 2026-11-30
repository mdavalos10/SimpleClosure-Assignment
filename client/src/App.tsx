import { useEffect, useState } from 'react';
import { Aperture, Sparkles, X } from 'lucide-react';
import { Header } from './components/Header';
import { MovieFilters } from './components/MovieFilters';
import { MovieGrid } from './components/MovieGrid';
import { MovieSkeleton } from './components/MovieSkeleton';
import { MovieDetails } from './components/MovieDetails';
import { ErrorState } from './components/ErrorState';
import { EmptyState } from './components/EmptyState';
import { useMovies } from './hooks/useMovies';
import { useGenres } from './hooks/useGenres';
import { defaultFilters, filtersSearch, readFilters } from './utils/movies';
import type { Movie, MovieFilters as Filters } from './types/movie';

export default function App() {
  const [filters, setFilters] = useState(() => readFilters(window.location.search));
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const movies = useMovies(filters);
  const genres = useGenres();
  const genreList = genres.data?.genres ?? [];
  const genreName = genreList.find((genre) => genre.id === filters.genre)?.name;

  useEffect(() => {
    const onPopState = () => {
      setFilters(readFilters(window.location.search));
      setSelectedMovie(null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  function changeFilters(next: Filters) {
    setFilters(next);
    window.history.pushState(
      null,
      '',
      `${window.location.pathname}${filtersSearch(next)}${window.location.hash}`,
    );
  }
  const resetFilters = () => changeFilters({ ...defaultFilters });

  return (
    <>
      <a href="#discover" className="skip-link">
        Skip to movies
      </a>
      <Header />
      <main className="page-width">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit orbit-three" />
            <Aperture className="hero-aperture" strokeWidth={0.65} />
            <span className="hero-star star-one">✦</span>
            <span className="hero-star star-two">✦</span>
          </div>
          <div className="hero-copy">
            <p className="eyebrow">
              <span />
              For the love of a good story
            </p>
            <h1 id="hero-title">
              Find your next
              <br />
              <em>favorite.</em>
            </h1>
            <p className="hero-description">
              New worlds. Unforgettable stories.
              <br />
              Your next great movie is waiting to be discovered.
            </p>
            <a href="#discover" className="hero-link">
              <Sparkles size={16} aria-hidden="true" />
              Let’s find something good
            </a>
          </div>
          <div className="hero-caption" aria-hidden="true">
            LESS SCROLLING. MORE CINEMA.
          </div>
        </section>
        <section id="discover" className="discover-section" aria-labelledby="discover-title">
          <MovieFilters
            filters={filters}
            genres={genreList}
            genresLoading={genres.isPending}
            onChange={changeFilters}
            onReset={resetFilters}
          />
          {genres.isError && (
            <div className="genre-error" role="alert">
              Genres couldn’t be loaded. You can still browse by year and rating.{' '}
              <button onClick={() => void genres.refetch()}>Retry genres</button>
            </div>
          )}
          <div className="results-heading">
            <div>
              <p className="eyebrow section-eyebrow">Your next movie night</p>
              <h2 id="discover-title">
                Discover movies<span className="heading-dot">.</span>
              </h2>
            </div>
            <p className="results-count" role="status" aria-live="polite">
              {movies.isPending
                ? 'Finding your next favorite…'
                : movies.isError
                  ? 'Discovery paused'
                  : `${movies.data.movies.length} of ${movies.data.totalResults.toLocaleString()} results`}
            </p>
          </div>
          <div className="active-filters" aria-label="Active filters">
            {filters.year && (
              <button
                onClick={() => changeFilters({ ...filters, year: undefined })}
                aria-label={`Remove ${filters.year} year filter`}
              >
                {filters.year} releases
                <X size={12} aria-hidden="true" />
              </button>
            )}
            {filters.genre && (
              <button
                onClick={() => changeFilters({ ...filters, genre: undefined })}
                aria-label="Remove genre filter"
              >
                {genreName ?? `Genre ${filters.genre}`}
                <X size={12} aria-hidden="true" />
              </button>
            )}
            {!filters.genre && !filters.year && <span>All stories welcome.</span>}
            {filters.sortBy.startsWith('vote_average') && <span>At least 100 audience votes</span>}
          </div>
          {movies.isPending ? (
            <MovieSkeleton />
          ) : movies.isError ? (
            <ErrorState message={movies.error.message} onRetry={() => void movies.refetch()} />
          ) : movies.data.movies.length ? (
            <MovieGrid movies={movies.data.movies} onSelect={setSelectedMovie} />
          ) : (
            <EmptyState onReset={() => changeFilters({ sortBy: 'popularity.desc' })} />
          )}
          {movies.isSuccess && movies.data.movies.length > 0 && (
            <p className="end-note">
              <Aperture size={16} aria-hidden="true" />A world of stories. Find the one that stays
              with you.<span>Showing the first page. Change your filters to explore more.</span>
            </p>
          )}
        </section>
      </main>
      <footer className="page-width site-footer" id="about">
        <div>
          <a href="#" className="footer-brand">
            CineScope<span>.</span>
          </a>
          <p>Made for the moments before “play.”</p>
        </div>
        <div className="attribution">
          <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">
            Powered by <img src="/tmdb.svg" alt="TMDB" width="70" height="10" />
          </a>
          <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
        </div>
      </footer>
      {selectedMovie && (
        <MovieDetails
          movie={selectedMovie}
          genres={genreList}
          onClose={() => setSelectedMovie(null)}
        />
      )}
    </>
  );
}
