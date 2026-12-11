import { links } from "../data/links";

const footerLinks = [
  { label: "GitHub", href: links.github },
  { label: "LinkedIn", href: links.linkedin },
  { label: "Site", href: links.website },
];

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 font-mono text-[11px] text-muted-foreground">
        <p>RNNCORP — Renan Ortega · console de laboratório</p>
        <div className="flex gap-4">
          {footerLinks.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-foreground"
            >
              {label}
            </a>
          ))}
        </div>
        <div className="flex flex-col gap-1 sm:items-end">
          <p className="text-primary">© 2026 · Renan Ortega</p>
        </div>
      </div>
    </footer>
  );
}
