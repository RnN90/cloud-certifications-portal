import { Github, Linkedin, SunMoon } from "lucide-react";
import { links } from "../data/links";
import { useTheme } from "../hooks/use-theme";

const iconLink =
  "grid size-8 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground";

export function SiteHeader() {
  const { isLight, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center gap-5 px-5 py-3">
        <a
          href={import.meta.env.BASE_URL}
          className="font-display text-lg font-bold tracking-tight"
          aria-label="RNNCORP Home"
        >
          RNN<span className="text-primary">C</span>ORP
        </a>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <div className="hidden gap-1 sm:flex">
            <a
              href={links.github}
              target="_blank"
              rel="noreferrer"
              className={iconLink}
              aria-label="GitHub"
            >
              <Github className="size-4" aria-hidden="true" />
            </a>
            <a
              href={links.linkedin}
              target="_blank"
              rel="noreferrer"
              className={iconLink}
              aria-label="LinkedIn"
            >
              <Linkedin className="size-4" aria-hidden="true" />
            </a>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Alternar entre tema claro e escuro"
            aria-pressed={isLight}
            className="inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-surface px-2.5 font-mono text-[11px] font-medium uppercase tracking-wider whitespace-nowrap text-muted-foreground transition-[border-color,color] hover:border-primary/40 hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
          >
            <SunMoon className="size-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{isLight ? "Claro" : "Escuro"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
