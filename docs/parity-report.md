# Parity report

> Historical record, kept in its original language (Portuguese). It shows that the first version matched the original site to the pixel, and lists what was changed on purpose afterwards. The test images now live in `tests/original-catalog/`, and `parity.spec.ts` is now `parity.e2e.ts`.

> As seções de "Método" a "Capturas" registram a versão inicial do portal, no commit `5f7859e`. As seções [Refinamento 01](#refinamento-01-identidade-independente) e [Refinamento 02](#refinamento-02-marca-e-layout) descrevem o que mudou depois, na homologação.

Comparação entre o portal e a guia Certificações da referência (ADR-001), feita em 11/12/2026.

## Método

A referência foi compilada a partir do commit aprovado, em uma cópia isolada. Os dois sites foram abertos no mesmo Chromium (Playwright 1.64.1), nas mesmas resoluções, com animações reduzidas e todos os badges carregados.

As imagens em `tests/e2e/reference/` foram gravadas **da referência**, não do portal. O teste `parity.spec.ts` compara o portal com elas usando tolerância zero de pixels e de cor. Para isolar o catálogo, oculta o cabeçalho e o brilho de fundo, que mudam de posição porque o cabeçalho do portal é mais baixo.

Para regravar, com a referência rodando localmente:

```bash
PARITY_BASE_URL=http://127.0.0.1:4173 PARITY_PATH=/certificacoes \
  bun run test:e2e parity --update-snapshots
```

## Resultado

| Resolução   | Tema escuro         | Tema claro          |
| ----------- | ------------------- | ------------------- |
| 1920 × 1080 | 0 pixels diferentes | 0 pixels diferentes |
| 1440 × 900  | 0 pixels diferentes | 0 pixels diferentes |
| 768 × 1024  | 0 pixels diferentes | 0 pixels diferentes |
| 390 × 844   | 0 pixels diferentes | 0 pixels diferentes |

Também foram iguais nos oito cenários:

- texto, ordem e descrições alternativas das 40 certificações;
- posição e tamanho de títulos, cards, badges e itens do rodapé;
- estilos computados de título, textos, cards, cabeçalho, rodapé e botão de tema.

No tema escuro, em 1440 px, os estados normal, hover e foco do botão de tema e do link do GitHub são iguais, assim como a animação do fundo.

Controle: alterar a luminosidade do fundo dos cards de 0,185 para 0,190 faz o teste falhar.

## Diferenças intencionais

| Diferença                                                | Motivo                                            |
| -------------------------------------------------------- | ------------------------------------------------- |
| Sem menu global                                          | O portal tem uma única página                     |
| Sem campo de busca                                       | Pesquisava o blog, não as certificações           |
| Cabeçalho mais baixo (57 px, contra 59 a 87,5 px)        | Consequência dos dois itens acima                 |
| Link "Blog" do rodapé virou "Site"                       | Aponta para o site pessoal                        |
| Título da página "Cloud Certifications Portal — RNNCORP" | Identidade própria                                |
| Ícone do site próprio                                    | O da referência era a marca da plataforma Lovable |
| Página 404 gerada como arquivo estático                  | Não há servidor                                   |
| Sem tela de erro de runtime                              | Não há carregamento de dados que possa falhar     |
| Badges e fontes locais                                   | Independência de serviços externos                |
| Tema funciona com armazenamento bloqueado                | Evita que a página quebre nesse caso              |

Regressões conhecidas: nenhuma.

## Capturas

Referência à esquerda, portal à direita.

### 1920 × 1080

![Escuro](parity/desktop-1920-dark.png)
![Claro](parity/desktop-1920-light.png)

### 1440 × 900

![Escuro](parity/desktop-1440-dark.png)
![Claro](parity/desktop-1440-light.png)

### 768 × 1024

![Escuro](parity/tablet-768-dark.png)
![Claro](parity/tablet-768-light.png)

### 390 × 844

![Escuro](parity/mobile-390-dark.png)
![Claro](parity/mobile-390-light.png)

## Refinamento 01: identidade independente

Mudanças pedidas pelo proprietário na homologação, em 11/12/2026. São desvios intencionais da referência.

| Removido                                                | Consequência no layout                                        |
| ------------------------------------------------------- | ------------------------------------------------------------- |
| Logotipo RNNCORP do cabeçalho                           | Links e botão de tema alinhados à direita; mesma altura       |
| Identificador `/certificacoes`                          | O título sobe 28 px e ocupa o lugar do identificador          |
| Rodapé inteiro (assinatura, GitHub, LinkedIn, Site e ©) | A página termina após o catálogo, com a margem já existente   |
| –                                                       | A página 404 cabe na tela, sem rolagem causada pelo cabeçalho |

O restante do catálogo não mudou:

- **Contra a referência original:** as imagens em `tests/e2e/reference/` não foram alteradas. O teste recoloca o identificador só durante a comparação e exige igualdade total. Resultado: 0 pixels diferentes nos oito cenários.
- **Baseline revisada:** `tests/e2e/baseline/` guarda a página inteira do portal, com cabeçalho e fundo, nos mesmos oito cenários e com tolerância zero.

## Refinamento 02: marca e layout

Segunda rodada pedida pelo proprietário, em 11/12/2026. Também são desvios intencionais.

| Mudança                                      | Resultado                                                             |
| -------------------------------------------- | --------------------------------------------------------------------- |
| Marca RNNCORP removida de textos e metadados | O nome é "Cloud Certifications Portal"                                |
| Novo ícone                                   | Selo de certificação genérico                                         |
| GitHub e LinkedIn removidos                  | A página inicial não tem links externos                               |
| Cabeçalho removido                           | O seletor de tema fica na linha do título, à direita                  |
| Página 404 revisada                          | Texto próprio do portal, seletor de tema e link para as certificações |

O catálogo continua com 0 pixels diferentes da referência original nos oito cenários. Além do identificador do Refinamento 01, a comparação oculta o seletor de tema, que antes ficava fora dessa área. A baseline do portal foi regravada com o novo layout, ainda com tolerância zero.
