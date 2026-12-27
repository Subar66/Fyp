/** The RallyRank logo: a ball that bounces up. The bounce is also a tick, for verified results. */
export default function Logo() {
  return (
    <svg className="logo-mark" viewBox="0 0 64 64" aria-hidden="true">
      {/* The bounce. It uses the text colour, so it is dark in the header. */}
      <path fill="currentColor" d="M3 29h15l9 15 12-20h15L34 58H20z" />
      <circle fill="var(--orange-600)" cx="51" cy="12" r="8.5" />
    </svg>
  );
}
