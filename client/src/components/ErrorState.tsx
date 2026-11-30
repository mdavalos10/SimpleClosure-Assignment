import { RefreshCw, CloudOff } from 'lucide-react';

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="feedback-state" role="alert">
      <CloudOff size={36} strokeWidth={1.3} aria-hidden="true" />
      <h3>A brief intermission.</h3>
      <p>{message}</p>
      <button className="primary-button" onClick={onRetry}>
        <RefreshCw size={16} aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}
