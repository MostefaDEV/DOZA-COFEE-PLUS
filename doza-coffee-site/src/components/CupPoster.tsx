import { DOZA_MARK_PATHS } from './markPaths';

/**
 * Static cup shown before (or instead of) the 3D scene: reduced motion, low-end phones, no WebGL.
 * Same silhouette and colours as the 3D cup so the swap is seamless.
 */
export function CupPoster({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 520" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cup-body" x1="0" x2="1">
          <stop offset="0" stopColor="#050505" />
          <stop offset="0.34" stopColor="#2a2622" />
          <stop offset="0.5" stopColor="#0d0c0b" />
          <stop offset="0.86" stopColor="#050505" />
          <stop offset="1" stopColor="#6b5a49" />
        </linearGradient>
        <linearGradient id="cup-sleeve" x1="0" x2="1">
          <stop offset="0" stopColor="#cfc9be" />
          <stop offset="0.35" stopColor="#fbfaf8" />
          <stop offset="0.7" stopColor="#e9e4da" />
          <stop offset="1" stopColor="#a69b8c" />
        </linearGradient>
        <radialGradient id="cup-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.35" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="494" rx="128" ry="18" fill="url(#cup-shadow)" />
      {/* steam */}
      <g fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" opacity="0.5">
        <path className="steam" d="M170 92c-14-20 12-30 0-52" style={{ animationDelay: '0s' }} />
        <path className="steam" d="M204 86c-16-22 14-34 0-60" style={{ animationDelay: '1.2s' }} />
        <path className="steam" d="M238 92c-14-20 12-30 0-52" style={{ animationDelay: '2.4s' }} />
      </g>
      {/* body */}
      <path d="M86 150h228l-30 330q-1 12-14 12H130q-13 0-14-12z" fill="url(#cup-body)" />
      {/* sleeve */}
      <path d="M100 248h200l-10 120H110z" fill="url(#cup-sleeve)" />
      <g transform="translate(168 274) scale(0.68)" fill="#000">
        {DOZA_MARK_PATHS}
      </g>
      {/* lid */}
      <path d="M74 132q0-10 10-10h232q10 0 10 10v14q0 8-8 8H82q-8 0-8-8z" fill="#141210" />
      <path d="M96 122l14-24q4-6 12-6h156q8 0 12 6l14 24z" fill="#0a0a0a" />
      <rect x="176" y="98" width="48" height="8" rx="4" fill="#2a2622" />
    </svg>
  );
}
