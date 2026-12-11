# Assets and licensing

Every file is served by the portal itself.

| What                                                                 | Who owns it                       | Terms                                                                               |
| -------------------------------------------------------------------- | --------------------------------- | ----------------------------------------------------------------------------------- |
| Source code and documentation                                        | Project author                    | No license chosen yet                                                               |
| Images in `example/` and `tests/fixtures/`, and `public/favicon.svg` | Project author                    | Drawn for this project with no third-party marks; will follow the project's license |
| Fonts in `public/fonts/`                                             | Their authors                     | SIL Open Font License 1.1, included next to the files                               |
| React and Lucide, in the site's JavaScript                           | Their authors                     | MIT and ISC/MIT, in `public/third-party-licenses.txt`                               |
| Badges in `portal/badges/`                                           | Microsoft, AWS, Oracle and Google | Trademarks of their issuers. **Not covered by any license of this project**         |
| Provider and certification names                                     | Their issuers                     | Trademarks, used to identify the credentials                                        |
| Data in `portal/`                                                    | Project author                    | Personal information about the author's credentials. Replace it in your copy        |

The project is not affiliated with or endorsed by any certification provider. Permission to redistribute the badges has not been confirmed with the issuers. If you reuse this project, remove them and use only badges you earned, following each issuer's rules.

## The author's badges

The 40 badges are byte-for-byte the ones of the original site (ADR-001). `tests/original-catalog/badges.manifest.json` records the original name, size and SHA-256 of each, and a test checks them.

| `source` in the manifest | Count | Origin                                                                                                   |
| ------------------------ | ----- | -------------------------------------------------------------------------------------------------------- |
| `target-repository`      | 30    | Already in this repository, with the same hash as the original                                           |
| `reference-asset-store`  | 10    | Downloaded on 2026-12-11 from the original site's image store; size matches the one recorded in its code |

Notes:

- **Oracle, pending decision:** the four badges carry metadata indicating that they were edited with AI. Compared with Oracle's own images, they have the same name, level and year; the visible differences are the transparent background and the higher resolution. They stay until the owner decides on a replacement.
- **Microsoft Certified Trainer:** the original file was a WebP named `.png`. Only the extension was corrected.
- **Information Security Administrator:** the image is 585 × 600 pixels and looks slightly stretched, as on the original site.
