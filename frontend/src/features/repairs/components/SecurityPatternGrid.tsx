import React from 'react';

interface SecurityPatternGridProps {
  patronPuntos: number[];
  secuenciaPatron?: number[];
  size?: number;
  showNumbers?: boolean;
}

function toGridIndex(id: number): number {
  // IDs are 1-indexed (1-9), convert to 0-indexed (0-8)
  return id >= 1 && id <= 9 ? id - 1 : id;
}

function getDotPosition(index: number, size: number, padding: number) {
  const col = index % 3;
  const row = Math.floor(index / 3);
  const cellSize = (size - padding * 2) / 2;
  return {
    x: padding + col * cellSize,
    y: padding + row * cellSize,
  };
}

export const SecurityPatternGrid: React.FC<SecurityPatternGridProps> = ({
  patronPuntos,
  secuenciaPatron,
  size = 140,
  showNumbers = false,
}) => {
  const padding = size * 0.18;
  const dotRadius = size * 0.065;
  const activeDotRadius = size * 0.075;
  const strokeWidth = size * 0.028;

  const sequence = secuenciaPatron && secuenciaPatron.length > 0
    ? secuenciaPatron
    : patronPuntos;

  if (!sequence || sequence.length === 0) return null;

  // Normalize: convert 1-indexed IDs (1-9) to 0-indexed grid positions (0-8)
  const normalizedSequence = sequence.map(toGridIndex);
  const normalizedPoints = patronPuntos.map(toGridIndex);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.3))' }}
      >
        {/* Dark background */}
        <rect
          x={0} y={0}
          width={size} height={size}
          rx={size * 0.15}
          fill="#111827"
        />

        {/* Subtle grid lines */}
        {[0, 1, 2].map(i => {
          const top = getDotPosition(i, size, padding);
          const bottom = getDotPosition(i + 6, size, padding);
          return (
            <line key={`vgrid-${i}`} x1={top.x} y1={top.y} x2={bottom.x} y2={bottom.y} stroke="#1f2937" strokeWidth={1} />
          );
        })}
        {[0, 3, 6].map(i => {
          const left = getDotPosition(i, size, padding);
          const right = getDotPosition(i + 2, size, padding);
          return (
            <line key={`hgrid-${i}`} x1={left.x} y1={left.y} x2={right.x} y2={right.y} stroke="#1f2937" strokeWidth={1} />
          );
        })}

        {/* Connection lines */}
        {normalizedSequence.length > 1 && normalizedSequence.map((dotIdx, i) => {
          if (i === 0) return null;
          const prev = getDotPosition(normalizedSequence[i - 1], size, padding);
          const curr = getDotPosition(dotIdx, size, padding);
          return (
            <line
              key={`line-${i}`}
              x1={prev.x} y1={prev.y}
              x2={curr.x} y2={curr.y}
              stroke="#3b82f6"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              opacity={0.9}
            />
          );
        })}

        {/* Dots */}
        {Array.from({ length: 9 }).map((_, i) => {
          const pos = getDotPosition(i, size, padding);
          const isActive = normalizedPoints.includes(i);
          const seqIdx = normalizedSequence.indexOf(i);
          return (
            <g key={`dot-${i}`}>
              {/* Outer glow for active dots */}
              {isActive && (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={activeDotRadius + size * 0.02}
                  fill="#3b82f6"
                  opacity={0.25}
                />
              )}
              {/* Main dot */}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={isActive ? activeDotRadius : dotRadius}
                fill={isActive ? '#3b82f6' : '#374151'}
              />
              {/* Inner highlight for active dots */}
              {isActive && (
                <circle
                  cx={pos.x - activeDotRadius * 0.2}
                  cy={pos.y - activeDotRadius * 0.2}
                  r={activeDotRadius * 0.35}
                  fill="#60a5fa"
                  opacity={0.6}
                />
              )}
              {/* Sequence number */}
              {isActive && showNumbers && seqIdx >= 0 && (
                <text
                  x={pos.x}
                  y={pos.y + 1.5}
                  textAnchor="middle"
                  fontSize={size * 0.06}
                  fill="white"
                  fontWeight="700"
                >
                  {seqIdx + 1}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
