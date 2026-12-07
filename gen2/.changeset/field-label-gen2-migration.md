---
'@adobe/spectrum-wc': minor
'@adobe/spectrum-wc-core': minor
---

Add the gen2 `<swc-field-label>`, the Spectrum 2 successor to `<sp-field-label>`.

- **API**: `required`, `side-aligned` (`start`, `end`), `size` (`s`, `m`, `l`, `xl`, default `m`), `disabled`, and `for`. Invalid `size` and `side-aligned` values warn in development. `--mod-*` custom properties are replaced by `--swc-field-label-*`.
- **Accessibility**: `for` names the control through `aria-labelledby`, or through `accessibleLabelledby` on a gen2 field. A click on the label moves focus to the control unless the label is disabled. `required` adds the visually hidden text `(required)` to the accessible name, so the requirement does not depend on the asterisk.
- **Styling**: Spectrum 2 type scale and spacing, a disabled color, `GrayText` in forced-colors mode, and CJK line height.
- **Core**: adds `FieldLabelBase` with the types and constants.
- **Docs and tests**: Storybook docs page, consumer migration guide, play-function tests, Playwright accessibility tests, and visual regression stories.
