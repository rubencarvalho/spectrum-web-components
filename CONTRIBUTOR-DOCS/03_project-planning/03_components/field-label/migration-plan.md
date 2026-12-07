<!-- Generated breadcrumbs - DO NOT EDIT -->

[CONTRIBUTOR-DOCS](../../../README.md) / [Project planning](../../README.md) / [Components](../README.md) / Field Label / Field label migration plan

<!-- Document title (editable) -->

# Field label migration plan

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
    - [Reuse ladder](#reuse-ladder)
- [Changes overview](#changes-overview)
    - [Must ship — breaking or a11y-required](#must-ship--breaking-or-a11y-required)
    - [Additive — ships when ready, zero breakage for consumers already on gen2](#additive--ships-when-ready-zero-breakage-for-consumers-already-on-gen2)
- [gen2 API decisions](#gen2-api-decisions)
    - [Public API](#public-api)
    - [Behavioral semantics](#behavioral-semantics)
    - [Accessibility semantics notes (gen2)](#accessibility-semantics-notes-gen2)
- [Architecture: core vs SWC split](#architecture-core-vs-swc-split)
- [Migration checklist](#migration-checklist)
- [Blockers and open questions](#blockers-and-open-questions)
- [Decision log](#decision-log)
- [References](#references)

</details>

<!-- Document content (editable) -->

> **Provisional.** Planning output for backlog item B-03 (goal G-01). The Jira epic and issue list, the Figma `S2 / Web` frame, and the Spectrum CSS `spectrum-two` checkout were not available when this plan was written. The Spectrum 2 values come from `@adobe/spectrum-tokens`, the shared `form-fields.css`, and the existing 1st-gen CSS. No component accessibility specification exists for field label yet. A person must confirm the items marked **Must confirm** in the [Decision log](#decision-log).

---

## TL;DR

- `sp-field-label` becomes `swc-field-label`, the standalone visible label for a form control. It keeps `required`, `side-aligned`, `size`, `disabled`, and `for`, and renders the label text from its default slot.
- `size` now defaults to `m` and accepts `s`, `m`, `l`, and `xl`. 1st-gen has no default size, and its type scale is one step smaller than Spectrum 2. gen2 uses the same type scale as `swc-text-field` (`font-size-75`, `100`, `200`, `300`).
- The required indicator is a decorative asterisk plus the visually hidden text `(required)`. The text is part of the label's accessible name, so the requirement is never conveyed by shape or color alone.
- `for` links the label to a control in the same tree root. The label names the control and forwards a click as focus. The 1st-gen forced `:focus-visible` behavior is dropped.
- Shared code is reused, not changed: `SizedMixin`, `SpectrumElement`, `swc-ui-icon`, and the `visually-hidden.css` fragment. `LabellingMixin`, `FieldDescriptionMixin`, `renderLabel`, and `form-fields.css` do not fit a standalone label, so they are not used (see [Reuse ladder](#reuse-ladder)).

### Most blocking open questions

- None block the baseline. Q1 (localizing `(required)`) and Q2 (how a label names a gen2 field) need a person to confirm before the PR merges.

---

## 1st-gen API surface

**Source:** [`1st-gen/packages/field-label/src/FieldLabel.ts`](../../../../1st-gen/packages/field-label/src/FieldLabel.ts)

### Properties / attributes

| Property / attribute | Type                | Default     | Notes                                                                        |
| -------------------- | ------------------- | ----------- | ---------------------------------------------------------------------------- |
| `disabled`           | `boolean`           | `false`     | Reflected. Dims the label.                                                   |
| `id`                 | `string`            | generated   | A random `sp-field-label-*` id is set when none is given.                    |
| `for`                | `string`            | `undefined` | ID of the target in the same tree root. Observed with `ElementResolutionController`. |
| `required`           | `boolean`           | `false`     | Reflected. Adds an asterisk icon.                                            |
| `side-aligned`       | `'start' \| 'end'`  | `undefined` | Reflected. Places the label beside the control.                              |
| `size`               | `ElementSize`       | none        | `SizedMixin` with `noDefaultSize`.                                           |

### Methods

None are public. Internally, `manageTarget()` adds the label to the target's naming and `handleClick()` forwards focus.

### Events

None.

### Slots

| Slot      | Purpose          |
| --------- | ---------------- |
| (default) | The label text.  |

### CSS custom properties

All 1st-gen `--mod-fieldlabel-*` and `--spectrum-field-label-*` properties. They do not carry over (see [gen2 API decisions](#gen2-api-decisions)).

### Shadow DOM output (rendered HTML)

```html
<label>
    <slot></slot>
    <sp-icon-asterisk100 class="required-icon"></sp-icon-asterisk100>
</label>
```

---

## Dependencies

| Dependency                           | Use                                         |
| ------------------------------------ | ------------------------------------------- |
| `SpectrumElement`, `SizedMixin`      | Base element and `size` (core).             |
| `swc-ui-icon` (`asterisk`)           | Required indicator. Listed in `dependencies`. |
| `visually-hidden.css` (`_lit-styles`) | Hides the `(required)` text from sight only. |

The migration needs no other component to be migrated first.

---

## Open gen1 issues

Not pulled from Jira (no access in this run). **Must confirm:** a person adds the `component = "Field Label"` Jira table before the plan is final.

| Jira | Type | Status (snapshot) | Summary |
| ---- | ---- | ----------------- | ------- |
| n/a  | n/a  | n/a               | Pending Jira query. |

---

## Migration sequencing and prerequisites

### Dependency-aware recommendation

Migrate field label before the other form fields. `swc-text-field` and `swc-radio-group` already ship in gen2 and render their own in-shadow label, so they do not wait for this component. Future components (picker, combobox, checkbox groups) can pair with it.

### Reuse ladder

Following the `swc-component-families` skill, Form fields family. Read first: `swc-text-field` and the [forms strategy RFC](../../05_strategies/forms-strategy-rfc.md).

| Rung        | Item                                                                 | Decision                                                                                                                                                              |
| ----------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Reuse    | `SizedMixin`, `SpectrumElement`, `swc-ui-icon`, `visually-hidden.css` | Used as they are.                                                                                                                                                     |
| 1. Skip     | `LabellingMixin`, `FieldDescriptionMixin`, `renderLabel`             | They put a `<label for>` inside the field's own shadow root. A standalone label is the thing they name from outside, so they do not apply.                              |
| 1. Skip     | `form-fields.css`                                                    | Its rules select `.swc-FormField*` classes inside a field's grid, and its disabled rule needs a `disabled` custom state. Field label uses its own small stylesheet and the same tokens, so it stays visually aligned. |
| 1. Skip     | `resolveTrigger`                                                     | It is shaped for popover triggers and returns an inner `<button>`. A plain same-root `getElementById` is enough.                                                        |
| 4. New code | Target association in the core base class                            | No shared controller exists. The logic is about 60 lines and has one consumer. **Must confirm:** whether a second consumer (for example a future field group) should move it to a shared controller (rung 3). Not done now. |

---

## Changes overview

### Must ship — breaking or a11y-required

| #  | Change                                                                                                  | Why                                                                                   | Source                                  |
| -- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------- |
| B1 | `size` defaults to `m`, and `m` maps to `font-size-100`.                                                | Spectrum 2 type scale, and parity with `swc-text-field`.                              | `form-fields.css`, text-field           |
| B2 | Required state is conveyed in text: an `aria-hidden` asterisk plus hidden `(required)`.                  | Required state must not rely on shape or color alone (WCAG 1.4.1).                    | Acceptance criteria, React Spectrum S2  |
| B3 | `--mod-fieldlabel-*` and `--spectrum-field-label-*` are replaced by a small `--swc-field-label-*` set.   | The gen2 styling API prefix.                                                          | `swc-gen2-api`                          |
| B4 | The forced focus-visible ring on click-to-focus is removed.                                             | A native `<label>` does not force a ring. The target keeps its own focus-visible logic. | Platform behavior                       |
| B5 | Invalid `size` and `side-aligned` values warn in development.                                           | Shared validation convention.                                                         | `17_debug-validation.md`                |

### Additive — ships when ready, zero breakage for consumers already on gen2

| #  | Change                                           | Status                                                                                       |
| -- | ------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| A1 | `static-color` (`white`, `black`)                | Deferred. It is new in Spectrum 2 CSS but outside the four properties in scope for B-03.     |

---

## gen2 API decisions

### Public API

| Member           | Kind      | Type / values                  | Default     | Notes                                                                  |
| ---------------- | --------- | ------------------------------ | ----------- | ---------------------------------------------------------------------- |
| `required`       | attribute | `boolean`, reflected           | `false`     | Shows the asterisk and the hidden `(required)` text.                    |
| `side-aligned`   | attribute | `'start' \| 'end'`, reflected  | `undefined` | Unset means the label sits above the control.                           |
| `size`           | attribute | `'s' \| 'm' \| 'l' \| 'xl'`    | `m`         | `SizedMixin`.                                                           |
| `disabled`       | attribute | `boolean`, reflected           | `false`     | Dims the label and stops click-to-focus.                                |
| `for`            | attribute | `string`                       | `undefined` | ID of the control in the same tree root.                                |
| (default slot)   | slot      | text                           | none        | The label text.                                                         |

`--swc-*` properties (set in the SWC class with `@cssprop`): `--swc-field-label-color`, `--swc-field-label-font-size`, `--swc-field-label-required-gap`, `--swc-field-label-side-gap`. Each one changes by size, disabled state, side alignment, or forced colors.

### Behavioral semantics

- The label generates an `id` only when `for` is set and the label has none, because it needs an `id` to name the target. A label that a field references with `accessible-labelledby` takes an author-set `id`.
- A click on the label focuses the target, unless the label is `disabled` or the click was `defaultPrevented`. It does not click the target, so a checkbox needs a native `<label>` if toggling is wanted.
- The target is found again when the tree root changes (child added or removed, or an `id` attribute changes) while `for` is set.

### Accessibility semantics notes (gen2)

- The host has no role. The label text names the control through `aria-labelledby` pointing at the label's `id`. The name is computed from the label's flat-tree text, so it includes the hidden `(required)`.
- Naming a target: if the target exposes an `accessibleLabelledby` property (a gen2 form field), the label's `id` is merged into it. Otherwise the `id` is merged into the target's `aria-labelledby` attribute. Existing ids are kept. The `id` is removed again when `for` changes or the label disconnects.
- A label with no `for` is standalone text. It is the form for a label placed in a field's `label` slot, which needs no `for`.
- Disabled is visual only. Contrast of the dimmed label follows the Spectrum disabled token, which WCAG exempts for disabled controls.
- Forced colors: the disabled label uses `GrayText`.
- Keyboard: the label is not focusable and adds no tab stop.

---

## Architecture: core vs SWC split

| Concern                                              | Layer                                              |
| ---------------------------------------------------- | -------------------------------------------------- |
| `required`, `side-aligned`, `size`, `disabled`, `for` | Core `FieldLabel.base.ts`                          |
| Types and constant arrays                            | Core `FieldLabel.types.ts`                         |
| Target resolution, naming, click-to-focus, validation | Core `FieldLabel.base.ts`                          |
| `render()`, styles, tag name, `dependencies`         | SWC `FieldLabel.ts`, `field-label.css`             |
| Registration                                         | SWC `swc-field-label.ts`                           |

---

## Migration checklist

- [x] Phase 1: plan (this document)
- [x] Phase 2: scaffold core and SWC files, wire core `package.json` exports, add a changeset
- [x] Phase 3: types and base class, with `validateEnum`
- [x] Phase 4: association, click-to-focus, required text, disabled state
- [x] Phase 5: CSS, `@cssprop` tags, stories
- [x] Phase 6: Vitest play functions, Playwright a11y spec, VRT stories
- [x] Phase 7: `field-label.mdx` and `migration-guide.mdx`
- [ ] Phase 8: lint, tests, Storybook check, status table, PR

---

## Blockers and open questions

| #  | Question                                                                                                                                      | Blocking? | Owner  |
| -- | --------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------ |
| Q1 | The `(required)` text is hardcoded English, like `swc-text-field` and `swc-radio-group`. How will it be localized?                            | No        | Person |
| Q2 | Is it right for a label to write to another element's `accessibleLabelledby` or `aria-labelledby`? A consumer who re-sets the property replaces the label's id. | No        | Person |
| Q3 | Should `(required)` be in the accessible name when the control already sets `aria-required`? Some screen readers announce both.                | No        | Person |
| Q4 | The acceptance criteria say `for`/slotted control. Is "slotted" the label inside a field's `label` slot (no `for`)?                            | No        | Person |
| Q5 | Should `static-color` ship in this migration?                                                                                                 | No        | Person |

---

## Decision log

| Id | Decision                                                                                                                         | Status          |
| -- | -------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| Q1 | Hardcode `(required)` to match the two shipped fields. Do not add a new i18n API in this migration.                              | Must confirm    |
| Q2 | Keep the 1st-gen behavior (label names its `for` target). Prefer `accessibleLabelledby` for gen2 fields, `aria-labelledby` for others. | Must confirm    |
| Q3 | Include `(required)` in the name. Duplicate announcement is a smaller risk than a silent requirement.                             | Must confirm    |
| Q4 | Treat "slotted control" as the standalone label placed in a field's `label` slot. Now verified with `swc-text-field`: a Vitest step checks click-to-focus and a Playwright test checks the name `Full name (required)`. | Must confirm    |
| Q5 | Defer `static-color` (A1).                                                                                                       | Must confirm    |
| D1 | No reuse of `form-fields.css`. A shared fragment is not needed with one consumer.                                                | Settled (rung 1) |
| D2 | No shared controller for target association yet.                                                                                  | Settled (rung 4) |
| R1 | Review round 1 fixes: the label waits for a not-yet-defined field, removes only the id it added, picks a generated id that is free in the root, ignores a disconnected label, and moves focus after the click event so an ancestor can cancel it. The word joiner sits in its own `aria-hidden` span, so the name is exactly `Label (required)`. | Settled |
| R2 | Not done: reuse of `renderFieldLabel`, because it renders an in-shadow `<label>` and a named slot for a field that owns its label. One shared `MutationObserver` per root is deferred until a second consumer needs it. | Deferred |
| R3 | Review round 2 fixes: token ownership uses token membership, not string equality. A removed label `id` is generated again. The wait for an undefined field is cancelled when the label disconnects, so the label is not kept alive. (`WeakRef` is not in the ES2018 target of the repository.) Focus does not move after a click on an interactive element in the label, or when a listener moved focus first. The Disabled story pairs each label with a disabled control. `box-sizing: border-box` is back on `:host`. | Settled |
| R4 | Not done in round 2: a field in a scoped custom element registry is not awaited, because the wait uses the global registry. Dev-only `LabellingMixin` warnings can show on first render when the field comes before the label in the DOM. Visual rules stay on `:host`, because the label has no inner wrapper to carry them. `focus()` stays in a `setTimeout` so an ancestor can cancel it. The `ariaLabelledByElements` overwrite is fixed in R6. | Deferred |
| R5 | Review round 3 fixes: the click guard reads the composed path up to the label, so a control inside the shadow root of a slotted element counts as interactive. `[contenteditable]` counts as interactive. The "focus moved" check uses `getActiveElement()`, so it sees a move between two controls in one shadow root. Not done: `converter: stringAttribute` for `for` and `side-aligned` (the helper takes a default value, and these properties default to `undefined`); a custom property test (the VRT files cover them); an id check when a label moves to another root (see R4); `--swc-field-label-color` while disabled (the disabled color is a state color and is not meant to be overridden). | Settled |
| R6 | Review round 4. Rejected: an explicit `swc` package export. `gen2/packages/swc/package.json` exports `./components/*` and `./components/*.js` by wildcard, and `import.meta.resolve` finds `components/field-label/swc-field-label.js` in `dist`, as it does for `swc-badge.js`. Fixed: a control with `ariaLabelledByElements` keeps its references, and the label removes only its own entry. The click target is fixed at click time, and focus is cancelled if the label is disabled, disconnected, or retargeted before the timer runs. `:host([hidden])` now comes after the side-aligned rule. The label in a field's `label` slot has a story, a Vitest step and a Playwright name test. | Settled |

---

## References

- 1st-gen source: [`1st-gen/packages/field-label`](../../../../1st-gen/packages/field-label)
- [Rendering and styling analysis](./rendering-and-styling-migration-analysis.md)
- [Forms strategy RFC](../../05_strategies/forms-strategy-rfc.md)
- `swc-text-field`: `gen2/packages/swc/components/text-field`
- Tokens: `@adobe/spectrum-tokens` `field-label.json`
- React Spectrum S2 `Field.tsx` (necessity indicator and naming)
- Backlog item B-03 in `docs/BACKLOG.md` (read only)
