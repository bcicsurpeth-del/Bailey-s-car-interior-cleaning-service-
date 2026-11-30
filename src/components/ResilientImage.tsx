import { useState } from 'react';
import { CarFront } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  caption?: string;
}

export function ResilientImage({ src, alt, className = '', caption }: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-slate-200 p-8 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <CarFront className="w-10 h-10 text-blue-400 mb-3" strokeWidth={1.75} />
        <p className="font-display text-lg font-semibold text-white">Bailey's Interior Care</p>
        {caption && <p className="text-sm text-slate-300 mt-1 max-w-xs">{caption}</p>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
