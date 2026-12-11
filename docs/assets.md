# Assets and licensing

Every file is served by the portal itself. [NOTICE.md](../NOTICE.md) defines which of them the MIT License covers.

| What                                                                 | Who owns it                       | Terms                                                                        |
| -------------------------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------- |
| Source code and documentation                                        | Project author                    | MIT License, in `LICENSE`, with the scope in `NOTICE.md`                     |
| Images in `example/` and `tests/fixtures/`, and `public/favicon.svg` | Project author                    | MIT License. Drawn for this project, with no third-party marks               |
| Fonts in `public/fonts/`                                             | Their authors                     | SIL Open Font License 1.1, included next to the files                        |
| React, Lucide and Tailwind CSS, in the site's files                  | Their authors                     | MIT and ISC/MIT, in `public/third-party-licenses.txt`                        |
| Badges in `portal/badges/`                                           | Microsoft, AWS, Oracle and Google | Trademarks of their issuers. **Not covered by any license of this project**  |
| Provider and certification names                                     | Their issuers                     | Trademarks, used to identify the credentials                                 |
| Data in `portal/`                                                    | Project author                    | Personal information about the author's credentials. Replace it in your copy |

The project is not affiliated with or endorsed by any certification provider.

## Using certification badges

Three uses may need different permissions:

1. **Showing a credential you earned** on your own portfolio. This is what badge programs are for, under each issuer's rules.
2. **Keeping the image in a public repository**, where anyone can copy it.
3. **Shipping the image in a reusable template**, for people who did not earn it.

What the issuers' public documents said on 2026-12-11. This is a summary, not legal advice:

| Issuer                                                                                    | Showing your own badge                                                                           | Passing it on to others                                                                                                       |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| [AWS](https://aws.amazon.com/certification/certification-agreement/)                      | Allowed to indicate your status, while the certification is valid and without changing the image | Not allowed: the license cannot be transferred or sublicensed                                                                 |
| [Microsoft](https://learn.microsoft.com/credentials/support/credential-program-agreement) | You may disclose credentials you hold; no explicit rule for badge images was found               | Not granted: [brand assets](https://www.microsoft.com/legal/intellectualproperty/trademarks), badges included, need a license |
| [Google Cloud](https://cloud.google.com/certification/terms)                              | Allowed to represent your own certification, following Google's brand guidelines                 | Not addressed in the terms                                                                                                    |
| Oracle                                                                                    | Not confirmed: the official pages could not be read                                              | Not confirmed                                                                                                                 |

So this project treats the badges as material for use 1 only. Source archives exclude `portal/`, and the example uses images drawn for this project. Copying the repository itself still copies the author's badges: remove them as the [customization guide](customization.md) shows, and use only badges you earned, obtained from the issuer.

The MIT License of this project does not change any of the above.

## Limits of the reusable archive

The source archive of a release (`git archive`) leaves out `portal/`, the tests of the original catalog and the parity images, as `.gitattributes` defines. The badges are still in the public repository, in forks and clones, and in the Git history. The archive only keeps them out of the reusable package. Separating the reusable engine from the personal catalog into different repositories is a possible future step.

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
