# Publicação no Azure Static Web Apps

Este guia leva um portal já validado para um endereço público no Azure Static Web Apps. Nada descrito aqui é necessário para executar, testar ou gerar o build localmente, nem para hospedar o `dist/` em outro provedor estático.

## Como funciona o fluxo CI/CD

```text
branch → pull request → CI (quality) → preview (opcional) → revisão e merge → main → CI (quality) → production → smoke-test
```

O job `quality` em `.github/workflows/ci.yml` executa todos os quality gates e armazena `dist/` como artefato da execução. Os jobs de deploy publicam exatamente essa cópia validada (sem recompilar) e permanecem desativados até que a variável `AZURE_DEPLOY_ENABLED` seja definida como `true`.

## Pré-requisitos

- Uma assinatura Azure elegível para produção (ex.: Pay-As-You-Go) onde você tenha permissão para criar ou gerenciar Resource Groups e Static Web Apps. Por padrão, `infra/azure/provision.sh` recusa ofertas dev/test (`MSDN*`, `*DevTest*`), pois os termos dessas ofertas destinam-se apenas a desenvolvimento e testes.
- [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli) autenticado (`az login`).
- [GitHub CLI](https://cli.github.com/) autenticado (`gh auth login`) com permissão administrativa no repositório.

Os nomes abaixo são exemplos genéricos. Utilize os identificadores do seu próprio ambiente.

## 1. Provisionar os recursos no Azure

```bash
infra/azure/provision.sh \
  --subscription <subscription-id> \
  --location eastus2 \
  --resource-group rg-my-portal-prd \
  --name swa-my-portal-prd \
  --tag project=my-portal --tag environment=production \
  --budget-usd 1
```

O script é idempotente e:

- recusa assinaturas dev/test e Resource Groups em região divergente por padrão (exigindo flags explícitas `--allow-devtest-risk` ou `--allow-existing-rg-region` caso o operador decida assumir o risco, o que não altera os termos da Microsoft) e apps existentes em outro plano, outra região ou já vinculados diretamente a um repositório;
- cria apenas o que estiver ausente, sem excluir recursos nem alterar tags de Resource Groups existentes;
- cria o Static Web App sem vínculo direto ao GitHub (evitando workflows paralelos gerados pelo Azure);
- desativa ambientes de preview (`stagingEnvironmentPolicy: Disabled`);
- quando `--budget-usd` é informado, cria um alerta mensal de custo para os proprietários do Resource Group (trata-se de alerta, não de limite de bloqueio).

Ao final, o script exibe a URL padrão gerada pelo Azure (`https://<hostname>.azurestaticapps.net`).

## 2. Configurar o GitHub Environment e o deployment token

```bash
infra/azure/connect-github.sh \
  --subscription <subscription-id> \
  --resource-group rg-my-portal-prd \
  --name swa-my-portal-prd \
  --repo <owner>/<repository>
```

O script cria/atualiza o environment `production` restrito à branch `main`, desativa bypass administrativo (`can_admins_bypass: false`) e grava o deployment token no secret `AZURE_STATIC_WEB_APPS_API_TOKEN` diretamente em memória (sem exibir nem gravar em disco).

Recomenda-se também proteger a branch `main` via Ruleset exigindo Pull Request, o status check `quality`, resolução de conversas e bloqueio de force push/deleção.

## 3. Habilitar o deployment

```bash
gh variable set AZURE_DEPLOY_ENABLED --body true --repo <owner>/<repository>
```

A partir desse ponto, todo merge na `main` publica o artefato aprovado pelo job `quality`. Para interromper novas publicações sem tirar o site do ar, remova a variável (`gh variable delete AZURE_DEPLOY_ENABLED --repo <owner>/<repository>`).

## 4. Verificar a publicação (`smoke-test`)

O job `smoke-test` valida o site publicado contra o `dist/` aprovado pela CI:

- **Hostname nativo Azure:** quando `seo.url` está ausente, exige HTTP `200`, `index.html`, headers de segurança, `404.html` e todos os assets. Quando `seo.url` está configurado e o domínio personalizado está definido como **Default** no Azure SWA, valida o redirecionamento `HTTP 301` para `https://<domínio>/`, preservação de path/query string, ausência de loops e resposta `200` no destino.
- **Origin Azure direto (`--connect-to`):** quando `seo.url` difere do hostname Azure, testa o origin Azure diretamente usando o domínio personalizado como `Host` e SNI TLS, validando certificado, HTTP `200`, headers, `404` e integridade de 100% dos arquivos mesmo quando há um proxy CDN à frente.
- **Domínio público (`seo.url`):** valida DNS, HTTPS, redirecionamento HTTP → HTTPS, headers de segurança, `404.html` e todos os arquivos do build.

Execução manual após `bun run build`:

```bash
scripts/smoke-test.sh https://seu-portal.azurestaticapps.net dist
```

## Previews (opcional)

Por padrão, ambientes de preview ficam desativados. Para ativá-los em Pull Requests do próprio repositório (nunca para forks ou Dependabot), habilite staging environments no Azure, execute `connect-github.sh` para `--environment preview` e defina a variável `AZURE_PREVIEW_ENABLED=true`. Lembre-se de que o plano Free permite até 3 previews simultâneos e que previews são publicamente acessíveis por URL.

## Proteção do token de deployment

- Armazenado apenas no GitHub Environment `production` (nunca em nível de repositório).
- Os jobs de deploy não executam `actions/checkout` nem código arbitrário do repositório.
- O workflow não utiliza `pull_request_target` nem `workflow_run`.
- Todas as GitHub Actions são fixadas por SHA de commit.
- Para rotacionar o token:

```bash
az staticwebapp secrets reset-api-key --name swa-my-portal-prd --resource-group rg-my-portal-prd --subscription <subscription-id>
infra/azure/connect-github.sh --subscription <subscription-id> --resource-group rg-my-portal-prd --name swa-my-portal-prd --repo <owner>/<repository>
```

## Domínio personalizado, TLS e Cloudflare

O plano Free permite até 2 domínios personalizados com certificado TLS gerenciado e renovado gratuitamente pelo Azure.

1. No provedor DNS, crie um registro `CNAME` do subdomínio desejado (ex.: `certifications`) apontando para `<hostname>.azurestaticapps.net`. No Cloudflare, inicie com proxy em **DNS only** (nuvem cinza) para que o Azure valide o domínio e emita o certificado.
2. Confirme a propagação: `dig +short CNAME certifications.example.com`.
3. Vincule o domínio no Azure:

   ```bash
   az staticwebapp hostname set --name swa-my-portal-prd --resource-group rg-my-portal-prd \
     --subscription <subscription-id> --hostname certifications.example.com
   ```

4. Aguarde até que `az staticwebapp hostname list` exiba o status `Ready`.
5. Defina `seo.url` em `portal/portal.json` com o endereço HTTPS oficial e integre via Pull Request.
6. Caso ative o **Cloudflare Proxy** (nuvem laranja) após a validação inicial:
   - Configure o modo SSL/TLS do Cloudflare como **Full (strict)** para validar o certificado gerenciado pelo Azure no origin.
   - Defina `CLOUDFLARE_PROXY_ENABLED=true` nas variáveis do repositório caso deseje que o `smoke-test` exija os headers de proxy (`server: cloudflare`, `cf-ray`). Essa variável é totalmente opcional e o portal funciona sem Cloudflare.
   - **Renovação do certificado:** O Azure renova o certificado automaticamente via desafio HTTP-01 (`/.well-known/acme-challenge/`). Mantenha esse caminho acessível sem bloqueio ou redirecionamento indevido no Cloudflare (ou alterne brevemente para _DNS only_ se uma renovação exigir acesso direto).
   - **Observação sobre `robots.txt`:** Quando o Cloudflare Managed `robots.txt` (_Content Signals_) está ativo, o edge insere seu cabeçalho gerenciado antes das regras do portal; o `smoke-test` valida que as regras de `dist/robots.txt` permanecem íntegras ao final do arquivo e verifica a igualdade byte a byte diretamente no origin Azure via `--connect-to`.

Quando o domínio final estiver validado e caso deseje indexação por buscadores, altere `seo.indexable` para `true` em `portal/portal.json`.

## Manutenção e rollback

| Tarefa                  | Como executar                                                                                                    |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Publicar alteração      | Mesclar Pull Request na `main`; o CI valida, publica e executa o `smoke-test`                                    |
| Pausar novos deploys    | `gh variable delete AZURE_DEPLOY_ENABLED --repo <owner>/<repository>` (o site publicado permanece no ar)         |
| Rollback                | `git revert -m 1 <merge-commit>` via Pull Request (reexecutar workflow antigo falha na proteção de commit atual) |
| Desprovisionar recursos | Excluir o Static Web App (`az staticwebapp delete`) e, se dedicado, o Resource Group (`az group delete`)         |

## Planos e custos

No plano **Free** do Azure Static Web Apps (100 GB/mês de banda, 250 MB de tamanho de site, 2 domínios personalizados, sem SLA financeiro), o custo esperado é **zero**: ao atingir a cota de banda, o serviço interrompe a entrega em vez de gerar cobrança automática. Consulte a [página de preços do Azure Static Web Apps](https://azure.microsoft.com/pricing/details/app-service/static/).

## Solução de problemas

| Sintoma                                          | Causa provável                                                                            |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `provision.sh` recusa recurso ou assinatura      | Assinatura dev/test, região divergente ou app já vinculado diretamente a repositório      |
| Jobs de deploy ignorados                         | `AZURE_DEPLOY_ENABLED` diferente de `true` ou execução fora da `main`                     |
| Erro `HTTP 301` inesperado no `smoke-test`       | Domínio personalizado definido como Default no Azure sem `--expected-url` / `seo.url`     |
| Falha no desafio TLS ou renovação de certificado | Proxy ativo impedindo validação direta ou regra bloqueando `/.well-known/acme-challenge/` |
