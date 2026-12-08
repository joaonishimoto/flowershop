import { cn } from "@/lib/cn";

/*
 * Illustration that stands in for a product photo until the store uploads
 * real ones. Each product gets its own stable composition, drawn with the
 * store's colours, so the catalogue never looks like a grid of grey boxes.
 */

const PETAL_COLORS = [
  "var(--s-color-brand)",
  "var(--s-color-accent)",
  "var(--s-color-warning)",
  "var(--s-color-danger)",
  "var(--s-color-info)",
];

/** Small deterministic random generator, so the same seed draws the same art. */
function createRandom(seed: string) {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = Math.imul(state ^ (state >>> 15), 2246822507);
    state = Math.imul(state ^ (state >>> 13), 3266489909);
    return ((state ^= state >>> 16) >>> 0) / 4294967296;
  };
}

type FlowerArtProps = { seed: string; className?: string };

export function FlowerArt({ seed, className }: FlowerArtProps) {
  const random = createRandom(seed);
  const count = 5 + Math.floor(random() * 4);
  // A shuffle that does not depend on the engine's sort, so the server and
  // the browser draw the same picture (a random comparator made them differ).
  const shuffled = [...PETAL_COLORS];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  const palette = shuffled.slice(0, 3);

  const flowers = Array.from({ length: count }, (_, index) => {
    const spread = (index / (count - 1) - 0.5) * 2;
    return {
      x: 100 + spread * 58 + (random() - 0.5) * 14,
      y: 92 - Math.cos(spread * 1.3) * 34 + (random() - 0.5) * 22,
      radius: 15 + random() * 9,
      petals: 5 + Math.floor(random() * 4),
      color: palette[index % palette.length],
      turn: random() * 60,
    };
  }).sort((a, b) => a.y - b.y);

  return (
    <svg
      viewBox="0 0 200 250"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className={cn("size-full bg-brand-subtle", className)}
    >
      <g stroke="var(--s-color-success)" strokeWidth="3" strokeLinecap="round" fill="none">
        {flowers.map((flower, index) => (
          <path key={index} d={`M${flower.x} ${flower.y} Q ${(flower.x + 100) / 2} 170 100 205`} />
        ))}
      </g>
      {flowers.map((flower, index) => (
        <g key={index} transform={`translate(${flower.x} ${flower.y}) rotate(${flower.turn})`}>
          {Array.from({ length: flower.petals }, (_, petal) => (
            <ellipse
              key={petal}
              cx="0"
              cy={-flower.radius * 0.72}
              rx={flower.radius * 0.42}
              ry={flower.radius * 0.72}
              fill={flower.color}
              fillOpacity="0.9"
              transform={`rotate(${(360 / flower.petals) * petal})`}
            />
          ))}
          <circle r={flower.radius * 0.3} fill="var(--s-color-surface)" />
        </g>
      ))}
      <path
        d="M78 198 h44 l-7 40 h-30 z"
        fill="var(--s-color-surface)"
        stroke="var(--s-color-border-strong)"
      />
    </svg>
  );
}
