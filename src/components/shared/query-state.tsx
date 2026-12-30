import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { ListSkeleton } from "@/components/ui/list-skeleton";

interface QueryStateProps<T> {
  /** The result of `useApi` or `useCursorPages`. */
  query: { data?: T; error?: Error; isLoading: boolean; mutate: () => unknown };
  errorTitle: string;
  skeleton?: ReactNode;
  /** Shown instead of the content when set; pass it only when there is nothing to list. */
  empty?: ReactNode;
  /** Put the error and empty states in a card, for content that brings its own cards. */
  framed?: boolean;
  children: (data: T) => ReactNode;
}

/** The states every list goes through: loading, failed (with retry), empty, then the content. */
export function QueryState<T>({ query, errorTitle, skeleton = <ListSkeleton />, empty, framed = false, children }: QueryStateProps<T>) {
  const { data, error, isLoading, mutate } = query;
  const frame = (content: ReactNode) => (framed ? <Card>{content}</Card> : content);

  if (isLoading && !data) return skeleton;
  if (error) return frame(<ErrorState title={errorTitle} message={error.message} onRetry={() => mutate()} />);
  if (!data) return skeleton;
  if (empty) return frame(empty);
  return children(data);
}
