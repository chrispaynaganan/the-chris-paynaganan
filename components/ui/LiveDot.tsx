import { cn } from "@/lib/cn";

/** A small green dot with a soft, slow pulse. Still under reduced motion. */
export function LiveDot({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("relative flex size-2 shrink-0", className)}
    >
      <span className="animate-ping-soft bg-ok absolute inset-0 rounded-full motion-reduce:animate-none" />
      <span className="bg-ok relative size-full rounded-full" />
    </span>
  );
}
