import { ThemeToggle } from "../components/theme-toggle";

export function NotFoundPage() {
  return (
    <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-12 md:py-16">
      <div className="flex justify-end">
        <ThemeToggle />
      </div>
      <div className="m-auto max-w-md text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">Erro 404</p>
        <h1 className="mt-4 font-display text-5xl font-bold tracking-tight text-foreground">
          Página não encontrada
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          O endereço solicitado não existe no Cloud Certifications Portal.
        </p>
        <div className="mt-6">
          <a
            href={import.meta.env.BASE_URL}
            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium whitespace-nowrap text-primary-foreground shadow-console transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-primary/90"
          >
            Ver certificações
          </a>
        </div>
      </div>
    </main>
  );
}
