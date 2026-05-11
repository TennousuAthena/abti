import type { Dimension, DimensionKey } from '../../types/abti';

export function RadarChart(props: {
  scores: Record<DimensionKey, number>;
  dimensions: Dimension[];
  limit?: number;
}) {
  const selectedDimensions = () => props.dimensions.slice(0, props.limit ?? 6);
  const points = () => {
    const dimensions = selectedDimensions();
    const center = 110;
    const radius = 82;
    return dimensions
      .map((dimension, index) => {
        const angle = -Math.PI / 2 + (index / dimensions.length) * Math.PI * 2;
        const value = Math.max(0, Math.min(10, props.scores[dimension.id] ?? 0));
        const distance = (value / 10) * radius;
        return `${center + Math.cos(angle) * distance},${center + Math.sin(angle) * distance}`;
      })
      .join(' ');
  };

  const axis = (scale: number) => {
    const dimensions = selectedDimensions();
    const center = 110;
    const radius = 82 * scale;
    return dimensions
      .map((_, index) => {
        const angle = -Math.PI / 2 + (index / dimensions.length) * Math.PI * 2;
        return `${center + Math.cos(angle) * radius},${center + Math.sin(angle) * radius}`;
      })
      .join(' ');
  };

  return (
    <div class="radar-card" aria-label="能力雷达图">
      <svg viewBox="0 0 220 220" role="img">
        {[0.25, 0.5, 0.75, 1].map((scale) => (
          <polygon points={axis(scale)} class="radar-grid" />
        ))}
        <polygon points={points()} class="radar-fill" />
        <polygon points={points()} class="radar-line" />
        {selectedDimensions().map((dimension, index) => {
          const angle = -Math.PI / 2 + (index / selectedDimensions().length) * Math.PI * 2;
          const x = 110 + Math.cos(angle) * 101;
          const y = 110 + Math.sin(angle) * 101;
          return (
            <text x={x} y={y} text-anchor="middle" dominant-baseline="middle">
              {dimension.name}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
