import { cn } from "@/lib/utils";

export function BorderBeam({
  size = 160,
  duration = 8,
  delay = 0,
  colorFrom = "#6366f1",
  colorTo = "#22d3ee",
  className,
}) {
  return (
    <div
      aria-hidden
      style={{
        "--beam-size": size,
        "--beam-duration": `${duration}s`,
        "--beam-delay": `-${delay}s`,
        "--beam-from": colorFrom,
        "--beam-to": colorTo,
      }}
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit]",
        "[border:1px_solid_transparent]",
        "[mask-clip:padding-box,border-box]",
        "[mask-composite:intersect]",
        "[mask:linear-gradient(transparent,transparent),linear-gradient(#000,#000)]",
        "after:content-[''] after:absolute after:aspect-square after:w-[calc(var(--beam-size)*1px)]",
        "after:animate-border-beam",
        "after:[animation-delay:var(--beam-delay)]",
        "after:[background:linear-gradient(to_left,var(--beam-from),var(--beam-to),transparent)]",
        "after:[offset-anchor:90%_50%]",
        "after:[offset-path:rect(0_auto_auto_0_round_calc(var(--beam-size)*1px))]",
        className,
      )}
    />
  );
}
