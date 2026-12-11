import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { App, type PageId } from "./app";
import { portal } from "./portal";
import { fillText } from "./portal/resolve";

interface Page {
  id: PageId;
  file: string;
  title: string;
  description: string;
  social: boolean;
}

const { config, labels } = portal;

const pages: Page[] = [
  {
    id: "home",
    file: "index.html",
    title: config.title,
    description: config.seo.description,
    social: true,
  },
  {
    id: "not-found",
    file: "404.html",
    title: `${labels.notFoundTitle} — ${config.title}`,
    description: fillText(labels.notFoundText, { title: config.title }),
    social: false,
  },
];

const escapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (char) => escapes[char] ?? char);

function meta(attribute: "name" | "property", key: string, content: string) {
  return `<meta ${attribute}="${key}" content="${escapeHtml(content)}" />`;
}

function renderHead({ title, description, social }: Page) {
  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    meta("name", "author", config.owner),
    meta("name", "description", description),
  ];
  // The 404 page is never indexed, whatever the portal setting.
  if (!config.seo.indexable || !social) tags.push(meta("name", "robots", "noindex, nofollow"));
  if (social && config.seo.url) {
    tags.push(`<link rel="canonical" href="${escapeHtml(config.seo.url)}/" />`);
    tags.push(meta("property", "og:url", `${config.seo.url}/`));
  }
  if (social) {
    tags.push(
      meta("property", "og:title", title),
      meta("property", "og:description", config.seo.socialDescription ?? description),
      meta("property", "og:type", "website"),
      meta("name", "twitter:card", "summary"),
    );
  }
  return tags.join("\n    ");
}

export function renderPages() {
  const themeClass = config.defaultTheme === "light" ? ' class="light"' : "";
  return pages.map((page) => ({
    id: page.id,
    file: page.file,
    htmlAttributes: `lang="${escapeHtml(config.language)}"${themeClass}`,
    head: renderHead(page),
    html: renderToString(
      <StrictMode>
        <App page={page.id} />
      </StrictMode>,
    ),
  }));
}
