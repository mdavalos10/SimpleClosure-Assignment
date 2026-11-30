import { ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { SORT_OPTIONS, type Genre, type MovieFilters as Filters } from '../types/movie';
import { currentYear } from '../utils/movies';

interface Props {
  filters: Filters;
  genres: Genre[];
  genresLoading: boolean;
  onChange: (filters: Filters) => void;
  onReset: () => void;
}
export function MovieFilters({ filters, genres, genresLoading, onChange, onReset }: Props) {
  return (
    <div className="filter-bar">
      <span className="filter-intro">
        <SlidersHorizontal size={18} aria-hidden="true" />
        <span>Make it your kind of movie</span>
      </span>
      <div className="filter-controls">
        <label className="select-field">
          <span>Genre</span>
          <div>
            <select
              aria-label="Genre"
              value={filters.genre ?? ''}
              disabled={genresLoading}
              onChange={(e) =>
                onChange({ ...filters, genre: e.target.value ? Number(e.target.value) : undefined })
              }
            >
              <option value="">{genresLoading ? 'Loading genres…' : 'All genres'}</option>
              {filters.genre && !genres.some((g) => g.id === filters.genre) && (
                <option value={filters.genre}>Genre {filters.genre}</option>
              )}
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </div>
        </label>
        <label className="select-field year-field">
          <span>Release year</span>
          <div>
            <select
              aria-label="Release year"
              value={filters.year ?? ''}
              onChange={(e) =>
                onChange({ ...filters, year: e.target.value ? Number(e.target.value) : undefined })
              }
            >
              <option value="">All years</option>
              {Array.from({ length: currentYear - 1888 + 1 }, (_, i) => currentYear - i).map(
                (year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ),
              )}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </div>
        </label>
        <label className="select-field">
          <span>Sort by</span>
          <div>
            <select
              aria-label="Sort by"
              value={filters.sortBy}
              onChange={(e) =>
                onChange({ ...filters, sortBy: e.target.value as Filters['sortBy'] })
              }
            >
              {SORT_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </div>
        </label>
        <button className="reset-button" onClick={onReset}>
          <RotateCcw size={15} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
