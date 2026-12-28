---
'@adobe/spectrum-wc': patch
'@adobe/spectrum-wc-core': patch
---

Fix a set of behavior, accessibility, and packaging bugs across gen2 components.

- **`swc-card`**: a selectable card no longer cancels `<kbd>`Enter</kbd> and `<kbd>`Space</kbd> pressed inside nested buttons, links, or inputs, and keeps keyboard activation after it is moved or re-attached.
- **`swc-tabs`**: `<swc-tab selected>` in markup is applied on mount instead of being cleared. A nested `swc-tabs` no longer changes the outer selection. A `selected` value containing a quote or other selector character no longer throws. `disabled` blocks pointer input on the tab list only, so the visible panel stays usable.
- **`swc-tooltip`**: a tooltip declared with `manual open`, or with both set together, now shows. Turning on `manual` still closes a tooltip that hover or focus opened.
- **`swc-button-group`**: buttons are re-enabled when a group that started disabled, or had a button added while disabled, is re-enabled.
- **`swc-action-group`**: an `aria-label` on the host and an `aria-disabled` on a child are kept through the first render and when the group is re-enabled. A child removed from a disabled group is released.
- **`swc-progress-circle`**: removing the `label` attribute, or assigning `undefined`, falls back to the default name instead of throwing.
- **`swc-action-button`**: `removeAttribute()` and `toggleAttribute(name, false)` now clear a forwarded `aria-expanded` or `aria-haspopup`.
- **`swc-popover`**: a popover that is removed and re-added restores its trigger wiring, and one moved while open is shown again, including in `modal` mode.
- **`swc-radio-group`**: a dev-mode warning flags a `swc-radio` with no `value`, which can never be selected.
- **`swc-text-field`**: values of `type="password"` fields and fields with `autocomplete="off"` are no longer stored as restorable form state. They are still submitted.
- **Color parsing**: `rgb()` and `rgba()` percentages in color strings are read as percentages, including `100%`.
- **Forced colors**: a static-color `swc-meter` or `swc-progress-bar` uses system colors for its fill and track, `swc-thumbnail` keeps its border, and a disabled `swc-accordion-item` uses `GrayText`.
- **Types**: the published type declarations no longer rely on dev-mode warning types that were not shipped, so they resolve without `skipLibCheck`.
- **Bundle size**: accordion, tabs, action group, text field, and three AI toolkit patterns no longer load `colorjs.io` and `@floating-ui/dom`, which they do not use.
