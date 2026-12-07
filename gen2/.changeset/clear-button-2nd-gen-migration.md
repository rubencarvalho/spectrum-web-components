---
'@adobe/spectrum-wc': minor
'@adobe/spectrum-wc-core': minor
---

Add the gen2 `<swc-clear-button>`, migrated from the Spectrum 1 `<sp-clear-button>`.

- **API**: `size`, `disabled`, `accessible-label`, and `static-color`; omits the legacy `quiet` and `variant="overBackground"` attributes in favor of `static-color="white"`.
- **Accessibility**: renders a real inner `<button type="button">` with delegated focus; requires `accessible-label` for its icon-only name; the cross icon remains decorative.
- **Styling**: ships Spectrum 2 sizing and static white treatment, a visible focus ring, and the `--swc-clear-button-*` custom-property surface for token-aligned overrides.
- **Docs and tests**: includes Storybook docs, consumer migration guidance, unit coverage, and Playwright accessibility and keyboard tests.
