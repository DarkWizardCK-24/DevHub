import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";

interface WidgetCardProps<T> {
  title: string;
  icon: ReactNode;
  /** Page behind "View all". */
  href: string;
  /** Undefined while loading. */
  items?: T[];
  empty: { illustration: ReactElement; title: string; description: string };
  children: (items: T[]) => ReactNode;
}

function WidgetSkeleton() {
  return (
    <div className="space-y-3 rounded-[var(--radius-card)] border border-line bg-surface p-5">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-4/5" />
      <Skeleton className="h-3 w-3/5" />
    </div>
  );
}

/** Frame of a dashboard list: heading, "View all" link, loading and empty states. */
export function WidgetCard<T>({ title, icon, href, items, empty, children }: WidgetCardProps<T>) {
  if (!items) return <WidgetSkeleton />;
  return (
    <Card>
      <CardHeader
        title={title}
        icon={icon}
        action={
          <Link href={href} className="group inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-accent">
            View all <ArrowRight className="size-3 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        }
      />
      {items.length === 0 ? <EmptyState className="py-7" {...empty} /> : children(items)}
    </Card>
  );
}
