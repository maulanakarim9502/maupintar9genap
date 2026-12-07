import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
}

export function PixelStar({ filled = true, size = 20, className = '' }: IconProps & { filled?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M7 1h2v3h1v2h4v2h-2v1h-1v2h1v3h-2v-1H9v-1H7v1H6v1H4v-3h1V9H4V8H2V6h4V4h1V1z"
        fill={filled ? '#f59e0b' : '#cbd5e1'}
        stroke="#1e293b"
        strokeWidth="1"
      />
      {filled && <rect x="7" y="4" width="2" height="2" fill="#fef08a" />}
    </svg>
  );
}

export function PixelHeart({ filled = true, size = 18, className = '' }: IconProps & { filled?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M2 5h1V3h3v1h1v1h2V4h1V3h3v2h1v4h-1v2h-2v2H9v1H7v-1H5v-2H3V9H2V5z"
        fill={filled ? '#dc2626' : '#94a3b8'}
        stroke="#1e293b"
        strokeWidth="1"
      />
      {filled && <rect x="4" y="5" width="2" height="2" fill="#fecaca" />}
    </svg>
  );
}

export function PixelChest({ size = 36, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="1" y="3" width="14" height="11" fill="#92400e" stroke="#1c1917" strokeWidth="1" />
      <rect x="2" y="4" width="12" height="3" fill="#b45309" />
      <rect x="1" y="7" width="14" height="2" fill="#1c1917" />
      <rect x="6" y="6" width="4" height="4" fill="#fbbf24" stroke="#1c1917" strokeWidth="1" />
      <rect x="7" y="7" width="2" height="2" fill="#fef08a" />
    </svg>
  );
}

export function PixelSubjectIcon({
  id,
  size = 36,
  className = '',
}: {
  id: string;
  size?: number;
  className?: string;
}) {
  const palette: Record<string, { bg: string; accent: string; detail: string }> = {
    pai: { bg: '#15803d', accent: '#fef08a', detail: '#bbf7d0' },
    pancasila: { bg: '#b91c1c', accent: '#fde047', detail: '#ffffff' },
    bindo: { bg: '#0369a1', accent: '#fef3c7', detail: '#bae6fd' },
    matematika: { bg: '#4338ca', accent: '#e0e7ff', detail: '#fbbf24' },
    ipa: { bg: '#0f766e', accent: '#99f6e4', detail: '#fef08a' },
    ips: { bg: '#b45309', accent: '#fde68a', detail: '#86efac' },
    binggris: { bg: '#1d4ed8', accent: '#f8fafc', detail: '#fca5a5' },
    pjok: { bg: '#ea580c', accent: '#ffedd5', detail: '#fef08a' },
    informatika: { bg: '#334155', accent: '#38bdf8', detail: '#a3e635' },
    seni: { bg: '#be185d', accent: '#fbcfe8', detail: '#fde047' },
    prakarya: { bg: '#65a30d', accent: '#ecfccb', detail: '#fdba74' },
    bjawa: { bg: '#78350f', accent: '#fcd34d', detail: '#fef3c7' },
  };
  const c = palette[id] || { bg: '#475569', accent: '#e2e8f0', detail: '#fbbf24' };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="1" y="1" width="14" height="14" fill={c.bg} stroke="#111827" strokeWidth="1" />
      <rect x="2" y="2" width="12" height="1" fill="rgba(255,255,255,0.28)" />
      <rect x="2" y="13" width="12" height="1" fill="rgba(0,0,0,0.28)" />

      {id === 'pai' && (
        <>
          <rect x="5" y="4" width="6" height="8" fill={c.accent} />
          <rect x="7" y="5" width="4" height="6" fill={c.bg} />
          <rect x="10" y="5" width="2" height="2" fill={c.detail} />
        </>
      )}
      {id === 'pancasila' && (
        <>
          <rect x="4" y="4" width="8" height="7" fill={c.accent} />
          <rect x="5" y="5" width="6" height="5" fill={c.bg} />
          <rect x="7" y="6" width="2" height="3" fill={c.detail} />
          <rect x="6" y="7" width="4" height="1" fill={c.detail} />
        </>
      )}
      {id === 'bindo' && (
        <>
          <rect x="3" y="4" width="10" height="8" fill={c.accent} />
          <rect x="7" y="4" width="2" height="8" fill={c.bg} />
          <rect x="4" y="6" width="2" height="1" fill={c.bg} />
          <rect x="10" y="6" width="2" height="1" fill={c.bg} />
          <rect x="4" y="8" width="2" height="1" fill={c.bg} />
          <rect x="10" y="8" width="2" height="1" fill={c.bg} />
        </>
      )}
      {id === 'matematika' && (
        <>
          <rect x="4" y="4" width="1" height="8" fill={c.accent} />
          <rect x="4" y="11" width="8" height="1" fill={c.accent} />
          <rect x="6" y="6" width="4" height="3" fill={c.detail} />
        </>
      )}
      {id === 'ipa' && (
        <>
          <rect x="6" y="3" width="4" height="2" fill={c.accent} />
          <rect x="7" y="5" width="2" height="3" fill={c.accent} />
          <rect x="5" y="8" width="6" height="4" fill={c.detail} />
          <rect x="6" y="9" width="2" height="1" fill="#ffffff" />
        </>
      )}
      {id === 'ips' && (
        <>
          <rect x="4" y="4" width="8" height="8" fill="#0ea5e9" />
          <rect x="5" y="5" width="3" height="2" fill={c.detail} />
          <rect x="8" y="8" width="3" height="3" fill={c.detail} />
          <rect x="5" y="9" width="2" height="2" fill={c.accent} />
        </>
      )}
      {id === 'binggris' && (
        <>
          <rect x="4" y="5" width="8" height="5" fill={c.accent} />
          <rect x="5" y="10" width="2" height="2" fill={c.accent} />
          <rect x="5" y="7" width="6" height="1" fill={c.bg} />
        </>
      )}
      {id === 'pjok' && (
        <>
          <rect x="5" y="4" width="6" height="8" fill={c.accent} />
          <rect x="4" y="5" width="8" height="6" fill={c.accent} />
          <rect x="6" y="6" width="4" height="4" fill={c.detail} />
        </>
      )}
      {id === 'informatika' && (
        <>
          <rect x="3" y="4" width="10" height="6" fill="#0f172a" />
          <rect x="4" y="5" width="2" height="1" fill={c.detail} />
          <rect x="7" y="5" width="4" height="1" fill={c.accent} />
          <rect x="4" y="7" width="5" height="1" fill={c.accent} />
          <rect x="6" y="10" width="4" height="2" fill="#cbd5e1" />
        </>
      )}
      {id === 'seni' && (
        <>
          <rect x="4" y="4" width="8" height="8" fill={c.accent} />
          <rect x="5" y="5" width="2" height="2" fill={c.detail} />
          <rect x="9" y="5" width="2" height="2" fill="#38bdf8" />
          <rect x="5" y="9" width="2" height="2" fill="#4ade80" />
        </>
      )}
      {id === 'prakarya' && (
        <>
          <rect x="4" y="7" width="8" height="5" fill={c.detail} />
          <rect x="5" y="4" width="6" height="3" fill={c.accent} />
          <rect x="6" y="5" width="4" height="2" fill={c.bg} />
        </>
      )}
      {id === 'bjawa' && (
        <>
          <rect x="4" y="5" width="2" height="6" fill={c.accent} />
          <rect x="7" y="5" width="2" height="6" fill={c.accent} />
          <rect x="10" y="5" width="2" height="6" fill={c.accent} />
          <rect x="4" y="5" width="8" height="2" fill={c.detail} />
        </>
      )}
    </svg>
  );
}
