import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Coffee } from 'lucide-react';
import { getImage, srcSet } from '../lib/images';

type Props = {
  image: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  /** Force an aspect ratio (w / h). Defaults to the photo's own ratio. */
  ratio?: number;
  fill?: boolean;
  style?: CSSProperties;
};

/**
 * Responsive AVIF/WebP picture with a blurred preview + skeleton shimmer.
 * If the photo does not exist yet, renders a neutral placeholder block at the right ratio.
 */
export function SmartImage({
  image,
  alt,
  sizes = '100vw',
  priority = false,
  className = '',
  imgClassName = '',
  ratio,
  fill = false,
  style,
}: Props) {
  const meta = getImage(image);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, []);

  const ar = ratio ?? (meta ? meta.width / meta.height : 1);
  const boxStyle: CSSProperties = fill ? { ...style } : { aspectRatio: String(ar), ...style };

  if (!meta) {
    return (
      <div
        className={`relative grid place-items-center overflow-hidden bg-placeholder text-ink-soft ${fill ? 'absolute inset-0' : ''} ${className}`}
        style={boxStyle}
        role="img"
        aria-label={alt}
      >
        <span className="grid aspect-square w-[34%] max-w-24 place-items-center rounded-full shadow-[inset_0_0_0_1px_var(--rule)]">
          <Coffee className="size-[38%] opacity-50" strokeWidth={1.5} aria-hidden="true" />
        </span>
      </div>
    );
  }

  const fallback = `${meta.path}-${meta.widths[Math.min(1, meta.widths.length - 1)]}.webp`;
  return (
    <div
      className={`skeleton overflow-hidden ${loaded ? 'is-loaded' : ''} ${fill ? 'absolute inset-0' : 'relative'} ${className}`}
      style={{
        ...boxStyle,
        backgroundImage: `url(${meta.blur})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <picture>
        <source type="image/avif" srcSet={srcSet(meta, 'avif')} sizes={sizes} />
        <source type="image/webp" srcSet={srcSet(meta, 'webp')} sizes={sizes} />
        <img
          ref={imgRef}
          src={fallback}
          alt={alt}
          width={meta.width}
          height={meta.height}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setLoaded(true)}
          className={`absolute inset-0 h-full w-full object-cover ${priority || loaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-500 ${imgClassName}`}
        />
      </picture>
    </div>
  );
}
