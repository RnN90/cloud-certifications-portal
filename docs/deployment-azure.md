# Publishing on Azure Static Web Apps

This guide takes a working portal to a public address. Nothing here is required to run or build the portal locally.

> This procedure published the project's own portal in December 2026, on the Free plan. Azure and GitHub change over time: if a step fails, compare it with the linked Microsoft documentation.

## How it works

```text
branch → pull request → CI → preview (optional) → review and merge → main → CI → production → smoke test
```

The `quality` job in `.github/workflows/ci.yml` runs every check and stores `dist/`. The deploy jobs publish that stored copy, identified by its id in the same run and checked by its digest, without building again. They are skipped until you set the variables in [step 3](#3-enable-the-deployment).

## Prerequisites

- An Azure subscription that allows production use, where you can create resources. Dev/test offers, such as Visual Studio subscription credits, are for development and testing only, and the script refuses them.
- [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli), signed in with `az login`.
- [GitHub CLI](https://cli.github.com/), signed in with `gh auth login`, with administrator access to your repository.

Names below are examples. Use your own.

## 1. Create the resources

```bash
infra/azure/provision.sh \
  --subscription <subscription-id> \
  --location eastus2 \
  --resource-group rg-my-portal-prd \
  --name swa-my-portal-prd \
  --tag project=my-portal --tag environment=production \
  --budget-usd 1
```

The script:

- refuses dev/test subscriptions, regions without Static Web Apps, and existing apps that are not Free, are in another region or are linked to a repository;
- creates only what is missing, and never deletes anything;
- creates the app without a repository link, so Azure adds no workflow of its own;
- turns off preview environments in Azure;
- with `--budget-usd`, creates a monthly cost alert for the resource group, sent to its owners. It is an alert, not a spending limit. On the Free plan the expected cost is zero.

Running it again only checks that everything is still in place. It prints the address of the app, ending in `azurestaticapps.net`.

## 2. Configure GitHub

```bash
infra/azure/connect-github.sh \
  --subscription <subscription-id> \
  --resource-group rg-my-portal-prd \
  --name swa-my-portal-prd \
  --repo <owner>/<repository>
```

The script creates the `production` environment, allows deployments only from `main` without an administrator bypass, and stores the deployment token as the environment secret `AZURE_STATIC_WEB_APPS_API_TOKEN`. The token goes from Azure to GitHub in memory: it is not printed or saved to a file.

The environment has no required reviewers. Approving and merging the pull request is the human approval, and the deployment then runs on its own. If you want to approve each deployment too, add yourself as a reviewer in **Settings → Environments → production**, and leave **Prevent self-review** off so that you can approve your own deployments.

Protecting `main` is also recommended: require a pull request, the `quality` check and resolved conversations, and block force pushes and deletion. If you work alone, do not require approvals: GitHub does not let you approve your own pull request.

## 3. Enable the deployment

```bash
gh variable set AZURE_DEPLOY_ENABLED --body true --repo <owner>/<repository>
```

The next merge into `main` publishes the portal: CI runs every check, and the `production` job publishes the files those checks approved. To stop deploying, delete the variable.

## 4. Check the result

The `smoke-test` job compares the published site with the build: the home page, every badge, font and script, the security headers and the 404 page. You can repeat it:

```bash
bun run build
scripts/smoke-test.sh https://your-address.azurestaticapps.net
```

## Previews

Previews are optional, and the recommendation is to start without them. With a preview, each pull request gets its own temporary address. To turn them on, enable preview environments on the app in the Azure portal, run `connect-github.sh` again with `--environment preview` and `--branch` set to the branches allowed to preview, and create the variable `AZURE_PREVIEW_ENABLED` with the value `true`. The preview is updated on each commit, after CI passes, and removed when the pull request closes.

Before enabling it, consider:

- **Previews are public.** Anyone with the address can open them.
- **The token is shared.** Azure has one token per resource, and it can publish both previews and production. Anyone who can push a branch to your repository could change the workflow and use it. If you do not fully trust everyone with write access, add required reviewers to `preview` or keep previews off.
- **Forks and Dependabot get no preview.** GitHub does not give them secrets, and the workflow does not work around that. To see such a change, run the branch locally after reading it.
- **The Free plan allows three previews at a time.**

## How the token is protected

Microsoft offers two ways to authenticate: a deployment token, which its documentation recommends, and a GitHub identity token. The [documented identity workflow](https://learn.microsoft.com/azure/static-web-apps/build-configuration) still passes the deployment token as well, so this project uses only the token and limits it as follows:

- It is stored in GitHub environments, not as a repository-wide secret.
- Only the deploy jobs receive it, and those jobs do not check out or run repository code.
- The workflows never use `pull_request_target`.
- Actions are pinned to exact commits. Microsoft's deploy action is an exception in part: it runs a Microsoft container image that can change without notice.

The token only gives access to this one Static Web App. Replace it if it may have leaked, and periodically:

```bash
az staticwebapp secrets reset-api-key --name swa-my-portal-prd --resource-group rg-my-portal-prd
```

Then run `connect-github.sh` again for each environment.

## Custom domain and HTTPS

The Free plan allows two custom domains per app, with certificates that Azure issues and renews at no cost.

1. At your DNS provider, create a `CNAME` record from the subdomain, such as `certifications`, to the app's address, ending in `azurestaticapps.net`. With Cloudflare, set the proxy status to **DNS only**: Azure must answer directly to validate the domain and issue the certificate.
2. Check that the name resolves: `dig +short CNAME certifications.example.com`.
3. Add the domain to the app:

   ```bash
   az staticwebapp hostname set --name swa-my-portal-prd --resource-group rg-my-portal-prd \
     --subscription <subscription-id> --hostname certifications.example.com
   ```

4. Wait until `az staticwebapp hostname list` shows the domain as `Ready`. Issuing the certificate can take several minutes.
5. Set `seo.url` in `portal.json` to the new address and merge it. The canonical link then points to it, and the smoke test also checks it after every deployment, including its certificate, the redirect from HTTP, the Azure origin directly (`--connect-to`), and—when the custom domain is set as Default—the HTTP 301 redirect from the native `azurestaticapps.net` hostname.

If you enable Cloudflare Proxy (orange cloud) after domain validation:

- Use Cloudflare SSL/TLS mode **Full (strict)** so Cloudflare validates the Azure-managed origin certificate.
- Set the repository variable `CLOUDFLARE_PROXY_ENABLED` to `true` only if you want `smoke-test` to assert Cloudflare proxy headers (`server: cloudflare`, `cf-ray`).
- **Certificate renewal:** Azure renews managed certificates automatically via HTTP-01 (`/.well-known/acme-challenge/`). Keep Cloudflare rules from blocking or rewriting `/.well-known/acme-challenge/*` (or switch briefly to **DNS only** if renewal validation requires direct access).

A root domain, such as `example.com`, needs an `ALIAS`, `ANAME` or flattened `CNAME` record instead; see [Microsoft's guide](https://learn.microsoft.com/azure/static-web-apps/custom-domain). The default `azurestaticapps.net` address keeps working.

When the final address works, set `seo.indexable` to `true` if search engines should find the portal. `robots.txt` and the page metadata change together.

## Hosting settings

`public/staticwebapp.config.json` is published with the site:

- Unknown addresses show `404.html` with status 404. There is deliberately no `navigationFallback`, which would answer 200 for pages that do not exist.
- A Content Security Policy allows only the portal's own files. Adding analytics or external images requires changing it.
- Files in `assets/` have unique names and are cached for a year. Fonts are cached for a week and badges for a day.

`bun run preview` sends the same security headers, so the browser tests cover them.

## Maintenance

| Task                             | How                                                                                                                     |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Publish a change                 | Merge a pull request into `main`; CI tests it, deploys it and runs the smoke test                                       |
| Check a deployment               | The `production` and `smoke-test` jobs of the run on `main`, or `scripts/smoke-test.sh <address>` after `bun run build` |
| Roll back                        | See [Rollback](#rollback)                                                                                               |
| Stop new deployments             | `gh variable delete AZURE_DEPLOY_ENABLED`. The site stays online as it is                                               |
| Rotate the token                 | `az staticwebapp secrets reset-api-key`, then run `connect-github.sh` again                                             |
| Re-create or check the resources | Run `provision.sh` again with the same options. It only creates what is missing                                         |
| Check costs                      | Azure portal → **Cost Management** for the resource group. The budget alert warns the owners                            |

## Rollback

Revert the change with a pull request:

```bash
git revert -m 1 <merge-commit>
```

It goes through the same checks and deploys when merged. Re-running an old workflow does not work as a rollback: the production job only accepts the latest commit of `main`.

## Plans and cost

|                         | Free      | Standard                                                                                         |
| ----------------------- | --------- | ------------------------------------------------------------------------------------------------ |
| Price                   | No charge | Monthly, per app; see [pricing](https://azure.microsoft.com/pricing/details/app-service/static/) |
| Bandwidth per month     | 100 GB    | 100 GB, then charged per GB                                                                      |
| Site size               | 250 MB    | 500 MB                                                                                           |
| Previews at a time      | 3         | 10                                                                                               |
| Custom domains          | 2         | 5 or more                                                                                        |
| Service level agreement | No        | Yes                                                                                              |

Checked in December 2026 against the [plans](https://learn.microsoft.com/azure/static-web-apps/plans) and [quotas](https://learn.microsoft.com/azure/static-web-apps/quotas) pages. The Free plan is enough for a personal portfolio. Above its limits, Azure stops serving the site instead of charging you. The optional budget alert warns the owners if any cost appears, for example after a change of plan.

For a single resource, the commands above are simpler than infrastructure as code. If you already use Terraform, the resource is [`azurerm_static_web_app`](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/static_web_app). Its state contains the deployment token, so store the state securely.

## Troubleshooting

| Symptom                                                 | Likely cause                                                                                                                                                               |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provision.sh` refuses an existing resource             | It is in another region, on another plan or linked to a repository. Fix it by hand or choose other names                                                                   |
| Deploy jobs are skipped                                 | `AZURE_DEPLOY_ENABLED` is not exactly `true`, or the run is not from `main`                                                                                                |
| Deploy waits                                            | An environment reviewer has to approve it                                                                                                                                  |
| Deploy rejects the token                                | Secret missing from that environment, token reset, or the resource uses GitHub instead of a deployment token under **Settings → Configuration → Deployment configuration** |
| "Only the latest commit of main may be published" fails | A newer commit arrived; its own run will publish it                                                                                                                        |
| Preview fails with several open pull requests           | The plan's preview limit was reached; close one                                                                                                                            |
| Smoke test reports a missing header or different page   | The site is still updating, or something in front of it changes the response                                                                                               |
| Images or scripts you added do not load                 | The Content Security Policy blocks other sites                                                                                                                             |
