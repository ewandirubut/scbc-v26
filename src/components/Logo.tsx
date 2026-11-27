'use client';
import { useState, useEffect } from 'react';
import { LOGO_PATH, LOGO_TRANSFORM, LOGO_VIEWBOX } from './logo-path';

export function LogoMark({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox={LOGO_VIEWBOX} height={String(size)} width={String(size * (527.35 / 616.45))} className={className} fill="currentColor">
      <g transform={LOGO_TRANSFORM}><path d={LOGO_PATH} /></g>
    </svg>
  );
}

export function Wordmark({ size = 22 }: { size?: number }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <span className="inline-flex items-center gap-2" aria-label="Deo Matrix">
      <LogoMark size={size} />
      {mounted && (
        <span aria-hidden="true" className="whitespace-nowrap font-semibold tracking-tight text-base">Deo<span className="font-normal opacity-70"> Matrix</span></span>
      )}
    </span>
  );
}
