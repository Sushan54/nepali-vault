import { useState } from 'react';
import { Landmark } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  containerClassName = 'w-full h-full',
  fallbackTitle,
  loading = 'lazy',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${containerClassName} flex flex-col items-center justify-center bg-[#EBE4D8] text-[#57534E] p-6 text-center`}
        role="img"
        aria-label={alt}
      >
        <Landmark className="w-7 h-7 stroke-[1.25] mb-2 text-[#8A5A2B]" aria-hidden="true" />
        {fallbackTitle && (
          <span className="font-serif text-base text-[#1C1917] leading-snug">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
