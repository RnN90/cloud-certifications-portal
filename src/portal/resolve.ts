import { builtInLabels } from "./labels";
import type { Certification, Labels, PortalConfig, Provider } from "./types";

/** Replaces {name} placeholders; unknown ones are left as written. */
export function fillText(text: string, values: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

/** Combines the validated portal files into what the pages render. */
export function resolvePortal(
  config: PortalConfig,
  providers: Provider[],
  certifications: Certification[],
) {
  return {
    config,
    labels: { ...builtInLabels[config.language], ...config.labels } as Labels,
    count: certifications.length,
    intro: fillText(config.intro, { count: certifications.length }),
    // Display order: providers as listed, then certifications as listed.
    groups: providers
      .map((provider) => ({
        provider,
        certifications: certifications.filter((cert) => cert.provider === provider.id),
      }))
      .filter((group) => group.certifications.length > 0),
  };
}

export type Portal = ReturnType<typeof resolvePortal>;
