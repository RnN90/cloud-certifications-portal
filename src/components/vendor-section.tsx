import type { VendorGroup } from "../data/catalog";

export function VendorSection({ vendor, certs }: VendorGroup) {
  return (
    <section>
      <div className="flex items-baseline justify-between border-b border-border pb-3">
        <h2 className="font-display text-2xl font-bold tracking-tight">{vendor}</h2>
        <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
          {String(certs.length).padStart(2, "0")} credenciais
        </span>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {certs.map(({ name, badge }) => (
          <li
            key={name}
            className="flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-sm"
          >
            <img
              src={`${import.meta.env.BASE_URL}badges/${badge}`}
              alt={`Ícone da certificação ${vendor}: ${name}`}
              width={72}
              height={72}
              loading="lazy"
              decoding="async"
              className="size-18 shrink-0"
            />
            <span>{name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
