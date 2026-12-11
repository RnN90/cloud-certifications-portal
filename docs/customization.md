# Customization guide

Everything about a portal is in one folder, `portal/`. You never need to edit `src/`.

## First portal, step by step

1. Copy this repository with a fork, a clone or a release's source archive.
2. Run `bun install --frozen-lockfile`.
3. Replace the author's content:

   ```bash
   rm -rf portal tests/original-catalog
   cp -r example portal
   ```

4. Edit `portal/portal.json`.
5. List your providers in `portal/providers.json` and your certifications in `portal/certifications.json`.
6. Put the badges in `portal/badges/` and delete the sample ones.
7. Run `bun run validate` until it passes, then `bun run dev` to see the result.
8. Run `bun run check`.
9. Publish with the [Azure guide](deployment-azure.md).

The site icon is `public/favicon.svg`. Replace it if you want your own.

## Portal settings

`portal/portal.json`:

| Field                   | Required | Meaning                                                                                                                                          |
| ----------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `title`                 | Yes      | Browser tab and social title                                                                                                                     |
| `owner`                 | Yes      | Your name, published as the author metadata                                                                                                      |
| `heading`               | Yes      | Main heading                                                                                                                                     |
| `intro`                 | Yes      | Sentence under the heading. `{count}` becomes the number of certifications                                                                       |
| `language`              | Yes      | Language tag, such as `en`                                                                                                                       |
| `defaultTheme`          | Yes      | `dark` or `light`, for visitors who have not chosen                                                                                              |
| `seo.description`       | Yes      | Description for search engines                                                                                                                   |
| `seo.socialDescription` | No       | Open Graph description. Uses `seo.description` when absent                                                                                       |
| `seo.indexable`         | No       | `true` lets search engines index the portal. The default is `false`                                                                              |
| `seo.url`               | No       | Public HTTPS address, such as `https://certifications.example.com`. Adds the canonical link and `og:url`, and CI checks it after each deployment |
| `labels`                | No       | Replaces interface texts                                                                                                                         |

`en` and `pt-BR` have built-in interface texts. For any other language, fill in all of `labels`; validation lists what is missing, and `tests/fixtures/edge-cases/portal.json` is a complete example in French. `labels.themeToggle` must contain the `themeLight` and `themeDark` texts, so that people who use voice control can name the button they see.

## Providers

`portal/providers.json` lists the providers in the order their sections appear. Any issuer works:

```json
{ "id": "my-provider", "name": "My Provider" }
```

`id` uses lowercase letters, digits and hyphens. `name` is the section heading. Providers without certifications are not shown.

## Certifications

Each entry in `portal/certifications.json` has four fields, all required:

| Field      | Meaning                                                        |
| ---------- | -------------------------------------------------------------- |
| `id`       | Unique and stable, in lowercase letters, digits and hyphens    |
| `name`     | Official certification name                                    |
| `provider` | An `id` from `providers.json`                                  |
| `badge`    | Path inside `badges/`, such as `my-provider/certification.png` |

Within a provider, certifications appear in the order of the file. Other fields, such as dates or status, are refused because the portal does not show them.

An empty list is valid: the page then says that no certifications have been published yet.

## Badges

- Formats: `.png`, `.webp`, `.jpg` and `.svg`, up to 1 MB each. Square images look best; they are shown at 72 × 72 pixels.
- Names use lowercase letters, digits and hyphens.
- Every file in `badges/` must be used by exactly one certification, so that nothing is published by accident.
- Images are never downloaded for you. Get each badge from its issuer and check the issuer's usage rules.

SVG files can contain code, so validation refuses scripts, event handlers, animation, embedded content, `DOCTYPE`, and references to anything outside the file. If a legitimate badge is refused, export it as PNG.

## Validation

`bun run validate` checks the three files against the schemas in `schemas/`, then checks ids, references and badge files. `bun run build` and CI run the same checks and stop on any error:

```text
2 problem(s) in /path/to/portal:
  ✗ certifications.json: "cloud-architect" uses unknown provider "exmaple-cloud"
  ✗ certifications.json: "cloud-architect" needs badges/architect.png, which does not exist
```

Two badges with identical content only produce a warning.

Keep the `$schema` line in each file: editors such as VS Code use it to suggest fields and underline mistakes.

## Day-to-day changes

| Task                     | What to do                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------- |
| Add a certification      | Put the badge in `badges/<provider>/`, then add an entry to `certifications.json` where it should appear |
| Update a certification   | Edit its entry. Keep the `id` unchanged                                                                  |
| Remove a certification   | Delete its entry and its badge file                                                                      |
| Replace a badge          | Overwrite the file with the same name, or add the new file and change `badge`                            |
| Add a provider           | Add it to `providers.json`, in display order, and create its badge folder                                |
| Change texts or metadata | Edit `portal.json`                                                                                       |

Then run `bun run validate` and `bun run dev` to check, and `bun run check` before committing. Open a pull request: after it is merged, CI publishes the change on its own, as the [deployment guide](deployment-azure.md#maintenance) explains.

## More than one portal

`PORTAL_DIR` selects another folder and `DIST_DIR` another output:

```bash
PORTAL_DIR=example bun run dev
PORTAL_DIR=example DIST_DIR=dist-example bun run build
```
