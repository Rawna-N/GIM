import { useState } from 'react';
import SportIcon from './SportIcon.jsx';
import { SPORTS } from '../data/sports.js';

// Shows the event photo (uploaded assets) or a branded sport cover when no photo exists.
export default function SportImage({ src: ownSrc, sport, alt = '', className = '', iconSize = 56 }) {
  const [failed, setFailed] = useState(false);
  // No photo on the event: use the sport's default photo.
  const src = ownSrc || SPORTS.find((s) => s.id === sport)?.image;
  if (src && !failed) {
    return (
      <img
        className={`sport-img ${className}`}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <div className={`sport-cover sport-cover--${sport} ${className}`} role="img" aria-label={alt}>
      <span className="sport-cover-lines" aria-hidden="true" />
      <SportIcon sport={sport} size={iconSize} strokeWidth={1.6} />
    </div>
  );
}
