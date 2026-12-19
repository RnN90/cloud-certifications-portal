# Registros de Decisão Arquitetural (ADRs)

## ADR-001: Baseline de referência (2026-12-11)

**Decisão.** A referência visual e de conteúdo inicial é a página de certificações do site pessoal do autor, no commit `b664d048a0d6b5b6a4a43486e4fad92bb23d9df3` do seu repositório privado.

**Motivo.** Uma referência fixa torna a paridade mensurável.

**Consequência.** Alterações posteriores no site pessoal não chegam automaticamente a este projeto.

## ADR-002: Escopo de dados (2026-12-11)

**Decisão.** O portal exibe nome, provedor e badge. Não exibe datas, status, níveis, códigos ou links de verificação.

**Motivo.** A página de referência não os exibia. Existiam apenas no catálogo anterior, preservado no histórico Git.

**Consequência.** A validação recusa campos extras. O formato declarativo foi consolidado na `ADR-007`.

## ADR-003: Fronteira entre conteúdo privado e repositório público (2026-12-11 — _atualizada pela ADR-009_)

**Decisão histórica.** Apenas os componentes, estilos, dados e assets necessários à página de certificações foram trazidos para este repositório, sem importar o histórico do repositório privado de referência.

**Motivo.** Isolar o histórico do site pessoal e aplicar varredura de segredos.

**Status.** Complementada e consolidada em repositório único pela `ADR-009`.

## ADR-004: Stack e geração estática (2026-12-11)

**Decisão.** React, TypeScript, Vite e Tailwind CSS, com HTML pré-renderizado no build via `react-dom/server`.

**Alternativas avaliadas (históricas).** TanStack Start adicionaria servidor e roteador desnecessários para uma página estática. Uma SPA pura entregaria HTML vazio sem JavaScript. Astro (usado na versão inicial legada deste repositório) não reaproveitava diretamente os componentes React da referência.

**Consequência.** Apenas três dependências de runtime, zero Node.js em produção e pré-renderização coberta por testes.

## ADR-005: Identidade independente — Refinamento 01 (2026-12-11)

**Decisão.** O portal não exibe logotipo, marcador de rota ou rodapé do site pessoal.

**Motivo.** Elementos sem função em uma aplicação dedicada exclusivamente a certificações.

**Consequência.** O catálogo mantém paridade com a referência, enquanto uma baseline separada protege o layout completo.

## ADR-006: Nome próprio e remoção de cabeçalho — Refinamento 02 (2026-12-11)

**Decisão.** A aplicação chama-se _Cloud Certifications Portal_, não possui cabeçalho ou links externos e posiciona o seletor de tema ao lado do título.

**Motivo.** Evitar replicação da navegação do site pessoal.

**Consequência.** Testes impedem o retorno de links externos e da marca anterior; a preferência de tema usa chave própria no navegador.

## ADR-007: Conteúdo declarativo em JSON (2026-12-11)

**Decisão.** Toda configuração de instância reside em `portal/` via arquivos JSON e imagens. JSON Schemas descrevem o contrato e o Ajv valida durante o build.

**Alternativas.** Arquivos TypeScript exigiriam edição de código; YAML exigiria parser adicional; Zod exigiria etapa extra para gerar schemas consumíveis por editores.

**Consequência.** Customização sem editar React. Ajv permanece apenas em desenvolvimento. Regras relacionais e inspeção de badges residem em `scripts/portal.ts`.

## ADR-008: Azure Static Web Apps publicado a partir do artefato testado (2026-12-11)

**Decisão.** Azure Static Web Apps é a plataforma de hospedagem documentada para a instância de referência. Um único workflow valida, armazena `dist/` e publica essa mesma cópia, mantendo o deploy desativado por padrão via variável de repositório.

**Alternativas.** O workflow padrão gerado pelo Azure recompilaria a aplicação na etapa de deploy, publicando arquivos diferentes dos testados.

**Consequência.** Sem servidores, containers ou registries em produção; autenticação via deployment token restrito ao environment `production`.

## ADR-009: Repositório único definitivo e infraestrutura de referência (2026-12-18)

**Decisão.** O projeto permanece definitivamente estruturado em **um único repositório público** (`RnN90/cloud-certifications-portal`), mantendo o motor (`src/`), o catálogo demonstrativo (`example/`) e a instância de referência (`portal/`), com exclusão de `portal/`, `tests/original-catalog/` e `docs/parity*` nos arquivos fonte de release via `.gitattributes`.

**Proposta superada (_Superseded_).** A proposta anterior de segregação em dois repositórios (`cloud-certifications-portal` público + `cloud-certifications-portal-content` privado com versionamento independente de engine) foi formalmente classificada como **superseded** por princípios de proporcionalidade (KISS/YAGNI), já que a separação lógica e o catálogo demonstrativo atendem plenamente ao reuso sem complexidade adicional de cutover ou restrições do GitHub Free em repositórios privados.

**Posicionamento da infraestrutura de referência.** Por decisão explícita do proprietário com aceitação registrada do risco contratual (`MSDN_2014-09-01` / `MS-AZR-0063P`), a instância de referência utiliza o Azure Static Web App da instância publicada (SKU `Free`, `East US 2`, previews desativados) no Resource Group compartilhado do proprietário, com domínio personalizado padrão `https://certifications.renanortega.com.br` atrás de DNS/Proxy Cloudflare e pipeline `smoke-test` _redirect-aware_. A aceitação de risco pelo proprietário não altera nem confirma elegibilidade contratual junto à Microsoft; a instância Pay-As-You-Go anterior permanece preservada como contingência temporária até decisão específica de descomissionamento. O script `infra/azure/provision.sh` permanece 100% genérico e seguro por padrão, exigindo flags explícitas de decisão do operador (`--allow-devtest-risk` e `--allow-existing-rg-region`).
