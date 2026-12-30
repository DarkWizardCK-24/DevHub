import { formatDate } from "@/lib/format";
import type { Pulse } from "@/lib/types";

const WIDTH = 480;
const HEIGHT = 150;
const PAD = { left: 22, right: 8, top: 10, bottom: 22 };
const INNER_WIDTH = WIDTH - PAD.left - PAD.right;
const INNER_HEIGHT = HEIGHT - PAD.top - PAD.bottom;
const MAX_BAR_WIDTH = 14;
const GRIDLINES = [0, 0.5, 1]; // share of the height, from the top
const BASELINE = 1;

const LEGEND = [
  { label: "Created", swatch: "size-2.5 rounded-sm bg-sky/70" },
  { label: "Completed", swatch: "size-2.5 rounded-sm bg-mint" },
  { label: "Open backlog", swatch: "h-0.5 w-3 rounded bg-accent" },
];

/** Eight weeks of work created vs completed, with the open backlog as a line. */
export function FlowChart({ weeks }: { weeks: Pulse["weeks"] }) {
  const backlog = weeks.map((week) => week.scope_total - week.done_total);
  const peak = Math.max(1, ...weeks.flatMap((week) => [week.created, week.completed]));
  const peakBacklog = Math.max(1, ...backlog);

  const slot = INNER_WIDTH / weeks.length;
  const barWidth = Math.min(MAX_BAR_WIDTH, slot / 3);
  const centerOf = (index: number) => PAD.left + slot * index + slot / 2;
  /** Where a value's top edge sits; `share` is 0 to 1 of the chart height. */
  const topOf = (share: number) => PAD.top + INNER_HEIGHT - share * INNER_HEIGHT;
  const backlogPoints = backlog.map((open, index) => ({ x: centerOf(index), y: topOf(open / peakBacklog) }));

  const bar = (count: number, x: number, className: string) => (
    <rect x={x} y={topOf(count / peak)} width={barWidth} height={(count / peak) * INNER_HEIGHT} rx={3} className={className} />
  );

  return (
    <div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label="Tasks created and completed per week">
        {GRIDLINES.map((share) => {
          const y = PAD.top + INNER_HEIGHT * share;
          return <line key={share} x1={PAD.left} x2={WIDTH - PAD.right} y1={y} y2={y} className="stroke-line" strokeDasharray={share === BASELINE ? undefined : "3 4"} />;
        })}
        <text x={0} y={PAD.top + 4} className="fill-faint text-[9px]">{peak}</text>
        <text x={0} y={PAD.top + INNER_HEIGHT + 3} className="fill-faint text-[9px]">0</text>
        {weeks.map((week, index) => (
          <g key={week.week_start}>
            {bar(week.created, centerOf(index) - barWidth - 1, "fill-sky/70")}
            {bar(week.completed, centerOf(index) + 1, "fill-mint")}
            <text x={centerOf(index)} y={HEIGHT - 6} textAnchor="middle" className="fill-faint text-[9px]">{formatDate(week.week_start)}</text>
          </g>
        ))}
        <polyline points={backlogPoints.map(({ x, y }) => `${x},${y}`).join(" ")} fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="stroke-accent" />
        {backlogPoints.map(({ x, y }) => <circle key={x} cx={x} cy={y} r={2.5} className="fill-surface stroke-accent" strokeWidth={1.5} />)}
      </svg>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
        {LEGEND.map(({ label, swatch }) => <span key={label} className="flex items-center gap-1.5"><span className={swatch} /> {label}</span>)}
      </div>
    </div>
  );
}
