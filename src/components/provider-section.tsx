import { portal } from "../portal";
import { fillText, type Portal } from "../portal/resolve";

export function ProviderSection({ provider, certifications }: Portal["groups"][number]) {
  return (
    <section>
      <div className="flex items-baseline justify-between gap-4 border-b border-border pb-3">
        <h2 className="min-w-0 wrap-break-word font-display text-2xl font-bold tracking-tight">
          {provider.name}
        </h2>
        <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-primary">
          {String(certifications.length).padStart(2, "0")} {portal.labels.credentials}
        </span>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {certifications.map(({ id, name, badge }) => (
          <li
            key={id}
            className="flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-sm"
          >
            <img
              src={`${import.meta.env.BASE_URL}badges/${badge}`}
              alt={fillText(portal.labels.badgeAlt, { provider: provider.name, name })}
              width={72}
              height={72}
              loading="lazy"
              decoding="async"
              className="size-18 shrink-0"
            />
            <span className="min-w-0 wrap-anywhere">{name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
