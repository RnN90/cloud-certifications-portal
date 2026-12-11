# Contributing

Issues are welcome. The project has no license yet (see the [README](README.md#license)), so please open an issue before writing code: contributions can only be accepted once the license is defined.

## Making a change

1. Create a branch from `main`.
2. Install with `bun install --frozen-lockfile`.
3. Run `bun run check` and then `bun run test:e2e`.
4. Open a pull request explaining what changes for the person using or publishing the portal.

## Guidelines

- The engine must stay free of personal content. Anything specific to one person belongs in `portal/`.
- New settings need an entry in `schemas/`, a validation test and a line in the [customization guide](docs/customization.md).
- Do not submit certification badges for the example. It only uses images drawn for this project.
- Discuss new dependencies first. Keep versions exact and commit `bun.lock`.
- The Playwright version must match in `package.json` and `scripts/e2e.sh`.

## Visual tests

`tests/original-catalog/` protects the page this repository publishes, to the pixel. After an approved visual change:

```bash
bun run build
bun run test:e2e baseline --update-snapshots
```

Review the images before committing. Never re-record `tests/original-catalog/reference/`: it is evidence from the original site, explained in the [parity report](docs/parity-report.md).
