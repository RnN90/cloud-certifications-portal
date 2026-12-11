import type { ReactNode } from "react";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground antialiased">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-10 h-[70vh] w-[70vh] rounded-full bg-primary/10 blur-3xl animate-drift" />
        <div className="absolute -right-32 bottom-0 h-[55vh] w-[55vh] rounded-full bg-accent/8 blur-3xl" />
      </div>
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
