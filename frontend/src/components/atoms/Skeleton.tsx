import { cn } from "@/lib/cn";

/** Grey placeholder bar shaped like the content that is loading. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse bg-surface-container", className)} />;
}
