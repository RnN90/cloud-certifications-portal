# Origem e licença dos assets

Todos os arquivos são servidos pelo próprio site.

## Badges

Os 40 badges são, byte a byte, os usados pela referência (ADR-001). Nome original, tamanho e SHA-256 de cada um estão em [`badges.manifest.json`](../src/data/badges.manifest.json) e são verificados por teste.

| `source` no manifesto   | Quantidade | Origem                                                                                                                                |
| ----------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `target-repository`     | 30         | Já existiam neste repositório; hash igual ao da referência                                                                            |
| `reference-asset-store` | 10         | Baixados em 11/12/2026 do armazenamento de imagens usado pelo site de referência; tamanho igual ao registrado no código da referência |

Observações:

- **MCT:** a versão anterior deste repositório era um PNG de outra codificação da mesma arte. Vale o arquivo da referência, que é WebP, embora se chamasse `.png`. Aqui a extensão foi corrigida e o conteúdo não mudou.
- **Oracle:** os quatro badges trazem metadados IPTC que indicam edição com IA. Comparados com os JPEGs originais da Oracle, têm o mesmo nome, nível e ano; as diferenças visíveis são o fundo transparente e a resolução maior. Foram mantidos por serem os da referência.
- **Information Security Administrator:** a imagem tem 585×600 px e aparece levemente esticada, como na referência.

Os badges são marcas dos respectivos emissores (Microsoft, AWS, Oracle e Google), exibidos para identificar credenciais obtidas. Não são cobertos por licença deste repositório.

## Fontes

Inter, JetBrains Mono e Space Grotesk, em subconjunto latino, sob a SIL Open Font License 1.1. As licenças acompanham os arquivos em `public/fonts/`.

## Ícones e bibliotecas

- O ícone do site (`favicon.svg`) é um selo de certificação genérico, desenhado para este projeto nas cores do tema. Não usa marcas de terceiros.
- React (MIT) e Lucide (ISC/MIT) são distribuídos no JavaScript do site. Os avisos estão em `public/third-party-licenses.txt`.
