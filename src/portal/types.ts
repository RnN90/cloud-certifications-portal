// Shape of the files in portal/. The JSON Schemas in schemas/ are what validation enforces.

export interface Labels {
  /** Unit shown next to each provider's total. */
  credentials: string;
  /** Alternative text of a badge. Accepts {provider} and {name}. */
  badgeAlt: string;
  emptyCatalog: string;
  themeToggle: string;
  themeLight: string;
  themeDark: string;
  notFoundCode: string;
  notFoundTitle: string;
  /** Accepts {title}. */
  notFoundText: string;
  notFoundLink: string;
}

export interface PortalConfig {
  title: string;
  owner: string;
  heading: string;
  /** Accepts {count}. */
  intro: string;
  language: string;
  defaultTheme: "dark" | "light";
  seo: { description: string; socialDescription?: string; indexable?: boolean; url?: string };
  labels?: Partial<Labels>;
}

export interface Provider {
  id: string;
  name: string;
}

export interface Certification {
  id: string;
  name: string;
  provider: string;
  /** Path inside the portal's badges folder. */
  badge: string;
}
