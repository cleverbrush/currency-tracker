interface SparklineProps {
  values: number[];
  className?: string;
  width?: number;
  height?: number;
  color?: string;
}

export function Sparkline({
  values,
  className,
  width = 80,
  height = 24,
  color = "#22d3ee",
}: SparklineProps) {
  if (values.length < 2) {
    return (
      <svg
        role="img"
        aria-label="Sparkline"
        width={width}
        height={height}
        className={className}
        viewBox={`0 0 ${width} ${height}`}
      >
        <line
          x1={0}
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke={color}
          strokeWidth={1.5}
          strokeOpacity={0.4}
        />
      </svg>
    );
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const padding = 2;
  const usableHeight = height - padding * 2;

  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * width;
      const y = padding + usableHeight - ((v - min) / range) * usableHeight;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      role="img"
      aria-label="Sparkline"
      width={width}
      height={height}
      className={className}
      viewBox={`0 0 ${width} ${height}`}
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface MiniPieProps {
  value: number;
  className?: string;
}

export function MiniPie({ value, className }: MiniPieProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return <span data-chart className={className}>{`{p:${clamped}}`}</span>;
}
