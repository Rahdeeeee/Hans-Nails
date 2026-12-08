import React from 'react';

export function SilkTopWave({ className = '' }) {
  return (
    <svg
      viewBox="0 0 430 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none w-full ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="silkTopGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F9B8CE" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#F48FB1" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FCE4EC" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id="silkTopGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F48FB1" stopOpacity="0.34" />
          <stop offset="60%" stopColor="#F8BBD0" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FDF2F5" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M-20 40 C 70 10, 140 95, 250 58 C 340 28, 395 65, 450 25 L 450 0 L -20 0 Z"
        fill="url(#silkTopGrad1)"
      />
      <path
        d="M-20 75 C 85 32, 175 118, 290 72 C 365 42, 410 78, 450 48 L 450 18 C 385 52, 330 12, 240 44 C 145 78, 70 5, -20 32 Z"
        fill="url(#silkTopGrad2)"
      />
    </svg>
  );
}

export function SilkBottomWave({ className = '' }) {
  return (
    <svg
      viewBox="0 0 430 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none w-full ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="silkBotGrad1" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F8BBD0" stopOpacity="0.52" />
          <stop offset="50%" stopColor="#F48FB1" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#F9C8D9" stopOpacity="0.48" />
        </linearGradient>
        <linearGradient id="silkBotGrad2" x1="100%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#F06292" stopOpacity="0.24" />
          <stop offset="60%" stopColor="#F8BBD0" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FCE4EC" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <path
        d="M-20 82 C 65 40, 155 102, 260 64 C 335 37, 390 15, 450 42 L 450 130 L -20 130 Z"
        fill="url(#silkBotGrad1)"
      />
      <path
        d="M-20 100 C 80 58, 170 118, 285 74 C 355 47, 405 28, 450 56 L 450 130 L -20 130 Z"
        fill="url(#silkBotGrad2)"
      />
    </svg>
  );
}

export function CoquetteBowIcon({ className = 'w-8 h-5', color = '#D96B90' }) {
  return (
    <svg
      viewBox="0 0 64 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M31 19 C23 8, 9 4, 7 14 C5 22, 18 25, 31 20 Z"
        fill={color}
        fillOpacity="0.22"
        stroke={color}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M33 19 C41 8, 55 4, 57 14 C59 22, 46 25, 33 20 Z"
        fill={color}
        fillOpacity="0.22"
        stroke={color}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M29 22 C24 28, 17 33, 13 36"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M35 22 C40 28, 47 33, 51 36"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="32" cy="19.5" r="4" fill="#FCE4EC" stroke={color} strokeWidth="2.4" />
    </svg>
  );
}
