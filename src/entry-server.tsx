import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { App, type PageId } from "./app";

interface Page {
  id: PageId;
  file: string;
  title: string;
  description: string;
  social: boolean;
}

const pages: Page[] = [
  {
    id: "home",
    file: "index.html",
    title: "Cloud Certifications Portal",
    description: "Certificações de Renan Ortega: Microsoft, AWS, OCI e Google Cloud.",
    social: true,
  },
  {
    id: "not-found",
    file: "404.html",
    title: "Página não encontrada — Cloud Certifications Portal",
    description: "O endereço solicitado não existe no Cloud Certifications Portal.",
    social: false,
  },
];

function renderHead({ title, description, social }: Page) {
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    // Indexing stays off until the public domain is decided.
    `<meta name="robots" content="noindex, nofollow" />`,
  ];
  if (social) {
    tags.push(
      `<meta property="og:title" content="${title}" />`,
      `<meta property="og:description" content="Credenciais técnicas Microsoft, AWS, OCI e GCP de Renan Ortega." />`,
      `<meta property="og:type" content="website" />`,
      `<meta name="twitter:card" content="summary" />`,
    );
  }
  return tags.join("\n    ");
}

export function renderPages() {
  return pages.map((page) => ({
    id: page.id,
    file: page.file,
    head: renderHead(page),
    html: renderToString(
      <StrictMode>
        <App page={page.id} />
      </StrictMode>,
    ),
  }));
}
