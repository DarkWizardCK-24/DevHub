import type { ReactNode } from "react";
import type { ProjectTab } from "../project-tabs";

export type OpenTab = (tab: ProjectTab) => void;

/** Text button in a card header that opens another tab of the project. */
export function TabLink({ tab, onTab, children }: { tab: ProjectTab; onTab: OpenTab; children: ReactNode }) {
  return (
    <button type="button" onClick={() => onTab(tab)} className="text-[13px] font-medium text-muted hover:text-accent">
      {children}
    </button>
  );
}
