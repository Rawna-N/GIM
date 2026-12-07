// GIM wordmark set in the uploaded Etna font, with a lime "ball in motion".
export default function Logo({ size = 32, tagline = false, className = '' }) {
  return (
    <div className={`logo ${className}`} dir="ltr" style={{ '--logo-size': `${size}px` }} aria-label="GIM – Girls in Motion">
      <span className="logo-mark">
        <span className="logo-streaks" aria-hidden="true"><i /><i /><i /></span>
        <span className="logo-text">GIM</span>
        <span className="logo-ball" aria-hidden="true" />
      </span>
      {tagline && <span className="logo-tagline">Girls in Motion</span>}
    </div>
  );
}
