<!-- Generated breadcrumbs - DO NOT EDIT -->

[CONTRIBUTOR-DOCS](../../../README.md) / [Project planning](../../README.md) / [Components](../README.md) / Clear Button / Clear button migration plan

<!-- Document title (editable) -->

# Clear button migration plan

<!-- Generated TOC - DO NOT EDIT -->

<details open>
<summary><strong>In this doc</strong></summary>

- [TL;DR](#tldr)
    - [Most blocking open questions](#most-blocking-open-questions)
- [1st-gen API surface](#1st-gen-api-surface)
    - [Properties / attributes](#properties--attributes)
    - [Methods](#methods)
    - [Events](#events)
    - [Slots](#slots)
    - [CSS custom properties](#css-custom-properties)
    - [Shadow DOM output (rendered HTML)](#shadow-dom-output-rendered-html)
- [Dependencies](#dependencies)
- [Open gen1 issues](#open-gen1-issues)
- [Migration sequencing and prerequisites](#migration-sequencing-and-prerequisites)
    - [Dependency-aware recommendation](#dependency-aware-recommendation)
    - [Related components and ordering notes](#related-components-and-ordering-notes)
    - [User confirmation needed](#user-confirmation-needed)
- [Changes overview](#changes-overview)
    - [Must ship — breaking or a11y-required](#must-ship--breaking-or-a11y-required)
    - [Additive — ships when ready, zero breakage for consumers already on gen2](#additive--ships-when-ready-zero-breakage-for-consumers-already-on-gen2)
- [gen2 API decisions](#gen2-api-decisions)
    - [Public API](#public-api)
    - [Behavioral semantics](#behavioral-semantics)
    - [Accessibility semantics notes (gen2)](#accessibility-semantics-notes-gen2)
- [Architecture: core vs SWC split](#architecture-core-vs-swc-split)
- [Migration checklist](#migration-checklist)
    - [Preparation (this ticket)](#preparation-this-ticket)
    - [Setup](#setup)
    - [API](#api)
    - [Styling](#styling)
    - [Accessibility](#accessibility)
    - [Testing](#testing)
    - [Documentation](#documentation)
    - [Review](#review)
- [Blockers and open questions](#blockers-and-open-questions)
    - [Design](#design)
    - [Architecture and behavior](#architecture-and-behavior)
    - [Scope and prerequisites](#scope-and-prerequisites)
- [Decision log](#decision-log)
- [References](#references)

</details>

<!-- Document content (editable) -->

> **Epic:** not provided for this run. Backlog item B-02 (gen2 migration backlog, goal G-01). Planning output. Must be reviewed before the work merges.

---

## TL;DR

- `swc-clear-button` ships as a dedicated gen2 component that extends `ButtonBase`, the same way `swc-close-button` does. It is the shared in-field clear control that search, tags, and form fields build on.
- Public API: `size` (`s|m|l|xl`, default `m`), `static-color` (`white` only), `disabled`, and `accessible-label`. The name is never a raw `aria-label`.
- Breaking changes from `sp-clear-button`: tag rename, `label` becomes `accessible-label`, `quiet` and `variant="overBackground"` are removed, `--mod-clear-button-*` is replaced by `--swc-clear-button-*`, and `size` now reflects a default of `m`.
- Unlike `swc-infield-button`, the clear button stays in the tab order and shows its own focus ring. Search and tags need a keyboard-reachable clear control.
- Biggest risk: `swc-clear-button` and `swc-close-button` are now near-duplicates (template, size map, focus ring). See [Q1](#architecture-and-behavior).
- Provisional inputs: no Figma PNG, no Jira query, and no dedicated accessibility specification were available in this run. See [Blockers and open questions](#blockers-and-open-questions).

### Most blocking open questions

None block the baseline migration. [Q1](#architecture-and-behavior) (shared base with close button) and [Q2](#design) (Figma verification of the focus ring and hover fills) need a person to confirm.

---

## 1st-gen API surface

**Source:** [`1st-gen/packages/button/src/ClearButton.ts`](../../../../1st-gen/packages/button/src/ClearButton.ts) and [`1st-gen/packages/clear-button/src/clear-button.css`](../../../../1st-gen/packages/clear-button/src/clear-button.css)
**Version:** `@spectrum-web-components/button@1.x`
**Custom element tag:** `sp-clear-button`

### Properties / attributes

| Property | Type | Default | Attribute | Notes |
| --- | --- | --- | --- | --- |
| `size` | `'s' \| 'm' \| 'l' \| 'xl'` | none (`noDefaultSize`) | `size` | Visual default is medium when omitted. |
| `label` | `string` | `undefined` | `label` | Required accessible name, applied as `aria-label`. |
| `quiet` | `boolean` | `false` | `quiet` | Sets all state backgrounds to transparent. |
| `variant` | `'overBackground' \| undefined` | `undefined` | `variant` | Deprecated alias for `static-color="white"`. |
| `staticColor` | `'white' \| undefined` | `undefined` | `static-color` | Preferred static color signal. |
| `disabled` | `boolean` | `false` | `disabled` | Inherited from the button base. |

### Methods

No clear-button-specific public methods.

### Events

No custom events. Consumers listen to `click`.

### Slots

| Slot | Content | Notes |
| --- | --- | --- |
| default | Not rendered | A dev warning reports text content. The cross icon is internal. |

### CSS custom properties

`--mod-clear-button-*` and `--spectrum-clear-button-*` drive the 1st-gen styles. This full modifier surface will not be carried forward to gen2.

### Shadow DOM output (rendered HTML)

```html
<div class="fill">
  <!-- ButtonBase renders the focusable host content here -->
  <sp-icon-cross100 slot="icon" class="icon spectrum-UIIcon-Cross100"></sp-icon-cross100>
</div>
```

---

## Dependencies

| Package | Version | Role |
| --- | --- | --- |
| `@spectrum-web-components/base` | 1st-gen | `SizedMixin` and template base |
| `@spectrum-web-components/button` | 1st-gen | `StyledButton` and `ButtonBase` inheritance |
| `@spectrum-web-components/clear-button` | 1st-gen | Clear button CSS bundle |
| `@spectrum-web-components/icons-ui` | 1st-gen | Cross icon set (75 to 300) |

gen2 reuses `ButtonBase` and `SizedMixin` (through `ButtonBase`), `swc-ui-icon` with `icon="cross"`, and the shared `validateEnum` and `warnIf` helpers.

---

## Open gen1 issues

<!-- Jira was not queried in this run. Query `component = "Clear Button"` and fill in this table. -->

| Jira | Type | Status (snapshot) | Summary |
| --- | --- | --- | --- |
| — | — | — | Not queried in this run. Refresh from Adobe Jira before sign-off. |

## Migration sequencing and prerequisites

### Dependency-aware recommendation

Migrate now. `ButtonBase` and `swc-ui-icon` are already in gen2. Search (B-14) and tags (B-13) wait on this component.

### Related components and ordering notes

- `close-button`: closest sibling. Same job shape (icon-only, focusable, `ButtonBase`), different meaning (dismiss a surface, not clear a value).
- `infield-button`: also lives inside fields, but it is pointer-only and not focusable. Clear button does not reuse it because search and tags need keyboard activation.
- `action-button` and `button`: read for state and sizing patterns only.

### User confirmation needed

- [Q1](#architecture-and-behavior): whether to extract a shared icon-only button base for close and clear button. This plan does not touch `close-button`.

---

## Changes overview

### Must ship — breaking or a11y-required

#### API and naming

| # | What changes | 1st-gen behavior | gen2 behavior | Consumer migration path |
| --- | --- | --- | --- | --- |
| B1 | Tag rename | `<sp-clear-button>` | `<swc-clear-button>` | Rename markup and import path. |
| B2 | Accessible name channel | `label` | `accessible-label` | Rename the attribute and property. |
| B3 | `variant="overBackground"` removed | Deprecated alias of `static-color="white"` | Not supported | Use `static-color="white"`. |
| B4 | `quiet` removed | All state backgrounds become transparent | Not supported. S2 default backgrounds are already transparent, so `quiet` has no visible effect. | Remove the attribute. |
| B5 | Default size reflected | No default `size` attribute | Reflects `size="m"` | Update selectors or snapshots that assumed no `size` attribute. |
| B6 | Default slot dropped | Text content triggers a deprecation warning | Light DOM text is ignored with no warning | Use `accessible-label`. |

#### Styling and visuals

| # | What changes | 1st-gen behavior | gen2 behavior | Consumer migration path |
| --- | --- | --- | --- | --- |
| B7 | Modifier surface | `--mod-clear-button-*` | Reviewed `--swc-clear-button-*` only | Replace overrides with the documented properties. |
| B8 | Own focus ring | No focus outline. Only the icon color changed on focus. | Visible `:focus-visible` outline | None. Parents that draw their own ring can set `--swc-clear-button-focus-indicator-color: transparent`. |

#### Accessibility and behavior

| # | What changes | 1st-gen behavior | gen2 behavior | Consumer migration path |
| --- | --- | --- | --- | --- |
| B9 | Semantic button | Host-level button semantics through `ButtonBase` | Real inner `<button type="button">` with delegated focus | Update tests that assert shadow DOM structure. |
| B10 | Name warning | `label` missing warns at `high` level | Missing `accessible-label` warns in development only | Provide `accessible-label`. |

### Additive — ships when ready, zero breakage for consumers already on gen2

| # | What is added | Notes |
| --- | --- | --- |
| A1 | `static-color="black"` | Not in 1st-gen, Spectrum CSS, or the plan. Add only if design asks for it. |
| A2 | Form association (`type="reset"`) | Out of scope. Tracked with the button form-association fast-follow. Surrounding forms use native reset buttons for now. |
| A3 | Pending state | Not a clear-button surface. |

---

## gen2 API decisions

### Public API

#### Properties / attributes (gen2)

| Property | Type | Default | Attribute | Confidence |
| --- | --- | --- | --- | --- |
| `size` | `'s' \| 'm' \| 'l' \| 'xl'` | `'m'` | `size` | Confirmed (inherited from `ButtonBase`) |
| `staticColor` | `'white' \| undefined` | `undefined` | `static-color` | Confirmed (Spectrum CSS offers `white` only) |
| `accessibleLabel` | `string \| undefined` | `undefined` | `accessible-label` | Confirmed (inherited) |
| `disabled` | `boolean` | `false` | `disabled` | Confirmed (inherited) |

Types and constants live in core `ClearButton.types.ts`: `CLEAR_BUTTON_STATIC_COLORS = ['white'] as const` and the derived `ClearButtonStaticColor`. Sizes reuse the `ButtonBase` valid sizes.

#### Visual matrix (gen2)

| State | Default | Static white |
| --- | --- | --- |
| Rest | transparent fill, `neutral-content-color-default` icon | transparent fill, white icon |
| Hover | transparent fill, `neutral-content-color-hover` icon | `transparent-static-white-400` fill, white icon |
| Down | transparent fill, `neutral-content-color-down` icon | `transparent-static-white-500` fill, white icon |
| Keyboard focus | transparent fill, `neutral-content-color-key-focus` icon, focus ring | `transparent-static-white-400` fill, white icon, static white focus ring |
| Disabled | `disabled-content-color` icon | `disabled-static-white-content-color` icon |

Sizes map to `component-height-75|100|200|300` for both axes, and `swc-ui-icon` receives the matching `size`.

#### Slots (gen2)

None. The cross icon is internal and decorative.

#### CSS custom properties (gen2)

No `--mod-*` properties will be exposed. The public set is small and matches what changes by state, size, static color, and forced colors: `--swc-clear-button-size`, `--swc-clear-button-icon-color-{default,hover,down,focus,disabled}`, `--swc-clear-button-background-color-{default,hover,down,focus}`, and `--swc-clear-button-focus-indicator-color`. Each is documented with `@cssprop` on the SWC class.

### Behavioral semantics

- The control clears a value. It is not a dismiss control (see `swc-close-button`). Consumers decide what a click clears.
- Enter and Space activate through the native inner `<button type="button">`. Click is suppressed while `disabled` or `aria-disabled="true"` by the inherited `ButtonBase` handler.
- No custom events. The component has no form behavior in this migration.
- Invalid `static-color` values warn in development only through `validateEnum`.

### Accessibility semantics notes (gen2)

No dedicated `component-accessibility-specification.md` exists yet. The close button specification ([compared table](../close-button/component-accessibility-specification.md#button-close-button-and-clear-button-compared)) names the same rules for clear button, and this plan applies them:

- Native inner `<button type="button">`, `delegatesFocus: true`, no host role.
- Name from `accessible-label`, forwarded as `aria-label` on the inner button. The cross icon is `aria-hidden="true"`.
- A missing name warns (`warnIf`, `type: 'accessibility'`) through `ButtonBase`, because `hasIcon` is `true` and `hasLabel` is `false`.
- Tab reaches the control. Enter and Space activate. The visible focus ring meets WCAG 2.4.7, and the forced-colors styles keep the control visible.
- Labels should say what is cleared (for example "Clear search"), not "Close".

---

## Architecture: core vs SWC split

| Layer | Path | Contains |
| --- | --- | --- |
| **Core** | `gen2/packages/core/components/clear-button/` | `ClearButton.base.ts` (`staticColor`, static-color validation, `hasIcon` and `hasLabel` overrides), `ClearButton.types.ts`, `index.ts`. No rendering. |
| **SWC** | `gen2/packages/swc/components/clear-button/` | `ClearButton.ts`, `clear-button.css`, `swc-clear-button.ts`, `index.ts`, stories, MDX, migration guide, tests. |

Reuse ladder (from `swc-component-families`, Actions family):

1. **Reuse:** `ButtonBase` (size, disabled, accessible name, click suppression, naming warning), `SizedMixin`, `swc-ui-icon`, `validateEnum`, token system.
2. **Extend:** none needed.
3. **Abstract:** close button and clear button share the template and size map. Left as a must-confirm decision (Q1), not done here.
4. **New code:** only the clear-specific color and state mapping in CSS.

Planned rendering shape: SWC renders a `<button class="swc-ClearButton" type="button">` wrapping `<span class="swc-ClearButton-icon" aria-hidden="true"><swc-ui-icon icon="cross" size=…></swc-ui-icon></span>`. `UiIcon` is listed in `dependencies`.

---

## Migration checklist

### Preparation (this ticket)

- [x] 1st-gen API surface documented
- [x] Dependencies identified
- [x] Breaking changes documented
- [x] gen2 API decisions drafted
- [ ] Plan reviewed by at least one other engineer
- [ ] Dedicated component accessibility specification (separate workstream)

### Setup

- [x] Create `gen2/packages/core/components/clear-button/`
- [x] Create `gen2/packages/swc/components/clear-button/`
- [x] Wire exports in `core/package.json` (swc exports use wildcards)
- [x] Compare against `spectrum-css` `clearbutton` (the local checkout was on `main`, which already carries the S2 theme file)

### API

- [x] `ClearButton.types.ts`: `CLEAR_BUTTON_STATIC_COLORS`, `ClearButtonStaticColor`
- [x] `ClearButton.base.ts`: `staticColor`, validation, `hasIcon`, `hasLabel`
- [x] Omit `quiet`, `variant`, and the default slot

#### Alignment checks

- [ ] Confirm with Figma `S2 / Web` that hover and down fills and the focus ring match ([Q2](#design))
- [ ] Confirm that `static-color="black"` is not needed ([Q3](#design))

### Styling

> Follow the [CSS style guide](../../../02_style-guide/01_css/) as the source of truth.

- [x] `.swc-ClearButton` on the inner `<button>`; keep styling off `:host` except layout and size selectors
- [x] S2 mapping from `spectrum-css` `clearbutton/index.css` and `themes/spectrum-two.css`
- [x] `@cssprop` on the SWC class for every exposed `--swc-*` property
- [x] Forced-colors adjustments
- [x] Pass stylelint

### Accessibility

- [x] Real inner button with delegated focus
- [x] Name via `accessible-label`, development warning when missing
- [x] Enter and Space activation covered by tests

### Testing

- [x] Storybook interaction tests (`test/clear-button.test.ts`)
- [x] Playwright `clear-button.a11y.spec.ts` with `toMatchAriaSnapshot` and keyboard checks
- [x] Scoped registry test
- [x] VRT: permutations, custom properties, layout contexts

### Documentation

- [x] Per-component MDX with every section
- [x] Consumer migration guide
- [x] `@cssprop` tags match the migration guide table

### Review

- [x] Lint, tests, and build pass
- [x] Status doc updated
- [ ] Reviewer sign-off

---

## Blockers and open questions

### Design

| # | Question | Blocking? | Owner | Next action |
| --- | --- | --- | --- | --- |
| Q2 | Do the Figma hover, down, and focus fills match the Spectrum CSS values used here, and does the in-field clear button show its own focus ring? | No | Design | Provide the `S2 / Web` Clear button frame as a PNG. |
| Q3 | Is `static-color="black"` needed? | No | Design | Confirm. Spectrum CSS and 1st-gen offer `white` only. |

### Architecture and behavior

| # | Question | Blocking? | Owner | Next action |
| --- | --- | --- | --- | --- |
| Q1 | Should close button and clear button share a base (rung 3 of the reuse ladder)? Their render template, size map, and focus ring are near-identical. | No | Engineer | Decide before search (B-14) and tags (B-13) add a third consumer. This migration leaves `close-button` unchanged. |

### Scope and prerequisites

| # | Question | Blocking? | Owner | Next action |
| --- | --- | --- | --- | --- |
| Q4 | Epic number and open gen1 Jira issues | No | Engineer | Provide the epic and refresh the Open gen1 issues table. |

---

## Decision log

| ID | Decision | Source |
| --- | --- | --- |
| D1 | Extend `ButtonBase` directly. Do not extend `InfieldButtonBase`. | Search and tags need a focusable control. `InfieldButtonBase` is pointer-only (`tabindex="-1"`). |
| D2 | Drop `quiet`. | The S2 theme sets every default state background to transparent, so the attribute has no effect. One way to do each thing (`swc-gen2-api` section 3). |
| D3 | `static-color` accepts `white` only. | Spectrum CSS `clearbutton` limits the option to `white`. |
| D4 | Add a visible focus ring. | WCAG 2.4.7. Standalone use (tags) has no parent ring. Parents can neutralize the color. Spectrum CSS removes the outline in static white, so this deviates from it. |
| D5 | Inner button is `type="button"`. | Form association is out of scope and tracked separately. |
| D6 | Core class holds `staticColor` and validation. | Keeps the API in core per the base-vs-concrete guide and gives search and tags a core export to build on. |

---

## References

- [`1st-gen/packages/button/src/ClearButton.ts`](../../../../1st-gen/packages/button/src/ClearButton.ts)
- [`1st-gen/packages/clear-button/src/clear-button.css`](../../../../1st-gen/packages/clear-button/src/clear-button.css)
- [Close button migration plan](../close-button/migration-plan.md)
- [Close button component accessibility specification](../close-button/component-accessibility-specification.md)
- [Infield button migration plan](../infield-button/migration-plan.md)
- [Button migration plan](../button/migration-plan.md)
- `spectrum-css` `components/clearbutton/index.css` and `themes/spectrum-two.css`
