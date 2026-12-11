import { ThemeToggle } from "../components/theme-toggle";
import { VendorSection } from "../components/vendor-section";
import { catalog } from "../data/catalog";

export function CertificationsPage() {
  const total = catalog.reduce((sum, group) => sum + group.certs.length, 0);

  return (
    <main className="relative z-10 mx-auto w-full max-w-6xl px-5 py-12 md:py-16">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-4xl font-bold tracking-tight md:text-6xl">
          Certificações
        </h1>
        <ThemeToggle />
      </div>
      <p className="mt-4 max-w-2xl text-pretty text-muted-foreground md:text-lg">
        {total} credenciais em Microsoft, AWS, Oracle Cloud e Google Cloud.
      </p>
      <div className="mt-10 space-y-10">
        {catalog.map((group) => (
          <VendorSection key={group.vendor} {...group} />
        ))}
      </div>
    </main>
  );
}
