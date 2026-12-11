# Cloud Certifications Portal

Site estático com as certificações profissionais de Renan Ortega: 40 credenciais em Microsoft, AWS, Oracle Cloud e Google Cloud.

A página inicial mostra o catálogo completo, agrupado por fabricante, com tema claro e escuro.

## Stack

React 19, TypeScript, Vite e Tailwind CSS 4. O HTML é gerado durante o build e o resultado em `dist/` funciona em qualquer hospedagem estática, sem servidor de aplicação, backend ou banco de dados.

As versões exatas estão em `package.json` e `bun.lock`.

## Como rodar

Requisitos: [Bun](https://bun.sh) 1.4.4 e Node.js 22.22.1 ou mais recente. Docker é usado apenas nos testes de navegador e na busca por segredos.

```bash
bun install --frozen-lockfile
bun run dev       # desenvolvimento
bun run build     # gera dist/
bun run preview   # serve dist/ localmente
```

## Como o build funciona

1. `vite build` gera CSS, JavaScript e o modelo de HTML.
2. `vite build --ssr` compila a versão usada para renderizar as páginas.
3. `scripts/prerender.mjs` grava `index.html` e `404.html` já com todo o conteúdo e descarta a compilação do passo 2.

No navegador, o React assume o HTML existente. O JavaScript é necessário só para trocar o tema.

## Estrutura

```text
public/            badges, fontes, ícone e licenças de terceiros
scripts/           pré-renderização e testes em contêiner
src/components/    cabeçalho, estrutura da página e seção por fabricante
src/data/          catálogo, manifesto dos badges e links
src/hooks/         tema
src/pages/         certificações e página 404
tests/             verificação do build e testes de navegador
docs/              decisões, assets e relatório de paridade
```

## Atualizar o catálogo

1. Salve o badge oficial em `public/badges/`, com nome em minúsculas e hífens.
2. Adicione a certificação em `src/data/catalog.ts`, na posição em que deve aparecer.
3. Registre o arquivo em `src/data/badges.manifest.json`. `sha256sum` e `wc -c` fornecem o hash e o tamanho.
4. Ajuste as quantidades esperadas em `src/data/catalog.test.ts`.
5. Rode `bun run check`.

Dois testes comparam imagens, ambos com tolerância zero:

- `baseline.spec.ts` protege o visual aprovado do portal. Depois de uma mudança aprovada, atualize com `bun run test:e2e baseline --update-snapshots` e revise as imagens.
- `parity.spec.ts` compara o catálogo com a referência original, cujas imagens não devem ser regravadas. Quando o catálogo mudar de propósito, essa comparação deixa de valer e deve ser retirada no mesmo Pull Request.

Cadastre apenas certificações reais, com o badge fornecido pelo emissor.

## Qualidade

| Comando                | Verifica                                                                     |
| ---------------------- | ---------------------------------------------------------------------------- |
| `bun run check`        | Lint, formatação, tipos, catálogo, badges, build e HTML gerado               |
| `bun run test:e2e`     | Navegação, tema, rede, acessibilidade e paridade visual em quatro resoluções |
| `bun audit`            | Vulnerabilidades conhecidas nas dependências                                 |
| `bun run scan:secrets` | Segredos nos commits novos e nos arquivos                                    |

O CI executa os quatro em cada Pull Request e não faz deploy.

## Limitações

- O HTML é gerado no tema escuro. Quem escolheu o tema claro pode ver o escuro por um instante ao carregar.
- A indexação por buscadores está desativada até a definição do domínio.
- A exibição de `404.html` em endereços inexistentes depende da configuração da hospedagem.
- Os cabeçalhos de segurança HTTP também dependem da hospedagem.

## Manutenção

- Atualize dependências em Pull Requests próprios, com o lockfile e os testes completos.
- A versão do Playwright deve ser a mesma em `package.json` e `scripts/e2e.sh`.
- O catálogo não é sincronizado com outros sites; mudanças são manuais.

## Documentação

- [Decisões de arquitetura](docs/adr/README.md)
- [Origem e licença dos assets](docs/assets.md)
- [Relatório de paridade](docs/parity-report.md)

A implementação anterior está preservada no histórico, no commit `1c0aa5a`.
