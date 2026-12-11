# Architecture

## Parts

| Part             | Where                             | Changes when                |
| ---------------- | --------------------------------- | --------------------------- |
| Portal content   | `portal/`                         | You edit your portfolio     |
| Sample content   | `example/`                        | The file format evolves     |
| File format      | `schemas/`, `src/portal/types.ts` | A setting is added          |
| Validation       | `scripts/portal.ts`               | A rule is added             |
| Engine           | `src/`                            | The look or behavior change |
| Build            | `vite.config.ts`, `scripts/`      | The output changes          |
| Hosting settings | `public/staticwebapp.config.json` | Headers or caching change   |
| Azure setup      | `infra/azure/`                    | Hosting resources change    |

`src/` contains no names, providers or page texts of a specific person. It reads the content through `src/portal/`, which combines the three JSON files and the interface texts.

## Build

`bun run build` does three things:

1. `vite build` validates the portal, then writes the CSS, JavaScript, badges, `robots.txt` and an HTML template.
2. `vite build --ssr` compiles the version that renders the pages.
3. `scripts/prerender.mjs` writes `index.html` and `404.html` with all their content and deletes the output of step 2.

In the browser, React takes over the existing HTML. JavaScript is only needed to switch themes.

## Tests

| Where                     | Proves                                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------ |
| `tests/*.test.ts`         | Validation rules, generated HTML and builds of three unrelated portals                                 |
| `tests/e2e/`              | Theme, network isolation, CSP, screen sizes and accessibility, for `portal/` and the unrelated portals |
| `tests/original-catalog/` | The author's 40 certifications, badge hashes and approved look                                         |

The unrelated portals are `example/` and the two in `tests/fixtures/`: an empty one, and one with a single certification, very long texts, the light theme and a language without built-in texts.

Delete `tests/original-catalog/` when you replace the content of `portal/`. The other tests do not depend on it.

Browser tests run in a pinned Playwright container so that pixels match on every machine. Containers are a test tool only.
