import { useMemo } from 'react';

interface Props {
  levels: number[];
  barCount?: number;
  radius?: number;
}

export default function AudioVisualizer({ levels, barCount = 28, radius = 82 }: Props) {
  const bars = useMemo(() => {
    return Array.from({ length: barCount }, (_, i) => {
      const levelIdx = Math.floor((i / barCount) * levels.length);
      const level = levels[levelIdx] || 0;
      const angle = (i / barCount) * 360;
      const minH = 6;
      const maxH = 28;
      const height = minH + level * (maxH - minH);
      return { angle, height, level };
    });
  }, [levels, barCount]);

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {bars.map((bar, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            width: 3,
            height: bar.height,
            borderRadius: 2,
            background: `linear-gradient(to top, rgba(139,92,246,${0.4 + bar.level * 0.6}), rgba(14,165,233,${0.3 + bar.level * 0.7}))`,
            transform: `rotate(${bar.angle}deg) translateY(-${radius}px)`,
            transformOrigin: 'center center',
            transition: 'height 80ms ease-out',
            boxShadow: bar.level > 0.4 ? `0 0 ${4 + bar.level * 6}px rgba(139,92,246,${bar.level * 0.5})` : 'none',
          }}
        />
      ))}
    </div>
  );
}
