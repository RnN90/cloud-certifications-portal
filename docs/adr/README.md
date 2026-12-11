# Decisões de arquitetura

Aprovadas em 11/12/2026.

## ADR-001: baseline de referência

**Decisão.** A referência visual, funcional e de conteúdo é a guia Certificações do site pessoal, no commit `b664d048a0d6b5b6a4a43486e4fad92bb23d9df3` do repositório `renanortega-tech-hub`.

**Motivo.** Uma referência fixa permite medir a paridade. A versão publicada do site pode diferir desse commit e não prevalece sobre ele.

**Consequência.** Mudanças posteriores no site pessoal não chegam aqui automaticamente.

## ADR-002: escopo dos dados

**Decisão.** O portal exibe nome, fabricante e badge. Não exibe datas, status, níveis, códigos nem links de verificação.

**Motivo.** A guia de referência não mostra esses dados. Eles existiam só no catálogo antigo.

**Consequência.** O catálogo é um arquivo TypeScript, com nome e badge juntos. Testes garantem quantidades, nomes únicos e integridade de cada imagem. O catálogo antigo continua no histórico Git.

## ADR-003: fronteira entre repositório privado e público

**Decisão.** Só entram neste repositório os componentes, estilos, dados e assets necessários à guia Certificações.

**Motivo.** O repositório de referência é privado e este é público.

**Consequência.** Os arquivos foram selecionados um a um e o histórico privado não foi importado. Commits e arquivos passam por busca de segredos.

## ADR-004: stack e geração estática

**Decisão.** React, TypeScript, Vite e Tailwind CSS, com HTML pré-renderizado no build por `react-dom/server`.

**Alternativas descartadas.**

- TanStack Start: traz servidor, roteador e adaptadores que uma página estática não usa.
- Aplicação só no navegador: entregaria um HTML vazio a quem não executa JavaScript.
- Astro: impediria reaproveitar diretamente os componentes React da referência.

**Consequência.** Três dependências de runtime, nenhum Node.js em produção e um script próprio de cerca de 25 linhas, coberto por testes sobre o HTML gerado.

O TypeScript permanece na versão 5.9 porque o `typescript-eslint` usado aqui aceita apenas versões anteriores à 6.1. O `lucide-react` fica na mesma versão da referência para manter os ícones idênticos.

## ADR-005: identidade independente

**Decisão.** O portal não exibe o logotipo RNNCORP, o identificador `/certificacoes` nem rodapé.

**Motivo.** Eram elementos do site pessoal, sem função em uma aplicação dedicada às certificações. Pedido do proprietário na homologação.

**Consequência.** O visual deixa de ser idêntico à referência nesses três pontos. O catálogo continua comparado com ela, e uma baseline própria protege a página inteira.

## ADR-006: marca própria e página sem cabeçalho

**Decisão.** O nome da aplicação é Cloud Certifications Portal. Não há marca RNNCORP, links para GitHub e LinkedIn nem cabeçalho; o seletor de tema fica ao lado do título.

**Motivo.** O portal é dedicado às certificações e não replica a navegação do site pessoal. Pedido do proprietário na homologação.

**Consequência.** Um teste impede que a marca anterior volte ao build e outro impede links externos. A preferência de tema usa uma chave própria no navegador.
