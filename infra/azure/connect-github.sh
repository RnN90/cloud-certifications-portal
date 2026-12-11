#!/usr/bin/env bash
# Prepares a GitHub environment to deploy to an existing Static Web App: deployments only from one
# branch, no required reviewers, and the deployment token stored as an environment secret.
# The token goes from Azure to GitHub in memory. It is never printed or written to a file.
# Deployment stays off until AZURE_DEPLOY_ENABLED is set; this script does not set it.
set -euo pipefail
set +x

usage() {
  cat <<'TEXT'
Usage: infra/azure/connect-github.sh --subscription ID --resource-group NAME --name NAME \
         --repo OWNER/REPO [--environment production] [--branch main]
TEXT
}

die() { echo "✗ $*" >&2; exit 1; }
ok() { echo "✓ $*"; }

subscription="" group="" name="" repo="" environment=production branch=main
while [ $# -gt 0 ]; do
  case "$1" in
    --subscription) subscription="${2:?}"; shift 2 ;;
    --resource-group) group="${2:?}"; shift 2 ;;
    --name) name="${2:?}"; shift 2 ;;
    --repo) repo="${2:?}"; shift 2 ;;
    --environment) environment="${2:?}"; shift 2 ;;
    --branch) branch="${2:?}"; shift 2 ;;
    -h | --help) usage; exit 0 ;;
    *) usage >&2; die "unknown option $1" ;;
  esac
done
[ -n "$subscription" ] && [ -n "$group" ] && [ -n "$name" ] && [ -n "$repo" ] || { usage >&2; exit 1; }
for tool in az gh; do command -v "$tool" >/dev/null || die "$tool is required (Azure CLI and GitHub CLI)"; done
gh auth status >/dev/null 2>&1 || die "not signed in to GitHub: run gh auth login"
export AZURE_CORE_ONLY_SHOW_ERRORS=true

# Environment: only the chosen branch may deploy, without a reviewer, and admins cannot skip that.
# The human approval is the merge of the pull request.
gh api -X PUT "repos/$repo/environments/$environment" --silent --input - <<JSON
{"reviewers": [], "wait_timer": 0, "can_admins_bypass": false, "deployment_branch_policy": {"protected_branches": false, "custom_branch_policies": true}}
JSON
policies="$(gh api "repos/$repo/environments/$environment/deployment-branch-policies" --jq '[.branch_policies[] | "\(.type):\(.name)"] | join(" ")')"
case " $policies " in
  *" branch:$branch "*) ;;
  "  ") gh api -X POST "repos/$repo/environments/$environment/deployment-branch-policies" \
          -f name="$branch" -f type=branch --silent ;;
  *) die "environment $environment already allows other branches ($policies); review it by hand" ;;
esac
ok "environment $environment deploys only from $branch, without required reviewers"

# Token: read into memory, checked, sent through a pipe, then discarded.
token="$(az staticwebapp secrets list -n "$name" -g "$group" --subscription "$subscription" \
  --query properties.apiKey -o tsv)" || die "could not read the deployment token"
[ -n "$token" ] || die "Azure returned an empty deployment token"
printf '%s' "$token" | gh secret set AZURE_STATIC_WEB_APPS_API_TOKEN --env "$environment" --repo "$repo"
unset token
gh secret list --env "$environment" --repo "$repo" --json name --jq '.[].name' |
  grep -qx AZURE_STATIC_WEB_APPS_API_TOKEN || die "the secret was not saved"
ok "secret AZURE_STATIC_WEB_APPS_API_TOKEN stored in $environment"

echo
echo "To enable deployments: gh variable set AZURE_DEPLOY_ENABLED --body true --repo $repo"
