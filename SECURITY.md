# Security

## Reporting a vulnerability

Do not publish the details in an issue. If the repository's **Security** tab offers **Report a vulnerability**, use it. Otherwise, open an issue that only asks for a private contact.

Only the latest version on `main` receives fixes.

## Scope

The portal is a static site: no server code, accounts, cookies or database. What matters most:

- **Badges.** Validation accepts only PNG, WebP, JPG and SVG inside `portal/badges/`, and refuses links and SVGs with scripts, event handlers, animation or external references. This is a safety net, not a sanitizer: use images from sources you trust.
- **Headers.** `public/staticwebapp.config.json` sets a Content Security Policy that only allows the portal's own files.
- **Dependencies.** Versions are exact, install scripts are off, and CI audits them.
- **Deployment.** The Azure token is only available to the deploy jobs, never to pull requests from forks. See the [deployment guide](docs/deployment-azure.md#how-the-token-is-protected).

Everything in `portal/` is public once deployed. Keep private data, such as candidate numbers, out of it.
