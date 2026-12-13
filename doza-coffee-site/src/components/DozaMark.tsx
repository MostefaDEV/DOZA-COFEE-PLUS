import type { SVGProps } from 'react';

/** The DOZA box mark from the logo and the sign, drawn as vector paths. */
export function DozaMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 32V6h82v88H12V72" fill="none" stroke="currentColor" strokeWidth="5.5" />
      <rect x="22" y="18" width="5.5" height="64" />
      <path fillRule="evenodd" d="M36 20h9a13 13 0 0 1 0 26h-9zM42 26h3a7 7 0 0 1 0 14h-3z" />
      <path
        fillRule="evenodd"
        d="M64 33a11 13 0 1 0 22 0a11 13 0 1 0-22 0zM70.2 33a4.8 7 0 1 0 9.6 0a4.8 7 0 1 0-9.6 0z"
      />
      <path d="M36 56h22v5.5L44 76.5h14V82H36v-5.5L50 61.5H36z" />
      <path
        fillRule="evenodd"
        d="M62 82l9.5-26h7L88 82h-6.5l-2-6h-9l-2 6zM72.3 70.5h5.4L75 62.5z"
      />
    </svg>
  );
}

/** Near-white disc with the mark, like the round logo. */
export function LogoDisc({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full bg-[#fbfaf8] text-black ${className}`}
      style={{
        width: size,
        height: size,
        boxShadow: 'inset 0 0 0 1.5px #000, inset 0 0 0 3px #fbfaf8, inset 0 0 0 4px #000',
      }}
    >
      <DozaMark style={{ width: size * 0.5, height: size * 0.5 }} />
    </span>
  );
}

export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M3.5 20.5l1.3-4.1A8.5 8.5 0 1 1 8 19.4z" />
      <path d="M9 8.6c0 3.3 3 6.4 6.4 6.4l1.1-1.4-1.9-1-1 .8a4.6 4.6 0 0 1-2.4-2.4l.8-1-1-1.9z" />
    </svg>
  );
}
