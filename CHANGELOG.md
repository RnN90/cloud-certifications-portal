# Changelog

Todas as alterações relevantes deste projeto são documentadas neste arquivo, seguindo o padrão [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Não publicado — Preparação v1.0.0]

### Adicionado

- Padronização completa da documentação, templates do GitHub e guias operacionais para português brasileiro (padrão ECEL).
- Suporte no `scripts/smoke-test.sh` e no CI para Default Custom Domain (HTTP `301` com preservação de path/query), verificação direta do origin Azure (`--connect-to`), verificação opcional de proxy Cloudflare (`--require-cloudflare`) e 10 testes de regressão em `tests/smoke-test.test.ts`.
- Exceção estrita, cumulativa e auditável em `infra/azure/provision.sh` com testes unitários em `tests/provision.test.ts`.
- `ADR-009` formalizando a arquitetura definitiva em repositório único (classificando a proposta de dois repositórios como _superseded_) e o posicionamento da infraestrutura de referência.

### Alterado

- Documentação de implantação (`docs/deployment-azure.md`) atualizada com configuração SSL/TLS **Full (strict)** no Cloudflare, renovação automática de certificado Azure e implantação genérica.
- Arquitetura (`docs/architecture.md`) expandida com orientações de distribuição estática em provedores genéricos.

## [Baseline Greenfield — 2026-12-11]

### Adicionado

- Aplicação estática em React 19, TypeScript, Vite e Tailwind CSS 4 com pré-renderização HTML (`index.html` e `404.html`).
- Configuração declarativa em `portal/` com validação por JSON Schema (`schemas/`) e Ajv (`scripts/portal.ts`).
- Catálogo demonstrativo independente (`example/`) com assets próprios sob Licença MIT.
- Suíte de testes unitários, validação de build, acessibilidade (`axe-core`), responsividade e regressão visual em container Playwright.
- Pipeline GitHub Actions (`ci.yml`) com publicação por artefato único validado para Azure Static Web Apps e scripts idempotentes em `infra/azure/`.
