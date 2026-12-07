# Vastarmor AI Brand

<p align="center">
  <img src="logo/svg/social/x/x-avatar-light.svg" alt="Vastarmor AI on a light background" width="144" />
  &nbsp;
  <img src="logo/svg/social/x/x-avatar-dark.svg" alt="Vastarmor AI on a dark background" width="144" />
</p>

Vastarmor AI icons for the llama.cpp chat UI. All ten variants come from
[one monochrome master](logo/source/logo.svg).

## Install

```sh
npm install --save-dev --save-exact @vastarmorai/vastarmorai-brand
```

To keep llama.cpp's existing imports, set this entry in the chat app's
`devDependencies` and regenerate its lockfile with npm.

```json
{
  "@ggml-org/llama-brand": "npm:@vastarmorai/vastarmorai-brand@0.1.0"
}
```

The app resolves its sidebar mark, browser icons and color tokens from this
local dependency. The existing PWA build derives ICO, PNG and Apple launch
images from the theme favicons. The deployed UI requires no brand CDN.

## Contents

| Path | Purpose |
| --- | --- |
| `logo/source/logo.svg` | Editable source with a viewBox and flat shapes filled with currentColor |
| `logo/svg/icon/` | Theme variants for inline marks |
| `logo/svg/app/web/` | Centered favicons at 96% scale and opaque 192/512 px maskable icons |
| `logo/svg/social/x/` | Square avatars with space for a circular crop |
| `logo/svg/lockup/llama/` | Vastarmor AI marks at the paths used by the demo recorder |
| `css/`, `fonts/` | Compatible color tokens, typography and variable fonts |

## Regenerate and release

Use Node.js 24 or later. Replace the master SVG, then run these commands
from the repository root.

```sh
npm ci
npm run generate
npm run validate
npm test
npm pack --dry-run
```

Review the previews, file list and tests. For each new release, update the
package version and lockfile together, commit the reviewed files, and tag
that commit with `v` followed by the version. Push the branch and tag.
An authorized maintainer publishes with `npm publish --access public`.
Update the consumer's pinned version and lockfile after publication.
CI only checks the assets and package.

Read [brand usage](BRAND-USAGE.md) and [license terms](LICENSE) before using
the artwork. Third-party CSS and fonts retain their original licenses.
