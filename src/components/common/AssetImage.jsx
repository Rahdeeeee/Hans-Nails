import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

/**
 * Fallback luxury SVG artwork rendered seamlessly if a raster asset fails to load
 * or when no external photo URL is provided.
 */
function FallbackIllustration({ type, className = '' }) {
  if (type === 'eyelash-hero' || type === 'eyelash') {
    const isHero = type === 'eyelash-hero';
    return (
      <svg
        viewBox="0 0 320 210"
        className={`w-full h-full object-cover ${className}`}
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Ilustrasi kecantikan Eyelash Hans Lash & Nails"
      >
        <defs>
          <linearGradient id="skinBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FBE5DC" />
            <stop offset="55%" stopColor="#F7D3CA" />
            <stop offset="100%" stopColor="#F3BFC4" />
          </linearGradient>
          <radialGradient id="lidGlow" cx="55%" cy="48%" r="45%">
            <stop offset="0%" stopColor="#F8BBD0" stopOpacity="0.85" />
            <stop offset="65%" stopColor="#F48FB1" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#F7D3CA" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="210" fill="url(#skinBg)" />
        <ellipse cx="168" cy="108" rx="115" ry="70" fill="url(#lidGlow)" />
        {/* Delicate eyebrow */}
        <path
          d="M68 58 Q 145 28, 255 56"
          stroke="#6A4541"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
          opacity="0.72"
        />
        <path
          d="M72 58 Q 148 31, 252 57"
          stroke="#4E312E"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
          opacity="0.65"
        />
        {isHero ? (
          <>
            {/* Closed serene eyelid */}
            <path
              d="M78 126 Q 165 156, 248 118"
              stroke="#47272E"
              strokeWidth="4.2"
              strokeLinecap="round"
              fill="none"
            />
            {/* Lush classic/wispy lashes */}
            {[
              [88, 129, 76, 150],
              [104, 134, 94, 159],
              [120, 138, 114, 165],
              [136, 141, 132, 169],
              [152, 143, 152, 172],
              [168, 142, 172, 171],
              [184, 140, 192, 168],
              [200, 136, 212, 163],
              [216, 131, 232, 156],
              [232, 125, 250, 147],
            ].map(([x1, y1, x2, y2], idx) => (
              <path
                key={idx}
                d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 + 2} ${(y1 + y2) / 2}, ${x2} ${y2}`}
                stroke="#2B141A"
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
              />
            ))}
          </>
        ) : (
          <>
            {/* Open almond eye */}
            <path
              d="M78 116 Q 162 72, 246 116 Q 162 152, 78 116 Z"
              fill="#FFFDFD"
              stroke="#5A333D"
              strokeWidth="2"
            />
            <circle cx="164" cy="112" r="24" fill="#6F8A9C" />
            <circle cx="164" cy="112" r="11" fill="#23181D" />
            <circle cx="156" cy="104" r="4.5" fill="#FFFFFF" opacity="0.92" />
            <path
              d="M76 116 Q 162 70, 248 116"
              stroke="#2C131A"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            {[
              [88, 108, 76, 86],
              [106, 99, 98, 74],
              [124, 92, 120, 65],
              [142, 88, 142, 60],
              [160, 86, 164, 58],
              [178, 88, 186, 61],
              [196, 92, 208, 67],
              [214, 99, 230, 75],
              [230, 107, 248, 86],
            ].map(([x1, y1, x2, y2], idx) => (
              <path
                key={idx}
                d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 - 2} ${(y1 + y2) / 2}, ${x2} ${y2}`}
                stroke="#231015"
                strokeWidth="2.3"
                strokeLinecap="round"
                fill="none"
              />
            ))}
          </>
        )}
        {/* Shimmer highlights */}
        <circle cx="248" cy="70" r="2.5" fill="#FFFFFF" opacity="0.85" />
        <circle cx="96" cy="78" r="2" fill="#FFFFFF" opacity="0.7" />
      </svg>
    );
  }

  if (type === 'nails') {
    return (
      <svg
        viewBox="0 0 320 210"
        className={`w-full h-full object-cover ${className}`}
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Ilustrasi kecantikan Nails Hans Lash & Nails"
      >
        <defs>
          <linearGradient id="nailBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FCE9EF" />
            <stop offset="100%" stopColor="#F8D2DF" />
          </linearGradient>
          <linearGradient id="nailGloss" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF7FA" />
            <stop offset="45%" stopColor="#F9B5CC" />
            <stop offset="100%" stopColor="#E97D9F" />
          </linearGradient>
        </defs>
        <rect width="320" height="210" fill="url(#nailBg)" />
        {/* Four manicured fingers */}
        {[
          { x: 64, y: 74, w: 38, h: 120, r: -10, bow: false },
          { x: 112, y: 52, w: 40, h: 138, r: -4, bow: false },
          { x: 164, y: 48, w: 40, h: 142, r: 3, bow: true },
          { x: 214, y: 66, w: 38, h: 126, r: 9, bow: false },
        ].map((f, idx) => (
          <g key={idx} transform={`rotate(${f.r} ${f.x + f.w / 2} ${f.y + f.h / 2})`}>
            <rect x={f.x} y={f.y + 34} width={f.w} height={f.h} rx={f.w / 2} fill="#F7D5CB" />
            {/* Almond gel nail */}
            <path
              d={`M ${f.x + 4} ${f.y + 42} C ${f.x + 4} ${f.y + 8}, ${f.x + f.w - 4} ${f.y + 8}, ${f.x + f.w - 4} ${f.y + 42} C ${f.x + f.w - 4} ${f.y + 66}, ${f.x + 4} ${f.y + 66}, ${f.x + 4} ${f.y + 42} Z`}
              fill="url(#nailGloss)"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            {/* Gloss shine */}
            <ellipse
              cx={f.x + f.w * 0.38}
              cy={f.y + 32}
              rx="3"
              ry="11"
              fill="#FFFFFF"
              opacity="0.65"
            />
            {f.bow && (
              <g transform={`translate(${f.x + f.w / 2}, ${f.y + 44})`}>
                <circle cx="-4.5" cy="0" r="3" fill="#FFFDFD" stroke="#C85A7C" strokeWidth="1" />
                <circle cx="4.5" cy="0" r="3" fill="#FFFDFD" stroke="#C85A7C" strokeWidth="1" />
                <circle cx="0" cy="0" r="2.2" fill="#E9407A" />
              </g>
            )}
          </g>
        ))}
        <circle cx="52" cy="46" r="3" fill="#FFFFFF" opacity="0.85" />
        <circle cx="268" cy="42" r="2.5" fill="#FFFFFF" opacity="0.85" />
      </svg>
    );
  }

  if (type === 'interior') {
    return (
      <svg
        viewBox="0 0 240 240"
        className={`w-full h-full object-cover ${className}`}
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Interior Salon Hans Lash & Nails"
      >
        <defs>
          <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDF0F4" />
            <stop offset="100%" stopColor="#F7D5E0" />
          </linearGradient>
        </defs>
        <rect width="240" height="240" fill="url(#wallGrad)" />
        {/* Arched gold mirror */}
        <path
          d="M72 175 L72 86 A48 48 0 0 1 168 86 L168 175 Z"
          fill="#FFF9FB"
          stroke="#D7A7B7"
          strokeWidth="5"
        />
        {/* Velvet salon chair */}
        <rect x="86" y="138" width="68" height="44" rx="18" fill="#E69DB6" />
        <rect x="78" y="164" width="84" height="24" rx="10" fill="#D47E9C" />
        <line x1="120" y1="188" x2="120" y2="215" stroke="#B77D8E" strokeWidth="5" />
        <line x1="94" y1="215" x2="146" y2="215" stroke="#B77D8E" strokeWidth="5" strokeLinecap="round" />
        {/* Soft pendant lamp */}
        <line x1="120" y1="0" x2="120" y2="34" stroke="#C88EA0" strokeWidth="2" />
        <path d="M104 34 L136 34 L142 48 L98 48 Z" fill="#F8C6D6" stroke="#C88EA0" strokeWidth="1.5" />
      </svg>
    );
  }

  if (type === 'avatar') {
    return (
      <div
        className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-[#F9DCE6] to-[#EFAAC2] text-[#882D49] font-serif-brand font-semibold ${className}`}
      >
        <Sparkles className="w-5 h-5" />
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FCE4EC] to-[#F7CAD9] text-[#882D49] ${className}`}
    >
      <Sparkles className="w-6 h-6 opacity-75" />
    </div>
  );
}

export function AssetImage({
  src,
  alt,
  fallbackType = 'eyelash',
  className = '',
  wrapperClassName = '',
}) {
  const [hasError, setHasError] = useState(!src);

  return (
    <div className={`relative overflow-hidden bg-[#FCE4EC] ${wrapperClassName}`}>
      {!hasError && src ? (
        <img
          src={src}
          alt={alt}
          className={`w-full h-full object-cover ${className}`}
          onError={() => setHasError(true)}
          loading="lazy"
        />
      ) : (
        <FallbackIllustration type={fallbackType} className={className} />
      )}
    </div>
  );
}
