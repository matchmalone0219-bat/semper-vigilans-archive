import { cn } from "@/lib/cn";

/** Numbered section label: only the number carries the brand red; the label reads in grey. */
export function Kicker({ no, children, className }: { no: string; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("font-display font-semibold uppercase text-faint", className)}>
      <span className="text-blood-text">{no}</span> / {children}
    </span>
  );
}
