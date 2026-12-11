import { SunMoon } from "lucide-react";
import { useTheme } from "../hooks/use-theme";
import { portal } from "../portal";

export function ThemeToggle() {
  const { isLight, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={portal.labels.themeToggle}
      aria-pressed={isLight}
      className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-surface px-2.5 font-mono text-[11px] font-medium uppercase tracking-wider whitespace-nowrap text-muted-foreground transition-[border-color,color] hover:border-primary/40 hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
    >
      <SunMoon className="size-4 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">
        {isLight ? portal.labels.themeLight : portal.labels.themeDark}
      </span>
    </button>
  );
}
