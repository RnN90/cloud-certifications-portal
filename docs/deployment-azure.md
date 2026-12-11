# Publishing on Azure Static Web Apps

This guide takes a working portal to a public address. Nothing here is required to run or build the portal locally.

> The workflow has been checked locally and in Microsoft's emulator, but not yet against a real Azure resource. Treat your first deployment as a test.

## How it works

```text
branch → pull request → CI → preview (optional) → review and merge → main → CI → production → smoke test
```

The `quality` job in `.github/workflows/ci.yml` runs every check and stores `dist/`. The deploy jobs publish that stored copy, identified by its id in the same run and checked by its digest, without building again. They are skipped until you set the variables in [step 3](#3-enable-the-deployment).

## Prerequisites

- An Azure subscription where you can create resources.
- [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli), signed in with `az login`.
- Administrator access to your GitHub repository.

Names such as `my-portal` below are placeholders.

## 1. Create the resource

```bash
az group create --name my-portal-rg --location westeurope
az staticwebapp create --name my-portal --resource-group my-portal-rg \
  --location westeurope --sku Free --tags project=certifications-portal environment=production
```

If Azure does not offer Static Web Apps in the region you chose, the command fails; pick another one from the [product availability page](https://azure.microsoft.com/explore/global-infrastructure/products-by-region/).

Do not connect the resource to GitHub in the Azure portal. That would add a second workflow that bypasses the checks.

## 2. Configure GitHub

In **Settings → Environments**:

1. Create `production`. Under **Deployment branches and tags**, allow only `main`. Add yourself under **Required reviewers** if you want to approve each deployment.
2. Create `preview` only if you want [previews](#previews).

Then store the deployment token in the environment. This command sends it straight to GitHub, without showing it:

```bash
az staticwebapp secrets list --name my-portal --query properties.apiKey --output tsv |
  gh secret set AZURE_STATIC_WEB_APPS_API_TOKEN --env production
```

If the secret ends up empty, run `az staticwebapp secrets list` alone to see where your CLI version puts the token.

Protecting `main` is also recommended: require a pull request and the `quality` check, and block force pushes and deletion. If you work alone, do not require approvals: GitHub does not let you approve your own pull request.

## 3. Enable the deployment

In **Settings → Secrets and variables → Actions → Variables**, create the repository variable `AZURE_DEPLOY_ENABLED` with the value `true`.

The next merge into `main` publishes the portal. The address appears in the `production` job. To stop deploying, delete the variable.

## 4. Check the result

The `smoke-test` job compares the published site with the build: the home page, every badge, font and script, the security headers and the 404 page. You can repeat it:

```bash
bun run build
scripts/smoke-test.sh https://your-address.azurestaticapps.net
```

## Previews

Previews are optional, and the recommendation is to start without them. With a preview, each pull request gets its own temporary address. To turn it on, repeat the secret command with `--env preview` and create the variable `AZURE_PREVIEW_ENABLED` with the value `true`. The preview is updated on each commit, after CI passes, and removed when the pull request closes.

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
az staticwebapp secrets reset-api-key --name my-portal
```

Then run the command from step 2 again for each environment.

## Custom domain and HTTPS

1. In the Azure portal, open the resource and go to **Custom domains → Add**.
2. Create the DNS record that Azure shows: usually a `CNAME` for `www`-style addresses, or an `ALIAS`/`ANAME` record for a root domain.
3. Wait for validation. Azure then issues and renews the certificate at no extra cost.

When the final address works, set `seo.indexable` to `true` in `portal.json` if search engines should find the portal.

## Hosting settings

`public/staticwebapp.config.json` is published with the site:

- Unknown addresses show `404.html` with status 404. There is deliberately no `navigationFallback`, which would answer 200 for pages that do not exist.
- A Content Security Policy allows only the portal's own files. Adding analytics or external images requires changing it.
- Files in `assets/` have unique names and are cached for a year. Fonts are cached for a week and badges for a day.

`bun run preview` sends the same security headers, so the browser tests cover them.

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

Checked in December 2026 against the [plans](https://learn.microsoft.com/azure/static-web-apps/plans) and [quotas](https://learn.microsoft.com/azure/static-web-apps/quotas) pages. The Free plan is enough for a personal portfolio. Above its limits, Azure stops serving the site instead of charging you.

For a single resource, the commands above are simpler than infrastructure as code. If you already use Terraform, the resource is [`azurerm_static_web_app`](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/static_web_app). Its state contains the deployment token, so store the state securely.

## Troubleshooting

| Symptom                                                 | Likely cause                                                                                                                                                               |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Deploy jobs are skipped                                 | `AZURE_DEPLOY_ENABLED` is not exactly `true`, or the run is not from `main`                                                                                                |
| Deploy waits                                            | An environment reviewer has to approve it                                                                                                                                  |
| Deploy rejects the token                                | Secret missing from that environment, token reset, or the resource uses GitHub instead of a deployment token under **Settings → Configuration → Deployment configuration** |
| "Only the latest commit of main may be published" fails | A newer commit arrived; its own run will publish it                                                                                                                        |
| Preview fails with several open pull requests           | The plan's preview limit was reached; close one                                                                                                                            |
| Smoke test reports a missing header or different page   | The site is still updating, or something in front of it changes the response                                                                                               |
| Images or scripts you added do not load                 | The Content Security Policy blocks other sites                                                                                                                             |
