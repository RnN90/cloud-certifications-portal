# Arquitetura

## Componentes

| Parte                      | Onde                              | Quando muda                          |
| -------------------------- | --------------------------------- | ------------------------------------ |
| Conteúdo do portal         | `portal/`                         | Ao editar seu portfólio              |
| Conteúdo demonstrativo     | `example/`                        | Quando o formato dos arquivos evolui |
| Contrato dos arquivos      | `schemas/`, `src/portal/types.ts` | Quando uma configuração é adicionada |
| Validação                  | `scripts/portal.ts`               | Quando uma regra é adicionada        |
| Motor da aplicação         | `src/`                            | Quando visual ou comportamento mudam |
| Build                      | `vite.config.ts`, `scripts/`      | Quando a saída gerada muda           |
| Configuração de hospedagem | `public/staticwebapp.config.json` | Quando headers ou cache mudam        |
| Provisionamento Azure      | `infra/azure/`                    | Quando recursos de hospedagem mudam  |

O diretório `src/` não contém nomes, provedores ou textos específicos de uma pessoa. Ele lê todo o conteúdo através de `src/portal/`, que combina os três arquivos JSON e os textos da interface.

## Build

`bun run build` executa três etapas:

1. `vite build` valida o portal e gera CSS, JavaScript, badges, `robots.txt` e o template HTML.
2. `vite build --ssr` compila o bundle de renderização no servidor.
3. `scripts/prerender.mjs` grava `index.html` e `404.html` com todo o HTML pré-renderizado e remove a saída temporária da etapa 2.

No navegador, o React hidrata o HTML já existente. JavaScript só é necessário para alternar entre os temas claro e escuro.

## Distribuição estática genérica

O diretório `dist/` gerado pelo build é autocontido e não depende do Azure Static Web Apps. Qualquer servidor HTTP estático capaz de servir arquivos na raiz de um domínio (GitHub Pages, Cloudflare Pages, Netlify, AWS S3 + CloudFront, Nginx, Caddy etc.) pode publicar `dist/`.

Diferenças a observar entre plataformas de hospedagem:

- **Página 404:** O arquivo `dist/404.html` já é pré-renderizado. Servidores estáticos devem retornar HTTP `404` com `404.html` em rotas inexistentes, evitando _SPA fallback_ com HTTP `200`.
- **Headers de segurança e cache:** `public/staticwebapp.config.json` configura CSP restrita (`default-src 'none'`), HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` e cache de longo prazo para `assets/` no Azure Static Web Apps. Em outras plataformas, replique esses headers na configuração equivalente (ex.: `_headers` ou regras do servidor).
- **Raiz do domínio:** Os caminhos de assets e badges assumem publicação na raiz (`/`).

## Testes

| Onde                      | O que comprova                                                                                       |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| `tests/*.test.ts`         | Regras de validação, HTML gerado, builds de três portais independentes, workflows e scripts `infra/` |
| `tests/e2e/`              | Tema, isolamento de rede, CSP, responsividade e acessibilidade (`portal/` e portais independentes)   |
| `tests/original-catalog/` | As 40 certificações da instância de referência, hashes dos badges e paridade visual aprovada         |

Os portais independentes são `example/` e os dois em `tests/fixtures/`: um vazio e outro com uma única certificação, textos longos, tema claro e idioma sem textos nativos embutidos.

Remova `tests/original-catalog/` ao substituir o conteúdo de `portal/`. Os demais testes não dependem dele.

Os testes de navegador rodam em container Playwright com versão fixada para garantir igualdade de pixels entre máquinas. Containers são usados apenas como ferramenta de teste.
