import { useState } from 'react';
import { Film } from 'lucide-react';
import { imageUrl } from '../utils/movies';

export function MoviePoster({
  path,
  title,
  eager = false,
}: {
  path: string | null;
  title: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const src = imageUrl(path);
  return src && !failed ? (
    <img
      className="poster-image"
      src={src}
      alt={`${title} poster`}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
    />
  ) : (
    <div className="poster-fallback" role="img" aria-label={`${title} — poster unavailable`}>
      <Film size={36} strokeWidth={1} aria-hidden="true" />
      <span>{title}</span>
      <small>Poster unavailable</small>
    </div>
  );
}
