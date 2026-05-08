import * as React from "react";
import { cn } from "@/lib/utils";

export const MagicCard = React.forwardRef(
  (
    {
      children,
      className,
      gradientColor = "rgba(99, 102, 241, 0.18)",
      gradientSize = 220,
      style,
      ...props
    },
    forwardedRef,
  ) => {
    const innerRef = React.useRef(null);
    const setRefs = (node) => {
      innerRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    };

    const handleMouseMove = React.useCallback((event) => {
      const el = innerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--magic-x", `${event.clientX - rect.left}px`);
      el.style.setProperty("--magic-y", `${event.clientY - rect.top}px`);
    }, []);

    return (
      <div
        ref={setRefs}
        onMouseMove={handleMouseMove}
        className={cn(
          "group relative overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm transition-shadow duration-300 hover:shadow-lg",
          className,
        )}
        style={{
          "--magic-color": gradientColor,
          "--magic-size": `${gradientSize}px`,
          ...style,
        }}
        {...props}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(var(--magic-size) circle at var(--magic-x, -200px) var(--magic-y, -200px), var(--magic-color), transparent 70%)",
          }}
        />
        {children}
      </div>
    );
  },
);
MagicCard.displayName = "MagicCard";
