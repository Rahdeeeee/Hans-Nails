import React from 'react';
import { CoquetteBowIcon } from './SilkWaves';

export function BrandLogo({ align = 'center', size = 'md' }) {
  const isLeft = align === 'left';
  return (
    <div className={`inline-flex flex-col ${isLeft ? 'items-start' : 'items-center'} leading-none select-none`}>
      <div className="relative flex flex-col items-center">
        <CoquetteBowIcon
          className={size === 'lg' ? 'w-9 h-6 -mb-1' : 'w-7 h-4 -mb-0.5'}
          color="#D46A8E"
        />
        <span
          className={`font-serif-brand font-semibold tracking-tight text-[#DF6E94] ${
            size === 'lg' ? 'text-[34px] leading-[1.02]' : 'text-[22px] leading-[1.05]'
          }`}
        >
          Hans
        </span>
      </div>
      <span
        className={`font-serif-brand font-medium text-[#C85A7C] ${
          size === 'lg' ? 'text-[17px] mt-0.5' : 'text-[11.5px] mt-0.5'
        }`}
      >
        Lash &amp; Nails
      </span>
    </div>
  );
}
