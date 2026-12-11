import { ProviderSection } from "../components/provider-section";
import { ThemeToggle } from "../components/theme-toggle";
import { portal } from "../portal";

export function CertificationsPage() {
  return (
    <main className="relative z-10 mx-auto w-full max-w-6xl px-5 py-12 md:py-16">
      <div className="flex items-center justify-between gap-4">
        <h1 className="min-w-0 font-display text-4xl font-bold tracking-tight wrap-break-word md:text-6xl">
          {portal.config.heading}
        </h1>
        <ThemeToggle />
      </div>
      <p className="mt-4 max-w-2xl text-pretty text-muted-foreground md:text-lg">{portal.intro}</p>
      <div className="mt-10 space-y-10">
        {portal.groups.map((group) => (
          <ProviderSection key={group.provider.id} {...group} />
        ))}
        {portal.count === 0 && (
          <p className="text-muted-foreground">{portal.labels.emptyCatalog}</p>
        )}
      </div>
    </main>
  );
}
