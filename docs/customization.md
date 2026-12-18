# Guia de customização

Toda a configuração de um portal fica em uma única pasta, `portal/`. Não é necessário editar nenhum arquivo em `src/`.

## Primeiro portal, passo a passo

1. Obtenha o código via clone, fork ou arquivo fonte de uma release.
2. Instale as dependências:

   ```bash
   bun install --frozen-lockfile --ignore-scripts
   ```

3. Substitua o conteúdo da instância de referência pelo catálogo demonstrativo:

   ```bash
   rm -rf portal tests/original-catalog
   cp -r example portal
   ```

4. Edite `portal/portal.json`.
5. Liste os provedores em `portal/providers.json` e as certificações em `portal/certifications.json`.
6. Adicione seus badges em `portal/badges/` e remova os arquivos de exemplo.
7. Execute `bun run validate` até zerar erros e visualize com `bun run dev`.
8. Execute `bun run check`.
9. Publique em qualquer servidor estático ou siga o [guia de deployment no Azure](deployment-azure.md).

O ícone do site fica em `public/favicon.svg`. Substitua-o caso queira um ícone próprio.

## Configurações do portal (`portal/portal.json`)

| Campo                   | Obrigatório | Significado                                                                                                                              |
| ----------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `title`                 | Sim         | Título da aba do navegador e metadados sociais                                                                                           |
| `owner`                 | Sim         | Seu nome, publicado nos metadados de autoria                                                                                             |
| `heading`               | Sim         | Título principal da página                                                                                                               |
| `intro`                 | Sim         | Texto abaixo do título; `{count}` é substituído pela quantidade de certificações                                                         |
| `language`              | Sim         | Tag de idioma BCP 47, como `pt-BR` ou `en`                                                                                               |
| `defaultTheme`          | Sim         | `dark` ou `light`, para visitantes sem preferência salva                                                                                 |
| `seo.description`       | Sim         | Descrição para mecanismos de busca                                                                                                       |
| `seo.socialDescription` | Não         | Descrição Open Graph (usa `seo.description` quando ausente)                                                                              |
| `seo.indexable`         | Não         | `true` permite indexação por buscadores; padrão `false` (`noindex, nofollow` e `Disallow: /`)                                            |
| `seo.url`               | Não         | URL HTTPS pública (ex.: `https://certifications.example.com`). Adiciona `canonical` e `og:url` e ativa verificação no `smoke-test` do CI |
| `labels`                | Não         | Sobrescreve todos os textos da interface                                                                                                 |

Os idiomas `en` e `pt-BR` já possuem textos embutidos. Para outros idiomas, preencha `labels` integralmente (`tests/fixtures/edge-cases/portal.json` traz um exemplo completo em francês). `labels.themeToggle` deve conter `themeLight` e `themeDark` para acessibilidade por controle de voz.

## Provedores (`portal/providers.json`)

Lista os provedores na ordem em que as seções serão exibidas:

```json
{ "id": "meu-provedor", "name": "Meu Provedor" }
```

- `id`: apenas letras minúsculas, dígitos e hífens.
- `name`: título exibido na seção. Provedores sem certificações não são renderizados.

## Certificações (`portal/certifications.json`)

Cada entrada possui quatro campos obrigatórios:

| Campo      | Significado                                                         |
| ---------- | ------------------------------------------------------------------- |
| `id`       | Identificador único e estável (letras minúsculas, dígitos e hífens) |
| `name`     | Nome oficial da certificação                                        |
| `provider` | Um `id` existente em `providers.json`                               |
| `badge`    | Caminho relativo dentro de `badges/` (ex.: `meu-provedor/cert.png`) |

Dentro de cada provedor, as certificações são exibidas na ordem do arquivo. Campos extras (como datas ou status) são recusados pela validação. Uma lista vazia é válida e exibe a mensagem correspondente.

## Badges

- **Formatos aceitos:** `.png`, `.webp`, `.jpg` e `.svg`, até `1 MB` por arquivo. Imagens quadradas têm melhor enquadramento (exibição em `72 × 72` pixels).
- **Nomenclatura:** letras minúsculas, dígitos e hífens.
- **Uso exclusivo:** todo arquivo em `badges/` deve estar referenciado por exatamente uma certificação (sem arquivos órfãos).
- **Origem:** nunca há download automático; obtenha cada badge diretamente do emissor e respeite suas regras de uso.
- **Segurança em SVG:** arquivos `.svg` com scripts, event handlers, animações, conteúdo embutido, `DOCTYPE` ou referências externas são recusados pela validação. Se um badge legítimo for recusado, exporte-o como PNG.

## Validação

`bun run validate` valida os três arquivos contra os schemas em `schemas/`, além de IDs, referências e integridade dos badges. `bun run build` e o CI executam a mesma validação e interrompem o processo ao encontrar erros:

```text
2 problem(s) in /caminho/para/portal:
  ✗ certifications.json: "cloud-architect" uses unknown provider "exmaple-cloud"
  ✗ certifications.json: "cloud-architect" needs badges/architect.png, which does not exist
```

Badges com conteúdo idêntico emitem apenas um aviso (_warning_). Mantenha a propriedade `$schema` nos arquivos JSON para suporte a validação em editores como o VS Code.

## Manutenção no dia a dia

| Tarefa                   | Procedimento                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------- |
| Adicionar certificação   | Coloque o badge em `badges/<provedor>/` e adicione a entrada em `certifications.json`        |
| Atualizar certificação   | Edite a entrada mantendo o `id` inalterado                                                   |
| Remover certificação     | Remova a entrada de `certifications.json` e exclua o arquivo de badge correspondente         |
| Substituir badge         | Sobrescreva o arquivo mantendo o nome, ou adicione o novo arquivo e atualize o campo `badge` |
| Adicionar provedor       | Inclua em `providers.json` na posição desejada e crie a pasta correspondente em `badges/`    |
| Alterar textos/metadados | Edite `portal.json`                                                                          |

Após editar, execute `bun run validate`, confira com `bun run dev`, valide com `bun run check` e abra um Pull Request.

## Múltiplos portais no mesmo workspace

As variáveis `PORTAL_DIR` e `DIST_DIR` permitem selecionar pastas alternativas de entrada e saída:

```bash
PORTAL_DIR=example bun run dev
PORTAL_DIR=example DIST_DIR=dist-example bun run build
```
