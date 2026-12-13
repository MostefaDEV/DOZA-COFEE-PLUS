/** Raw paths of the DOZA box mark (100×100), reused by the poster and the 3D sleeve texture. */
export const MARK_D = [
  'M36 20h9a13 13 0 0 1 0 26h-9zM42 26h3a7 7 0 0 1 0 14h-3z',
  'M64 33a11 13 0 1 0 22 0a11 13 0 1 0-22 0zM70.2 33a4.8 7 0 1 0 9.6 0a4.8 7 0 1 0-9.6 0z',
  'M36 56h22v5.5L44 76.5h14V82H36v-5.5L50 61.5H36z',
  'M62 82l9.5-26h7L88 82h-6.5l-2-6h-9l-2 6zM72.3 70.5h5.4L75 62.5z',
];
export const MARK_FRAME = 'M12 32V6h82v88H12V72';

export const DOZA_MARK_PATHS = (
  <>
    <path d={MARK_FRAME} fill="none" stroke="#000" strokeWidth="5.5" />
    <rect x="22" y="18" width="5.5" height="64" />
    {MARK_D.map((d) => (
      <path key={d} d={d} fillRule="evenodd" />
    ))}
  </>
);
