import type { ProjectDetail } from "@/lib/types";
import { TAB_META } from "../components/project-tab-bar";
import type { ProjectTab } from "../project-tabs";
import type { OpenTab } from "./tab-link";

interface Tile {
  tab: ProjectTab;
  value: number;
  /** Defaults to the tab's own label. */
  label?: string;
}

/** How much the project holds in each section; each tile opens its tab. */
export function SectionTiles({ counts, onTab }: { counts: ProjectDetail["counts"]; onTab: OpenTab }) {
  const tiles: Tile[] = [
    { tab: "tasks", value: counts.tasks, label: `Tasks · ${counts.open_tasks} open` },
    { tab: "notes", value: counts.notes },
    { tab: "files", value: counts.files },
    { tab: "links", value: counts.links },
    { tab: "vault", value: counts.credentials, label: "Credentials" },
    { tab: "team", value: counts.members },
    { tab: "builds", value: counts.builds },
  ];
  return (
    <div className="grid grid-cols-2 content-start gap-3 sm:grid-cols-4 lg:grid-cols-3">
      {tiles.map(({ tab, value, label }) => {
        const { icon: Icon, label: tabLabel } = TAB_META[tab];
        return (
          <button
            key={tab}
            type="button"
            onClick={() => onTab(tab)}
            className="group rounded-2xl border border-line/70 bg-surface p-4 text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-line-strong hover:shadow-pop"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-accent-soft text-accent transition-transform group-hover:scale-110"><Icon className="size-4" /></span>
            <p className="mt-3 text-2xl leading-none font-medium tracking-[-0.04em] tabular-nums">{value}</p>
            <p className="mt-1.5 text-xs text-muted">{label ?? tabLabel}</p>
          </button>
        );
      })}
    </div>
  );
}
