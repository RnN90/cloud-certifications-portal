# Assets e licenciamento

Todos os arquivos são servidos localmente pelo próprio portal. O arquivo [NOTICE.md](../NOTICE.md) define o escopo da Licença MIT.

| Material                                                        | Titular                         | Termos                                                                                   |
| --------------------------------------------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------- |
| Código-fonte e documentação                                     | Autor do projeto                | Licença MIT (`LICENSE`), com escopo delimitado em `NOTICE.md`                            |
| Imagens em `example/`, `tests/fixtures/` e `public/favicon.svg` | Autor do projeto                | Licença MIT. Desenhadas para este projeto, sem marcas de terceiros                       |
| Fontes em `public/fonts/`                                       | Respectivos autores             | SIL Open Font License 1.1, incluída ao lado dos arquivos                                 |
| React, Lucide e Tailwind CSS nos arquivos do site               | Respectivos autores             | MIT e ISC/MIT, listadas em `public/third-party-licenses.txt`                             |
| Badges em `portal/badges/`                                      | Microsoft, AWS, Oracle e Google | Marcas registradas de seus emissores. **Não cobertos por nenhuma licença deste projeto** |
| Nomes de provedores e certificações                             | Respectivos emissores           | Marcas registradas usadas apenas para identificar as credenciais                         |
| Dados em `portal/`                                              | Autor do projeto                | Informações pessoais das credenciais do autor. Substitua na sua cópia                    |

Este projeto não possui afiliação, patrocínio nem endosso de nenhum provedor de certificações.

## Uso de badges de certificação

Três usos distintos exigem permissões diferentes:

1. **Exibição pública da própria credencial** no portfólio pessoal do titular (finalidade prevista pelos programas de badges, sujeita às regras de cada emissor).
2. **Manutenção dos arquivos no repositório público**, onde qualquer terceiro pode clonar o histórico Git.
3. **Redistribuição em template ou pacote reutilizável** para terceiros que não conquistaram a credencial.

Resumo das políticas públicas dos emissores consultadas em 2026-12-11 (não constitui parecer jurídico):

| Emissor                                                                                   | Exibição da própria credencial                                                               | Modificação / Redistribuição a terceiros                                                                                        |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| [AWS](https://aws.amazon.com/certification/certification-agreement/)                      | Permitida para indicar status válido, sem alterar a imagem                                   | **Não permitida:** licença intransferível e não sublicenciável                                                                  |
| [Microsoft](https://learn.microsoft.com/credentials/support/credential-program-agreement) | Permite divulgar credenciais obtidas; sem regra explícita localizada para arquivos de imagem | **Não concedida:** [ativos de marca](https://www.microsoft.com/legal/intellectualproperty/trademarks) exigem licença específica |
| [Google Cloud](https://cloud.google.com/certification/terms)                              | Permitida para representar sua própria certificação seguindo as diretrizes de marca          | Não endereçada nos termos consultados                                                                                           |
| Oracle                                                                                    | **Não confirmada:** páginas oficiais não puderam ser lidas                                   | **Não confirmada**                                                                                                              |

Portanto, a Licença MIT deste projeto **não autoriza** copiar, modificar ou redistribuir imagens de terceiros. Terceiros que clonarem o repositório devem remover `portal/` e utilizar exclusivamente badges obtidos diretamente dos emissores para as próprias credenciais (veja [docs/customization.md](customization.md)).

## Limites da exclusão de distribuição (`.gitattributes`)

O arquivo fonte de release (`git archive` / downloads automáticos de release do GitHub) exclui `/portal`, `/tests/original-catalog`, `/docs/parity` e `/docs/parity-report.md`, conforme definido em [.gitattributes](../.gitattributes).

Entretanto, `export-ignore` **não remove** esses arquivos do repositório público nem do histórico Git. Enquanto `portal/badges/` permanecer no repositório público, os arquivos continuam acessíveis via `git clone`.

## Governança dos badges da instância de referência (Phase 13)

Os 40 badges atuais correspondem byte a byte aos do site de referência original (`ADR-001`), registrados com tamanho e SHA-256 em `tests/original-catalog/badges.manifest.json`:

| `source` no manifesto   | Quantidade | Origem                                                                                            |
| ----------------------- | ---------- | ------------------------------------------------------------------------------------------------- |
| `target-repository`     | 30         | Já presentes no repositório original com o mesmo hash                                             |
| `reference-asset-store` | 10         | Baixados em 2026-12-11 da loja de imagens da referência; tamanho idêntico ao registrado no código |

Pendências abertas e opções proporcionais de remediação (aguardando decisão do proprietário antes de alteração):

- **Oracle (4 badges — pendência material):** Os arquivos `portal/badges/oracle/*.png` possuem metadados indicando edição por IA (fundo transparente e resolução superior às imagens originais Oracle), além de ausência de confirmação dos termos oficiais da Oracle. _Alternativas de remediação:_ (a) substituir pelos arquivos oficiais originais obtidos diretamente do portal Oracle após confirmar os termos de uso, ou (b) substituir na instância pública por referências textuais/ícones genéricos sob MIT caso o direito de exibição/modificação não seja confirmado.
- **Redistribuição em repositório público:** Caso deseje eliminar totalmente a exposição de badges de terceiros no repositório público no futuro, será necessário separar/remover `portal/badges/` do repositório público ou utilizar badges próprios genéricos, observando o impacto no histórico Git.
- **Microsoft Certified Trainer:** O arquivo original era WebP com extensão `.png`; apenas a extensão foi corrigida para `.webp`.
- **Information Security Administrator:** A imagem possui `585 × 600` pixels, preservando a proporção original do site de referência.
