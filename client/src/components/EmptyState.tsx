import { Telescope } from 'lucide-react';

export function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="feedback-state">
      <Telescope size={38} strokeWidth={1.3} aria-hidden="true" />
      <h3>A whole universe of films. Just none here.</h3>
      <p>Try another genre or release year to find your next great watch.</p>
      <button className="primary-button" onClick={onReset}>
        Explore all movies
      </button>
    </div>
  );
}
