# Third-party notices and asset inventory

Checked 14 December 2026 from `node_modules` (production and development trees)
and `public/`.

This file records what is in the product and what its licence requires. It does
not replace the licence texts; the full texts ship inside each package in
`node_modules/<package>/LICENSE`.

## 1. Packages

| Licence | Count | Packages of note | Obligation |
| --- | --- | --- | --- |
| MIT | 27 | `next`, `react`, `react-dom`, `sanitize-html` and their dependencies | Keep the copyright and permission notice. No source disclosure. |
| Apache-2.0 | 6 | parts of the sharp toolchain | Keep the notice and any `NOTICE` file; state changes if the code is modified. |
| BSD-2-Clause / BSD-3-Clause | 5 | small utilities | Keep the copyright notice. |
| ISC | 2 | small utilities | Keep the copyright notice. |
| 0BSD | 1 | `tslib`-style helper | No attribution required. |
| CC-BY-4.0 | 1 | `caniuse-lite` (browser-support data, build time only) | Attribution required for the data. Credited below. |
| Apache-2.0 AND LGPL-3.0-or-later AND MIT | 1 | `sharp-win32-x64` (prebuilt image library used by the image optimiser) | LGPL obligations: keep the licence, allow replacement of the library, and do not strip its notices. |
| Apache-2.0 AND LGPL-3.0-or-later | 1 | `sharp-wasm32` (not loaded at runtime on this server) | Same as above; not shipped to browsers. |
| UNLICENSED | 1 | this project's own `package.json` | The application code is private and is not distributed. |

Checked with: `npx license-checker --summary` and a walk of `node_modules`.

**Open question — LGPL.** `sharp` embeds libvips under LGPL-3.0. It is used
server-side by the Next image optimiser and is not distributed to visitors as
part of the site's source. A lawyer should confirm whether the prebuilt binary
satisfies the "allow replacement" condition here, or whether the licence text
must be published with the site. Nothing in the current pages displays package
notices; a `/licences` page can be added in minutes if counsel asks for one.

## 2. Fonts

| Asset | Source | Licence | Obligation |
| --- | --- | --- | --- |
| Archivo Black (`--display`) | Google Fonts, downloaded at build time by `next/font/google` and self-hosted | SIL Open Font License 1.1 | Keep the licence with the font files; do not sell the font on its own. No on-page credit required. |

## 3. Media and brand assets

| Asset | Count | Source | Licence status |
| --- | --- | --- | --- |
| `public/images/stock/*.jpg` (clinic, surgery, physiotherapy scenes) | 16 | Stock photography — provider not recorded in the repo | **Unknown.** Do not launch without the licence or receipt for each file. |
| `public/images/videos/*.jpg` (video stills) | 4 | Frames from the clinic's own YouTube videos | **Unknown.** YouTube thumbnails are not automatically licensed for reuse; owner should confirm the videos are the clinic's and that stills may be used. |
| `public/images/*` portraits, clinic, surgery, gallery | ~20 | Supplied by the clinic or the photographer | **Unknown.** Need the photographer's permission, including the doctor's own portrait. |
| `public/images/logo.png`, `logo-original.png`, `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico` | — | Clinic brand | **Owner's own mark.** Check the trade mark position before relying on it. |
| `app/opengraph-image.tsx` | — | Generated in code from type and colour | No third-party content. |
| `public/images/grain.png` | 1 | Texture, source not recorded | Treat as unknown until the source is found. |

No AI-generated imagery is present in the repository as far as the commit history
and asset names show; if any is added, record the model, the provider's terms and
whether commercial use is permitted.

**Open question — asset licences.** This is the largest unresolved intellectual
property risk on the project. The site cannot claim ownership of photographs it
cannot document permission for.

## 4. Article content

All six published articles in `data/cms/blogs.json` are written for this site.
They cite no external datasets and reproduce no third-party text. Medical claims
inside them still need the doctor's review (see
`docs/privacy/applicability-matrix.md`).

## 5. Code ownership

The application was built for the clinic. There is no recorded contributor
agreement or contractor assignment in the repository. Before selling, transferring
or hiring another developer, the clinic should hold a written assignment of
copyright from whoever wrote the code and the design.

## 6. What to do before launch

1. Collect the licence or receipt for every file in `public/images/`.
2. Confirm the four video stills may be used.
3. Put the contractor/author assignment in writing.
4. Ask counsel about the LGPL notice question.
5. If notices are required on the site, publish this file at `/licences`.
