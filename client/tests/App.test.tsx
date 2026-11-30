import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from '../src/App';
import { MovieCard } from '../src/components/MovieCard';
import { currentYear, readFilters, filtersSearch, imageUrl } from '../src/utils/movies';
import type { Movie } from '../src/types/movie';

const movie: Movie = {
  id: 157336,
  title: 'Interstellar',
  overview: 'A team of explorers travels through a wormhole in space.',
  posterPath: '/poster.jpg',
  backdropPath: null,
  releaseDate: '2014-11-05',
  rating: 8.5,
  voteCount: 35000,
  genreIds: [878],
};
const genres = {
  genres: [
    { id: 878, name: 'Science Fiction' },
    { id: 18, name: 'Drama' },
  ],
};
function mockApi(
  movieHandler: (url: string) => Promise<Response> = async () =>
    Response.json({ movies: [movie], totalResults: 120 }),
) {
  const fetcher = vi
    .fn<typeof fetch>()
    .mockImplementation((input) =>
      String(input).startsWith('/api/genres')
        ? Promise.resolve(Response.json(genres))
        : movieHandler(String(input)),
    );
  vi.stubGlobal('fetch', fetcher);
  return fetcher;
}
function renderApp() {
  const client = new QueryClient({ defaultOptions: { queries: { retryDelay: 0, gcTime: 0 } } });
  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
}

describe('movie cards', () => {
  it('shows title, rating and release year, and selects the movie', async () => {
    const onSelect = vi.fn();
    render(<MovieCard movie={movie} onSelect={onSelect} />);
    expect(screen.getByRole('img', { name: 'Interstellar poster' })).toHaveAttribute(
      'src',
      'https://image.tmdb.org/t/p/w500/poster.jpg',
    );
    expect(screen.getByText('8.5')).toBeInTheDocument();
    expect(screen.getByText('2014')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'View details for Interstellar' }));
    expect(onSelect).toHaveBeenCalledWith(movie);
  });
  it('falls back when a poster is missing or fails to load', () => {
    const view = render(<MovieCard movie={movie} onSelect={vi.fn()} />);
    fireEvent.error(screen.getByRole('img', { name: 'Interstellar poster' }));
    expect(
      screen.getByRole('img', { name: 'Interstellar — poster unavailable' }),
    ).toBeInTheDocument();
    view.rerender(<MovieCard movie={{ ...movie, posterPath: null }} onSelect={vi.fn()} />);
    expect(screen.getByText('Poster unavailable')).toBeInTheDocument();
  });
  it('distinguishes unrated films and unknown dates', () => {
    render(<MovieCard movie={{ ...movie, voteCount: 0, releaseDate: '' }} onSelect={vi.fn()} />);
    expect(screen.getByText('NR')).toBeInTheDocument();
    expect(screen.getByText('Year unavailable')).toBeInTheDocument();
  });
});

describe('discovery experience', () => {
  it('starts with a year filter and sends genre, year and sort changes to the backend', async () => {
    const fetcher = mockApi();
    renderApp();
    await screen.findByRole('button', { name: 'View details for Interstellar' });
    expect(fetcher).toHaveBeenCalledWith(
      `/api/movies?sortBy=popularity.desc&year=${currentYear}`,
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
    await userEvent.selectOptions(screen.getByLabelText('Genre'), '878');
    await userEvent.selectOptions(screen.getByLabelText('Release year'), '2014');
    await userEvent.selectOptions(screen.getByLabelText('Sort by'), 'vote_average.desc');
    await waitFor(() =>
      expect(fetcher).toHaveBeenCalledWith(
        '/api/movies?sortBy=vote_average.desc&genre=878&year=2014',
        expect.anything(),
      ),
    );
    expect(window.location.search).toContain('genre=878');
    expect(screen.getByText('At least 100 audience votes')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByLabelText('Genre')).toHaveValue('');
    expect(screen.getByLabelText('Release year')).toHaveValue(String(currentYear));
    expect(screen.getByLabelText('Sort by')).toHaveValue('popularity.desc');
  });

  it('shows loading placeholders until movies arrive', async () => {
    let resolve!: (response: Response) => void;
    mockApi(
      () =>
        new Promise((done) => {
          resolve = done;
        }),
    );
    renderApp();
    expect(screen.getByRole('status', { name: 'Loading movies' })).toBeInTheDocument();
    await act(async () => resolve(Response.json({ movies: [movie], totalResults: 1 })));
    await screen.findByRole('button', { name: 'View details for Interstellar' });
    expect(screen.queryByRole('status', { name: 'Loading movies' })).not.toBeInTheDocument();
  });

  it('shows a retryable error and recovers', async () => {
    let failing = true;
    mockApi(async () =>
      failing
        ? Response.json({ error: { message: 'Movie service unavailable.' } }, { status: 502 })
        : Response.json({ movies: [movie], totalResults: 1 }),
    );
    renderApp();
    expect(await screen.findByRole('alert')).toHaveTextContent('Movie service unavailable.');
    failing = false;
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    await screen.findByRole('button', { name: 'View details for Interstellar' });
  });

  it('lets empty results broaden the request to all years and genres', async () => {
    const fetcher = mockApi(async () => Response.json({ movies: [], totalResults: 0 }));
    renderApp();
    await userEvent.click(await screen.findByRole('button', { name: 'Explore all movies' }));
    await waitFor(() =>
      expect(fetcher).toHaveBeenCalledWith('/api/movies?sortBy=popularity.desc', expect.anything()),
    );
    expect(screen.getByLabelText('Release year')).toHaveValue('');
  });

  it('opens details without another request, closes, and restores card focus', async () => {
    const fetcher = mockApi();
    renderApp();
    const card = await screen.findByRole('button', { name: 'View details for Interstellar' });
    await userEvent.click(card);
    expect(screen.getByRole('dialog', { name: 'Interstellar' })).toBeInTheDocument();
    expect(screen.getByText(movie.overview)).toBeInTheDocument();
    expect(screen.getByText('November 5, 2014')).toBeInTheDocument();
    expect(fetcher).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByRole('button', { name: 'Close movie details' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(card).toHaveFocus();
  });

  it('handles the native dialog cancel event', async () => {
    mockApi();
    renderApp();
    await userEvent.click(
      await screen.findByRole('button', { name: 'View details for Interstellar' }),
    );
    fireEvent(
      screen.getByRole('dialog'),
      new Event('cancel', { bubbles: false, cancelable: true }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
  });

  it('restores filters from the URL and browser navigation', async () => {
    window.history.replaceState(null, '', '/?genre=878&year=2014&sortBy=vote_average.desc');
    mockApi();
    renderApp();
    await screen.findByRole('button', { name: 'View details for Interstellar' });
    expect(screen.getByLabelText('Genre')).toHaveValue('878');
    expect(screen.getByLabelText('Release year')).toHaveValue('2014');
    act(() => {
      window.history.replaceState(null, '', '/?sortBy=popularity.desc');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(screen.getByLabelText('Release year')).toHaveValue('');
    expect(screen.getByLabelText('Genre')).toHaveValue('');
  });

  it('keeps movie discovery usable when genres fail', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockImplementation(async (input) =>
          String(input) === '/api/genres'
            ? new Response('', { status: 502 })
            : Response.json({ movies: [movie], totalResults: 1 }),
        ),
    );
    renderApp();
    expect(await screen.findByRole('alert')).toHaveTextContent('Genres couldn’t be loaded');
    expect(
      screen.getByRole('button', { name: 'View details for Interstellar' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Release year')).toBeEnabled();
  });
});

describe('filter URL boundaries', () => {
  it('normalizes untrusted URL values and preserves an explicit all-years selection', () => {
    expect(readFilters('?genre=-1&year=9999&sortBy=bad')).toEqual({
      genre: undefined,
      year: undefined,
      sortBy: 'popularity.desc',
    });
    expect(readFilters(filtersSearch({ sortBy: 'popularity.desc' })).year).toBeUndefined();
    expect(readFilters('').year).toBe(currentYear);
    expect(imageUrl('//evil.example/image')).toBeUndefined();
  });
});
