import type { Labels } from "./types";

/** Languages with built-in interface texts. Others must fill every key in portal.json "labels". */
export const builtInLabels: Record<string, Labels> = {
  en: {
    credentials: "credentials",
    badgeAlt: "{provider} badge: {name}",
    emptyCatalog: "No certifications published yet.",
    themeToggle: "Switch between light and dark theme",
    themeLight: "Light",
    themeDark: "Dark",
    notFoundCode: "Error 404",
    notFoundTitle: "Page not found",
    notFoundText: "The address you requested does not exist in {title}.",
    notFoundLink: "View certifications",
  },
  "pt-BR": {
    credentials: "credenciais",
    badgeAlt: "Ícone da certificação {provider}: {name}",
    emptyCatalog: "Nenhuma certificação publicada ainda.",
    themeToggle: "Alternar entre tema claro e escuro",
    themeLight: "Claro",
    themeDark: "Escuro",
    notFoundCode: "Erro 404",
    notFoundTitle: "Página não encontrada",
    notFoundText: "O endereço solicitado não existe no {title}.",
    notFoundLink: "Ver certificações",
  },
};

export const labelKeys = Object.keys(builtInLabels["en"]!) as (keyof Labels)[];
