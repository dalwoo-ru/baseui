// A map of the ideas: how long it takes (across) against what it is worth (up), the size of a bubble is the demand. What fits the capacity stands in the lit part of the map.
// Every bubble is a button. Depends on baseui only.
import { cx } from '../../../src/react.js';

const W = 640; const H = 360;
const PAD = { l: 44, r: 20, t: 16, b: 40 };

/** `points`: { id, name, x (days), y (0..100), r (0..1), state: 'plan' | 'compare' | undefined }. `capacity`: days (the lit part). `onPick(id)`. */
export function BubbleChart({ points, capacity, onPick, className }) {
  const maxX = Math.max(capacity + 1, Math.ceil(Math.max(...points.map((p) => p.x), 1) + 1));
  const sx = (x) => PAD.l + (x / maxX) * (W - PAD.l - PAD.r);
  const sy = (y) => H - PAD.b - (y / 100) * (H - PAD.t - PAD.b);
  const ticksX = Array.from({ length: Math.floor(maxX / (maxX > 8 ? 2 : 1)) + 1 }, (_, i) => i * (maxX > 8 ? 2 : 1)).filter((t) => t <= maxX);
  return (
    <svg className={cx('vd-map', className)} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Карта гипотез: срок и польза">
      <rect className="vd-map__fit" x={sx(0)} y={sy(100)} width={sx(capacity) - sx(0)} height={sy(0) - sy(100)} />
      <text className="vd-map__zone" x={sx(0) + 8} y={sy(100) + 16}>Влезает в ресурс</text>
      {[0, 25, 50, 75, 100].map((t) => (
        <g key={t}>
          <line className="vd-map__grid" x1={sx(0)} x2={sx(maxX)} y1={sy(t)} y2={sy(t)} />
          <text className="vd-map__tick" x={PAD.l - 8} y={sy(t) + 4} textAnchor="end">{t}</text>
        </g>
      ))}
      {ticksX.map((t) => <text key={t} className="vd-map__tick" x={sx(t)} y={H - PAD.b + 20} textAnchor="middle">{t}</text>)}
      <line className="vd-map__edge" x1={sx(capacity)} x2={sx(capacity)} y1={sy(100)} y2={sy(0)} />
      <text className="vd-map__axis" x={(sx(0) + sx(maxX)) / 2} y={H - 4} textAnchor="middle">Срок, дней</text>
      <text className="vd-map__axis" transform={`translate(12 ${(sy(0) + sy(100)) / 2}) rotate(-90)`} textAnchor="middle">Ожидаемая польза</text>
      {points.map((p) => {
        const r = 10 + p.r * 18;
        const left = sx(p.x) > W - 150;
        return (
          <g key={p.id} className="vd-map__dot" data-state={p.state} role="button" tabIndex={0} aria-label={`${p.name}: ${p.x} дн., польза ${Math.round(p.y)}`}
            onClick={() => onPick?.(p.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick?.(p.id); } }}>
            <circle cx={sx(p.x)} cy={sy(p.y)} r={r} />
            <text x={sx(p.x) + (left ? -r - 6 : r + 6)} y={sy(p.y) + 4} textAnchor={left ? 'end' : 'start'}>{p.name}</text>
          </g>
        );
      })}
    </svg>
  );
}
