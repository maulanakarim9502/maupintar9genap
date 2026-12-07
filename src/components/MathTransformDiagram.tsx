import React from 'react';

interface Props {
  caption?: string;
  printMode?: boolean;
}

/**
 * Verified mathematical coordinate SVG diagram (BAGIAN 6.3).
 * Used instead of AI image generation to guarantee 100% numeric & geometric accuracy.
 */
export function MathTransformDiagram({ caption, printMode = false }: Props) {
  const size = 260;
  const min = -5;
  const max = 5;
  const pad = 26;
  const span = size - pad * 2;
  const toX = (x: number) => pad + ((x - min) / (max - min)) * span;
  const toY = (y: number) => pad + ((max - y) / (max - min)) * span;

  // Translasi: Segitiga A(-3,1), B(-1,1), C(-2,3) digeser T(4, -2) -> A'(1,-1), B'(3,-1), C'(2,1)
  const triA = [
    [-3, 1],
    [-1, 1],
    [-2, 3],
  ];
  const triA2 = triA.map(([x, y]) => [x + 4, y - 2]);

  // Refleksi terhadap sumbu-Y: P(1,1), Q(4,1), R(2,4) -> P'(-1,1), Q'(-4,1), R'(-2,4)
  const triB = [
    [1, 1],
    [4, 1],
    [2, 4],
  ];
  const triB2 = triB.map(([x, y]) => [-x, y]);

  const pts = (arr: number[][]) => arr.map(([x, y]) => `${toX(x)},${toY(y)}`).join(' ');

  const renderGrid = () => {
    const lines = [];
    for (let i = min; i <= max; i++) {
      lines.push(
        <line
          key={`vx-${i}`}
          x1={toX(i)}
          y1={pad}
          x2={toX(i)}
          y2={size - pad}
          stroke={i === 0 ? '#111827' : '#d1d5db'}
          strokeWidth={i === 0 ? 1.8 : 0.7}
        />
      );
      lines.push(
        <line
          key={`hy-${i}`}
          x1={pad}
          y1={toY(i)}
          x2={size - pad}
          y2={toY(i)}
          stroke={i === 0 ? '#111827' : '#d1d5db'}
          strokeWidth={i === 0 ? 1.8 : 0.7}
        />
      );
      if (i !== 0 && i % 2 === 0) {
        lines.push(
          <text key={`lx-${i}`} x={toX(i)} y={toY(0) + 12} textAnchor="middle" fontSize="8" fill="#374151">
            {i}
          </text>
        );
        lines.push(
          <text key={`ly-${i}`} x={toX(0) - 8} y={toY(i) + 3} textAnchor="end" fontSize="8" fill="#374151">
            {i}
          </text>
        );
      }
    }
    return lines;
  };

  return (
    <figure className={`my-4 ${printMode ? 'border border-black p-2' : 'block-slot p-3 bg-white dark:bg-slate-900'}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center justify-items-center bg-white p-2 rounded-xs">
        <div className="text-center">
          <div className="text-xs font-bold text-slate-900 mb-1">
            (a) Translasi T(4, −2)
          </div>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="max-w-full h-auto border border-slate-300">
            {renderGrid()}
            <text x={size - pad + 8} y={toY(0) + 3} fontSize="9" fontWeight="bold" fill="#111827">x</text>
            <text x={toX(0) + 5} y={pad - 6} fontSize="9" fontWeight="bold" fill="#111827">y</text>

            {/* Arrow vector from C(-2,3) to C'(2,1) */}
            <line
              x1={toX(-2)}
              y1={toY(3)}
              x2={toX(2)}
              y2={toY(1)}
              stroke="#d97706"
              strokeWidth="1.4"
              strokeDasharray="3 2"
            />
            <polygon points={pts(triA)} fill="rgba(2,132,199,0.22)" stroke="#0284c7" strokeWidth="1.8" />
            <polygon points={pts(triA2)} fill="rgba(22,163,74,0.22)" stroke="#16a34a" strokeWidth="1.8" />

            <text x={toX(-3) - 10} y={toY(1) + 10} fontSize="8" fontWeight="bold" fill="#0369a1">A</text>
            <text x={toX(-1) + 3} y={toY(1) + 10} fontSize="8" fontWeight="bold" fill="#0369a1">B</text>
            <text x={toX(-2) - 4} y={toY(3) - 5} fontSize="8" fontWeight="bold" fill="#0369a1">C</text>

            <text x={toX(1) - 10} y={toY(-1) + 10} fontSize="8" fontWeight="bold" fill="#15803d">A&apos;</text>
            <text x={toX(3) + 3} y={toY(-1) + 10} fontSize="8" fontWeight="bold" fill="#15803d">B&apos;</text>
            <text x={toX(2) + 3} y={toY(1) - 5} fontSize="8" fontWeight="bold" fill="#15803d">C&apos;</text>
          </svg>
          <div className="text-[11px] text-slate-700 mt-1 font-code">
            A(−3,1) → A&apos;(1,−1) · C(−2,3) → C&apos;(2,1)
          </div>
        </div>

        <div className="text-center">
          <div className="text-xs font-bold text-slate-900 mb-1">
            (b) Refleksi terhadap Sumbu-Y
          </div>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="max-w-full h-auto border border-slate-300">
            {renderGrid()}
            {/* Mirror line highlight */}
            <line x1={toX(0)} y1={pad} x2={toX(0)} y2={size - pad} stroke="#dc2626" strokeWidth="2.2" strokeDasharray="4 2" />
            <text x={size - pad + 8} y={toY(0) + 3} fontSize="9" fontWeight="bold" fill="#111827">x</text>
            <text x={toX(0) + 5} y={pad - 6} fontSize="9" fontWeight="bold" fill="#dc2626">y (cermin)</text>

            <polygon points={pts(triB)} fill="rgba(2,132,199,0.22)" stroke="#0284c7" strokeWidth="1.8" />
            <polygon points={pts(triB2)} fill="rgba(220,38,38,0.18)" stroke="#dc2626" strokeWidth="1.8" />

            <text x={toX(1) + 1} y={toY(1) + 10} fontSize="8" fontWeight="bold" fill="#0369a1">P</text>
            <text x={toX(4) + 2} y={toY(1) + 10} fontSize="8" fontWeight="bold" fill="#0369a1">Q</text>
            <text x={toX(2) + 2} y={toY(4) - 4} fontSize="8" fontWeight="bold" fill="#0369a1">R</text>

            <text x={toX(-1) - 10} y={toY(1) + 10} fontSize="8" fontWeight="bold" fill="#b91c1c">P&apos;</text>
            <text x={toX(-4) - 12} y={toY(1) + 10} fontSize="8" fontWeight="bold" fill="#b91c1c">Q&apos;</text>
            <text x={toX(-2) - 10} y={toY(4) - 4} fontSize="8" fontWeight="bold" fill="#b91c1c">R&apos;</text>
          </svg>
          <div className="text-[11px] text-slate-700 mt-1 font-code">
            (x, y) → (−x, y) · Q(4,1) → Q&apos;(−4,1)
          </div>
        </div>
      </div>
      <figcaption className={`mt-2 text-center ${printMode ? 'text-[9.5pt] italic' : 'text-xs text-slate-600 dark:text-slate-300'}`}>
        {caption || 'Diagram koordinat Kartesius translasi dan refleksi.'} — Diagram SVG matematis terverifikasi (bukan gambar AI, agar koordinat dan skala akurat).
      </figcaption>
    </figure>
  );
}
