# Contribuindo

Issues e Pull Requests são bem-vindos. As contribuições são aceitas sob a [Licença MIT](LICENSE). Para alterações estruturais ou de maior porte, abra uma issue antes para alinhar a abordagem.

## Fluxo de alteração

1. Crie uma branch a partir da `main`.
2. Instale as dependências com `bun install --frozen-lockfile --ignore-scripts`.
3. Execute `bun run check` e, em seguida, `bun run test:e2e`.
4. Abra um Pull Request descrevendo o que muda para quem visita, customiza ou publica o portal.

## Diretrizes

- O motor (`src/`) deve permanecer livre de conteúdo pessoal. Tudo o que pertence a uma instância específica fica em `portal/`.
- Novas configurações exigem atualização em `schemas/`, teste de validação correspondente e documentação no [guia de customização](docs/customization.md).
- Não envie badges oficiais de fabricantes para `example/`. A pasta `example/` aceita apenas imagens próprias criadas para o projeto.
- Discuta novas dependências previamente. Mantenha versões exatas no `package.json` e atualize `bun.lock`.
- A versão do Playwright deve permanecer sincronizada entre `package.json` e `scripts/e2e.sh`.
- Mantenha documentação, mensagens de commit e Pull Requests em português brasileiro (preservando identificadores técnicos, comandos e contratos JSON em inglês).

## Testes visuais

`tests/original-catalog/` protege a instância de referência publicada por este repositório com tolerância zero de pixels. Após uma alteração visual aprovada:

```bash
bun run build
bun run test:e2e baseline --update-snapshots
```

Revise as imagens antes do commit. Nunca regrave `tests/original-catalog/reference/`: trata-se de evidência histórica documentada no [relatório de paridade](docs/parity-report.md).
