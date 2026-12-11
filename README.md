# Cloud Certifications Portal

A reusable, static portfolio for professional certifications. You describe your certifications in JSON files, add the badge images, and the build produces a fast, accessible site with no backend and no database.

|                            Dark                             |                             Light                             |
| :---------------------------------------------------------: | :-----------------------------------------------------------: |
| ![Example portal, dark theme](docs/images/example-dark.png) | ![Example portal, light theme](docs/images/example-light.png) |

The screenshots show the [example portal](example), which uses fictional data. The `portal/` folder holds the certifications of the project's author.

## Features

- Titles, texts, language, metadata, providers and certifications live in JSON files. No React changes needed.
- Any provider works, each with its own badge folder.
- Validation with clear messages, in the terminal, in the build and in CI. Editors that support JSON Schema also suggest and check fields.
- Pages are complete HTML: the catalog is readable without JavaScript.
- Light and dark themes, responsive layout and automated accessibility checks.
- No requests to other sites: fonts and badges are served with the portal.
- A CI workflow, plus an Azure Static Web Apps deployment that stays off until you enable it.

## Quick start

You need [Bun](https://bun.sh) 1.4.4 and Node.js 22.22.1 or later. Docker is needed only for the browser tests and the secret scan.

```bash
git clone https://github.com/RnN90/cloud-certifications-portal.git
cd cloud-certifications-portal
bun install --frozen-lockfile
bun run dev
```

To see the example instead: `PORTAL_DIR=example bun run dev`.

## Make it yours

Use a clone, a fork or the source archive of a [release](https://github.com/RnN90/cloud-certifications-portal/releases), when there is one. The archive leaves out the author's certifications and badges.

```bash
rm -rf portal tests/original-catalog  # the author's content and the tests tied to it
cp -r example portal                  # start from the example
bun run validate
```

Then edit the files in `portal/`:

| File                  | Contains                                          |
| --------------------- | ------------------------------------------------- |
| `portal.json`         | Title, owner, texts, language, theme and metadata |
| `providers.json`      | Who issues the certifications, in display order   |
| `certifications.json` | Your certifications                               |
| `badges/`             | Badge images, usually one folder per provider     |

A certification looks like this:

```json
{
  "id": "example-cloud-architect",
  "name": "Sample Cloud Architect",
  "provider": "example-cloud",
  "badge": "example-cloud/architect.svg"
}
```

The [customization guide](docs/customization.md) covers every field, new providers, badge rules and the validation messages.

## Commands

| Command                | What it does                                                        |
| ---------------------- | ------------------------------------------------------------------- |
| `bun run dev`          | Development server                                                  |
| `bun run validate`     | Checks the portal files and badges                                  |
| `bun run build`        | Validates and writes the site to `dist/`                            |
| `bun run preview`      | Serves `dist/` locally with the production headers                  |
| `bun run check`        | Validation, lint, formatting, types, tests and build                |
| `bun run test:e2e`     | Browser, responsive, accessibility and visual tests (after `check`) |
| `bun run scan:secrets` | Looks for secrets in new commits and files                          |

## Architecture

React 19, TypeScript, Vite and Tailwind CSS 4. The build renders the pages to HTML, and `dist/` can be served by any static host at the root of a domain. See [architecture](docs/architecture.md) and the [decision records](docs/adr/README.md).

## CI and deployment

GitHub Actions validates every pull request: dependency audit, secret scan, portal files, lint, types, tests, build, accessibility and visual comparison.

Azure Static Web Apps is the documented way to publish. The workflow deploys the same files the tests approved, but **it does nothing until you create the Azure resource and enable it**. Two scripts in `infra/azure/` create the resources and connect them to GitHub. Follow the [deployment guide](docs/deployment-azure.md), which also covers previews, custom domains, rollback and cost.

## Limitations

- One page in one language. No search, filters, dates, expiry or credential verification links.
- The portal must be at the root of a domain, not in a subfolder.
- English and Brazilian Portuguese texts are built in. Other languages need their texts in `portal.json`.
- Visitors who chose the non-default theme may see the default one for an instant while the page loads.
- The Azure deployment has been tested only in Microsoft's local emulator, not yet against a real resource.

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## License

The code and documentation are available under the [MIT License](LICENSE).

The license does not cover the certification badges, provider names and logos, the author's certification data in `portal/`, or the fonts and libraries, which keep their own licenses. It grants no right to use or redistribute badges or trademarks. See [NOTICE.md](NOTICE.md) for the full scope and [assets and licensing](docs/assets.md) for details.
