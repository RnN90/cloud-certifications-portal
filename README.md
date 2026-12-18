# Cloud Certifications Portal

Portfólio estático e reutilizável para certificações profissionais. Você descreve suas credenciais em arquivos JSON, adiciona as imagens dos badges e o build gera um site rápido, acessível e pré-renderizado — sem backend e sem banco de dados.

|                             Escuro                              |                              Claro                              |
| :-------------------------------------------------------------: | :-------------------------------------------------------------: |
| ![Portal de exemplo, tema escuro](docs/images/example-dark.png) | ![Portal de exemplo, tema claro](docs/images/example-light.png) |

As capturas exibem o [portal de exemplo](example), que utiliza dados fictícios. A pasta `portal/` contém as credenciais da instância de referência publicada em [certifications.renanortega.com.br](https://certifications.renanortega.com.br).

## Objetivos

- Oferecer um motor estático reutilizável, desacoplado do catálogo pessoal, personalizável apenas por arquivos declarativos.
- Entregar HTML completo no build (legível mesmo sem JavaScript), com acessibilidade automatizada, temas claro/escuro e zero requisições externas em runtime.
- Manter pipeline de CI/CD segura, determinística e reproduzível por terceiros sem dependência de infraestrutura privada.

## Funcionalidades

- Títulos, proprietário, textos, idioma, metadados, provedores e certificações configurados em JSON, sem editar código React.
- Suporte a qualquer provedor de certificação, com pasta própria de badges.
- Validação rigorosa via JSON Schema e regras adicionais no terminal, no build e no CI (com autocomplete/sugestão em editores compatíveis).
- Páginas `index.html` e `404.html` pré-renderizadas no build.
- Temas claro e escuro com alternância por teclado, preferência persistida (tolerante a armazenamento bloqueado) e suporte a `prefers-reduced-motion`.
- Independência total em runtime: fontes e badges servidos localmente pelo próprio portal.
- Workflow de CI completo e implantação opcional para Azure Static Web Apps (desativada por padrão até ser configurada).

## Stack tecnológica

- **Interface e build:** React 19, TypeScript 5.9, Vite 8, Tailwind CSS 4, Lucide React.
- **Pré-renderização estática:** `react-dom/server` (`scripts/prerender.mjs`).
- **Validação declarativa:** JSON Schema + Ajv (`scripts/portal.ts`).
- **Testes e qualidade:** Bun Test, Playwright, `@axe-core/playwright`, ESLint, Prettier, `actionlint`, Gitleaks.

## Arquitetura

O motor da aplicação (`src/`) lê o conteúdo através de `src/portal/`, combinando `portal.json`, `providers.json`, `certifications.json` e os textos da interface. Durante `bun run build`, o Vite gera os assets estáticos, compila o bundle SSR e pré-renderiza `index.html` e `404.html` em `dist/`. O resultado pode ser servido na raiz de qualquer servidor HTTP estático. Consulte [docs/architecture.md](docs/architecture.md) e os [registros de decisão arquitetural (ADRs)](docs/adr/README.md).

## Pré-requisitos

- [Bun](https://bun.sh) `1.4.4`
- [Node.js](https://nodejs.org) `>= 22.22.1`
- **Docker** (necessário apenas para os testes de navegador em container fixado e varredura de segredos com Gitleaks)

## Quick Start

```bash
git clone https://github.com/RnN90/cloud-certifications-portal.git
cd cloud-certifications-portal
bun install --frozen-lockfile --ignore-scripts
bun run dev
```

Para executar diretamente com o catálogo demonstrativo fictício (ou ao partir de um arquivo fonte de release, no qual `portal/` é omitido):

```bash
PORTAL_DIR=example bun run dev
```

## Execução local e configuração de catálogo próprio

Use um clone, um fork ou o arquivo fonte de uma [release](https://github.com/RnN90/cloud-certifications-portal/releases) (que já exclui o catálogo e os badges da instância de referência):

```bash
rm -rf portal tests/original-catalog  # remove o conteúdo da instância de referência e seus testes específicos
cp -r example portal                  # inicia a partir do catálogo demonstrativo
bun run validate
```

Edite os arquivos em `portal/`:

| Arquivo               | Conteúdo                                                  |
| --------------------- | --------------------------------------------------------- |
| `portal.json`         | Título, proprietário, textos, idioma, tema e metadados    |
| `providers.json`      | Provedores de certificação, na ordem de exibição          |
| `certifications.json` | Lista de certificações                                    |
| `badges/`             | Imagens dos badges (preferencialmente uma pasta/provedor) |

Exemplo de entrada em `portal/certifications.json`:

```json
{
  "id": "example-cloud-architect",
  "name": "Sample Cloud Architect",
  "provider": "example-cloud",
  "badge": "example-cloud/architect.svg"
}
```

## Customização de identidade visual

- Título, cabeçalho, introdução, idioma (`en`, `pt-BR` ou textos customizados em `labels`), tema padrão (`dark`/`light`) e metadados SEO (`description`, `socialDescription`, `indexable`, `url`) são ajustados em `portal/portal.json`.
- O ícone do site fica em `public/favicon.svg`.
- Consulte o [guia completo de customização](docs/customization.md) para todos os campos, regras de badges (`.png`, `.webp`, `.jpg`, `.svg`) e mensagens de validação.

## Build e comandos principais

| Comando                | O que faz                                                                    |
| ---------------------- | ---------------------------------------------------------------------------- |
| `bun run dev`          | Servidor de desenvolvimento local                                            |
| `bun run validate`     | Valida os arquivos JSON e os badges de `portal/` (ou `PORTAL_DIR`)           |
| `bun run build`        | Valida e gera o site estático pré-renderizado em `dist/` (ou `DIST_DIR`)     |
| `bun run preview`      | Serve `dist/` localmente com os headers de segurança de produção             |
| `bun run check`        | Executa `validate`, `lint`, `format:check`, `typecheck`, `build` e `test`    |
| `bun run test:e2e`     | Testes de navegador, responsividade, acessibilidade e regressão visual (E2E) |
| `bun run scan:secrets` | Varredura de segredos em commits e diretórios rastreados                     |

Para testar com o catálogo demonstrativo sem sobrescrever `portal/`:

```bash
PORTAL_DIR=example DIST_DIR=dist-example bun run build
```

## Testes

- `bun test tests` executa os testes unitários de validação, build genérico, HTML gerado, workflows e scripts de infraestrutura.
- `bun run test:e2e` executa a suíte Playwright (em container fixado via `scripts/e2e.sh`) cobrindo alternância de tema, isolamento de rede, CSP, responsividade e acessibilidade (`axe-core`).
- `tests/original-catalog/` protege exclusivamente a instância de referência; remova essa pasta ao adotar seu próprio catálogo.

## Deployment e CI/CD

- **CI:** O GitHub Actions (`.github/workflows/ci.yml`) valida em todo Pull Request: integridade de diff, `actionlint`, `bun audit`, Gitleaks, `bun run check` e `bun run test:e2e`.
- **Hospedagem estática genérica:** O conteúdo de `dist/` pode ser publicado na raiz de qualquer servidor estático (GitHub Pages, Cloudflare Pages, Netlify, S3/CloudFront, Azure Static Web Apps etc.). Consulte [docs/architecture.md](docs/architecture.md) para detalhes sobre headers e página 404.
- **Azure Static Web Apps (guia completo):** O workflow já inclui os jobs de deploy (desativados por padrão até que `AZURE_DEPLOY_ENABLED=true` seja definido), publicando exatamente o artefato validado pelo job `quality` e executando `scripts/smoke-test.sh` (com suporte a Default Custom Domain HTTP `301`, verificação direta de origin via `--connect-to` e domínio público). Veja [docs/deployment-azure.md](docs/deployment-azure.md).

## Estrutura do repositório

```text
.
├── .github/            # Workflows CI/CD e templates de Issues/PR
├── docs/               # Arquitetura, customização, assets, deployment e ADRs
├── example/            # Catálogo demonstrativo fictício com badges próprios (MIT)
├── infra/azure/        # Scripts idempotentes de provisionamento e vínculo GitHub
├── portal/             # Catálogo e badges da instância de referência (excluídos de git archive)
├── public/             # Fontes locais (OFL), favicon, licenças de terceiros e staticwebapp.config.json
├── schemas/            # JSON Schemas para portal.json, providers.json e certifications.json
├── scripts/            # Validação, pré-renderização, E2E, secret scan e smoke tests
├── src/                # Motor React/TypeScript do portal
└── tests/              # Testes unitários, E2E e suíte do catálogo original
```

## Segurança e contribuição

- Políticas de divulgação e escopo de segurança: [SECURITY.md](SECURITY.md).
- Diretrizes de contribuição e fluxo de Pull Request: [CONTRIBUTING.md](CONTRIBUTING.md).

## Licenciamento

O código-fonte, a documentação e os assets criados para este projeto (`example/`, `tests/fixtures/`, `public/favicon.svg`) são distribuídos sob a [Licença MIT](LICENSE).

A Licença MIT **não cobre** os badges de certificação em `portal/badges/`, nomes e marcas registradas de terceiros, dados pessoais em `portal/`, fontes (`public/fonts/`, sob SIL OFL 1.1) nem bibliotecas de terceiros (`public/third-party-licenses.txt`). Consulte [NOTICE.md](NOTICE.md) e [docs/assets.md](docs/assets.md).

## Limitações conhecidas

- Página única em um idioma por instância; não inclui busca, filtros, datas de validade ou links de verificação.
- O portal deve ser publicado na raiz de um domínio (não em subdiretório).
- Textos nativos embutidos existem para `en` e `pt-BR`; outros idiomas exigem preenchimento do objeto `labels` em `portal.json`.
- Visitantes que selecionaram o tema não padrão podem observar o tema padrão por um breve instante antes da hidratação.
- A instância de referência utiliza Azure Static Web Apps (SKU `Free`) em assinatura Visual Studio Enterprise por decisão explícita do proprietário com aceitação de risco registrada em `.planning/`, não sendo recomendada como modelo contratual de produção para terceiros.

## Documentação detalhada

- [Guia de customização](docs/customization.md)
- [Arquitetura e distribuição estática](docs/architecture.md)
- [Assets e licenciamento](docs/assets.md)
- [Guia de publicação no Azure Static Web Apps](docs/deployment-azure.md)
- [Registros de decisão arquitetural (ADRs)](docs/adr/README.md)
- [Histórico de alterações](CHANGELOG.md)
