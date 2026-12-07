<!-- Generated breadcrumbs - DO NOT EDIT -->

[CONTRIBUTOR-DOCS](../../../README.md) / [Project planning](../../README.md) / [Components](../README.md) / Help Text / Help text migration plan

<!-- Document title (editable) -->

# Help text migration plan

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

> **Epic SWC-####** · Planning output. Must be reviewed before implementation begins.
>
> The Epic number was not provided and is still a placeholder. See Q4.
>
> This plan should provide recommendations, not just observations. Call out inconsistencies, propose better API or naming paths where appropriate, and make unresolved tradeoffs explicit for reviewers.

---

## TL;DR

- Family: Form fields. `swc-help-text` is a standalone, non-interactive text block for a hint or a negative validation message. Fields that migrated earlier (`swc-text-field`) render their own description and error text in-shadow through `FieldDescriptionMixin`, so they do not depend on this element.
- Must ship: `variant` (`neutral`, `negative`), `size` (`s`, `m`, `l`, `xl`), `icon`, and `disabled`, with S2 tokens for light, dark, CJK, and forced colors.
- Breaking changes proposed: drop the `ManageHelpText` mixin and its `help-text` and `negative-help-text` slots in favor of the field-owned `description` and `error-text` slots (already shipped by `text-field`), swap the validation icon from Alert to AlertTriangle, and drop all `--mod-*` and `--spectrum-*` overrides.
- The negative variant never relies on color alone: the message text carries the meaning, the optional icon is decorative, and a dev-mode accessibility warning fires for a negative help text without an icon (Q1).
- Reuse ladder: `SizedMixin`, `SpectrumElement`, `validateEnum`, `warnIf`, and `swc-icon` are reused (rung 1). `form-fields.css` and `FieldDescriptionMixin` are not applicable to a standalone element (D2, D3), and no new shared primitive is proposed.
- Not available while drafting: the Figma `S2 / Web` PNG, a component accessibility specification, the Jira list of open gen1 issues, and the Epic number. These are tracked as open questions and are not guessed.

### Most blocking open questions

- Q1 in [Design](#design): should `icon` stay opt-in (recommended, matches 1st-gen and React Spectrum `showErrorIcon`), or should the negative variant always render the icon? A person must confirm.
- Q3 in [Design](#design): the Figma `S2 / Web` PNG is missing, so the visual matrix is inferred from Spectrum CSS and React Spectrum S2.
- Q4 in [Scope and prerequisites](#scope-and-prerequisites): the Epic number and the component accessibility specification are missing.

---

## 1st-gen API surface

**Source:** [`1st-gen/packages/help-text/src/HelpText.ts`](../../../../1st-gen/packages/help-text/src/HelpText.ts)
**Custom element tag:** `sp-help-text`

### Properties / attributes

| Property   | Type                      | Default     | Attribute  | Notes                                                                                                                      |
| ---------- | ------------------------- | ----------- | ---------- | -------------------------------------------------------------------------------------------------------------------------- |
| `icon`     | `boolean`                 | `false`     | `icon`     | Reflected. Shows the alert icon, only when `variant="negative"`.                                                           |
| `variant`  | `'neutral' \| 'negative'` | `'neutral'` | `variant`  | Reflected.                                                                                                                 |
| `size`     | `'s' \| 'm' \| 'l' \| 'xl'` | none      | `size`     | From `SizedMixin` with `noDefaultSize`. A parent field supplies the size.                                                  |
| `disabled` | none (CSS only)           | n/a         | `disabled` | Not declared on the class. The stylesheet matches `:host([disabled])` and the README documents the attribute.              |

### Methods

None.

### Events

None.

### Slots

| Slot    | Content   | Notes                                       |
| ------- | --------- | ------------------------------------------- |
| default | Help text | Rendered inside `.text`, next to the icon.  |

### CSS custom properties

Spectrum CSS `--mod-helptext-*` modifiers and `--spectrum-helptext-*` properties. This full modifier surface will not be carried forward to gen2.

### Shadow DOM output (rendered HTML)

```html
<!-- icon is shown only when variant="negative" and icon is set -->
<sp-icon-alert class="icon"></sp-icon-alert>
<div class="text"><slot></slot></div>
```

The same package also exports `ManageHelpText`, `HelpTextManager`, and `HelpTextManagedElement`. A field adopts the mixin to link slotted `sp-help-text` elements in the `help-text` and `negative-help-text` slots to its input. This plan does not carry them forward (B2).

---

## Dependencies

| Package                                   | Role                                                                    |
| ----------------------------------------- | ----------------------------------------------------------------------- |
| `@spectrum-web-components/base`           | `SpectrumElement`, Lit re-exports.                                      |
| `@spectrum-web-components/shared`         | `SizedMixin`.                                                           |
| `@spectrum-web-components/icons-workflow` | `sp-icon-alert`.                                                        |

gen2 equivalents already exist: `SpectrumElement`, `SizedMixin`, `swc-icon`, and `Icon_AlertTriangle` from `@adobe/spectrum-wc-icons`.

---

## Open gen1 issues

Jira could not be queried while drafting, so this table is empty and not a statement that no issues exist.

| Jira | Type | Status (snapshot) | Summary |
| ---- | ---- | ----------------- | ------- |

## Migration sequencing and prerequisites

### Dependency-aware recommendation

Proceed independently. Every dependency is already migrated (`icon`, `SizedMixin`). No other migrated component depends on `swc-help-text`.

### Related components and ordering notes

- `text-field` and `radio-group` render their own description and error text in-shadow. They neither use nor need `swc-help-text`.
- `field-label` (B-03) and `field-group` (B-05) are migrating in parallel. `field-group` may place a `swc-help-text` with `icon` below its items, which is why 1st-gen made `icon` opt-in. This plan does not change those folders.
- `form-fields.css` is keyed on `.swc-FormField*` classes emitted by the field mixins and on `:host(:state(disabled))`, so it does not apply to a standalone element. Its size and token choices are mirrored, not imported (D3).

### User confirmation needed

- Q1: opt-in `icon` versus always-on icon for the negative variant.
- Q2: whether `swc-help-text` may be consumed through a future shared field slot contract, or stays standalone.

---

## Changes overview

> **Priority framing:**
>
> - **Must ship** items define the in-scope work required for this migration.
> - **Additive** items are deferred or out of scope.
> - **Accessibility is non-negotiable.**

### Must ship — breaking or a11y-required

#### API and naming

| #      | What changes                    | 1st-gen behavior                                                              | gen2 behavior                                                                                        | Consumer migration path                                                                   |
| ------ | ------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **B1** | Tag and import path             | `sp-help-text`                                                                | `swc-help-text` from `@adobe/spectrum-wc/components/help-text/swc-help-text.js`                      | Rename the tag and the import.                                                            |
| **B2** | Field slot manager removed (Q2) | `ManageHelpText` links `slot="help-text"` and `slot="negative-help-text"`     | Not carried over. Fields own `slot="description"` and `slot="error-text"` through `FieldDescriptionMixin` | Move the message into the field's `description` or `error-text` slot, or link a standalone `swc-help-text` with `accessible-describedby`. |
| **B3** | `size` default                  | No default. The parent supplies the size.                                     | Defaults to `m`, reflected.                                                                          | Set `size` to match the field's size.                                                     |
| **B4** | `disabled` is a declared property | CSS-only attribute                                                          | Reflected boolean property                                                                           | None.                                                                                     |

#### Styling and visuals

| #      | What changes          | 1st-gen behavior                         | gen2 behavior                                                    | Consumer migration path                           |
| ------ | --------------------- | ---------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------- |
| **B5** | Styling API           | `--mod-helptext-*`                       | A small `--swc-help-text-*` set                                  | Replace overrides with the `--swc-*` equivalents. |
| **B6** | Validation icon       | `sp-icon-alert` (circle with exclamation) | `Icon_AlertTriangle` through `swc-icon`                          | None. Visual change only.                         |

#### Accessibility and behavior

| #      | What changes                  | 1st-gen behavior                                  | gen2 behavior                                                                                                    | Consumer migration path |
| ------ | ----------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------- |
| **B7** | Icon is decorative            | Icon rendered without hiding it from AT           | `aria-hidden="true"`. The text carries the meaning. A negative help text without `icon` warns in dev mode (Q1).  | None.                   |
| **B8** | Disabled does not affect name | Color change only                                 | Same. No `aria-disabled`, because the element has no role and the text must stay readable to AT.                 | None.                   |

### Additive — ships when ready, zero breakage for consumers already on gen2

| #      | What is added                                           | Notes                                                                    |
| ------ | ------------------------------------------------------- | ------------------------------------------------------------------------ |
| **A1** | Automatic size propagation from a parent field          | Needs a field-to-child contract. Defer to the field migrations (Q2).     |
| **A2** | Dev warning when `disabled` text is the only message    | Revisit with the accessibility specification.                            |

---

## gen2 API decisions

### Public API

#### Properties / attributes (gen2)

| Property   | Type                        | Default     | Attribute  | Notes                                                                                         |
| ---------- | --------------------------- | ----------- | ---------- | --------------------------------------------------------------------------------------------- |
| `variant`  | `'neutral' \| 'negative'`   | `'neutral'` | `variant`  | **Confirmed.** Reflected. Invalid values warn in dev mode and render as neutral.              |
| `size`     | `'s' \| 'm' \| 'l' \| 'xl'` | `'m'`       | `size`     | **Confirmed.** From `SizedMixin`.                                                             |
| `icon`     | `boolean`                   | `false`     | `icon`     | **Provisional (Q1).** Reflected. Shown only for `variant="negative"`.                         |
| `disabled` | `boolean`                   | `false`     | `disabled` | **Confirmed.** Reflected. Visual only (D4).                                                   |

#### Visual matrix (gen2)

Provisional until the Figma PNG arrives (Q3).

| State                  | Text color token                          | Icon color token                         |
| ---------------------- | ----------------------------------------- | ---------------------------------------- |
| `neutral`              | `neutral-subdued-content-color-default`   | not shown                                |
| `negative`             | `negative-content-color-default`          | `negative-content-color-default`         |
| `disabled`             | `disabled-content-color`                  | `disabled-content-color`                 |

Forced colors use `CanvasText`, and `GrayText` when disabled.

#### Slots (gen2)

| Slot    | Content   | Notes           |
| ------- | --------- | --------------- |
| default | Help text | **Confirmed.**  |

#### CSS custom properties (gen2)

No `--mod-*` properties are exposed. Exposed `--swc-*` properties follow the "changes by variant, state, CJK, or forced colors" rule: `--swc-help-text-content-color` (variant, disabled, forced colors), `--swc-help-text-font-size`, `--swc-help-text-line-height` (size and CJK), `--swc-help-text-min-block-size`, and `--swc-help-text-text-to-visual` (size). Each is documented with `@cssprop` on the SWC class.

### Behavioral semantics

- No events, no focus, no keyboard behavior. The element is static text.
- The icon renders only when `variant="negative"` and `icon` is set.
- `disabled` changes color only and does not change the accessibility tree.

### Accessibility semantics notes (gen2)

- The host has no role. Text is reachable by browse mode and by `accessible-describedby` from a field.
- The negative state is conveyed by text, and by the icon when `icon` is set. Color is never the only cue. A dev-mode accessibility warning fires for `variant="negative"` without `icon`, so an author who relies on the color alone gets told.
- No live region is added. A field owns announcement timing, as `FieldDescriptionMixin` does for `error-text`.
- Disabled text is exempt from the WCAG contrast requirement (1.4.3), but is still exposed to AT.
- A component accessibility specification does not exist for help text. Q4 tracks it.

---

## Architecture: core vs SWC split

> The 1st-gen component is a **reference only** — gen2 is built independently.

| Layer    | Path                                      | Contains                                                                                                                                       |
| -------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Core** | `gen2/packages/core/components/help-text/` | `HelpText.base.ts`, `HelpText.types.ts`, `index.ts`: `variant`, `size`, `icon`, `disabled`, and validation. No rendering.                     |
| **SWC**  | `gen2/packages/swc/components/help-text/`  | `HelpText.ts`, `help-text.css`, `swc-help-text.ts`, `index.ts`, stories, tests, MDX, and the migration guide.                                  |

SWC renders the decorative `swc-icon` (with `Icon_AlertTriangle`) and the default slot. `Icon` is listed in `dependencies`.

Reuse ladder:

1. Reuse: `SpectrumElement`, `SizedMixin`, `validateEnum`, `warnIf`, `swc-icon`, and the `Icon_AlertTriangle` function.
2. Extend: not needed.
3. Abstract: none. `FieldDescriptionMixin` renders description text inside a field's shadow root, so a standalone element has nothing to share with it. Sharing styles with `form-fields.css` would couple an element with no field wrapper to field-only class names, so it is not done.
4. New code: only the element itself.

No new shared primitive is added.

---

## Migration checklist

### Preparation (this ticket)

- [x] 1st-gen API surface documented
- [x] Dependencies identified
- [x] Breaking changes documented
- [x] gen2 API decisions drafted
- [ ] Plan reviewed by at least one other engineer

### Setup

- [x] Create `gen2/packages/core/components/help-text/`
- [x] Create `gen2/packages/swc/components/help-text/`
- [x] Wire exports in both `package.json` files (core needs explicit entries; swc uses wildcard exports)

### API

- [x] `HelpText.types.ts`: `HELP_TEXT_VALID_VARIANTS` and `HELP_TEXT_VALID_SIZES`
- [x] `HelpText.base.ts`: `variant`, `size`, `icon`, `disabled`, and dev validation
- [x] `HelpText.ts`: `@element`, `@since`, `@example`, and `@cssprop` JSDoc
- [ ] Confirm `icon` semantics (Q1)

### Styling

- [x] Port Spectrum CSS `spectrum-two` `components/helptext/index.css` into `help-text.css` with `token()` calls
- [x] CJK line height and forced colors
- [x] `@cssprop` for every exposed `--swc-*` property
- [x] Pass stylelint

### Accessibility

- [x] Icon is `aria-hidden`
- [x] Works with a field's `accessible-describedby`
- [x] Dev-mode warning for a negative help text without an icon

### Testing

- [x] Port the 1st-gen tests that still apply
- [x] Add Playwright `help-text.a11y.spec.ts` with `toMatchAriaSnapshot`
- [x] Play functions for defaults, variants, sizes, icon, disabled, validation warning, and `accessible-describedby`
- [x] VRT for variants, sizes, disabled, text wrapping, and `LayoutContexts`

### Documentation

- [x] JSDoc on all public properties, slots, and CSS custom properties
- [x] Stories and per-component `help-text.mdx`
- [x] `migration-guide.mdx` covers B1 to B8

### Review

- [x] `yarn lint`, `yarn lint:css`, and Prettier pass
- [x] Status table in workstream doc updated
- [ ] PR created with description referencing the Epic (Q4)
- [ ] Peer engineer sign-off

---

## Blockers and open questions

### Design

| #      | Item                                                                                                                                                                                                                                                       | Blocking? | Status                                                               | Owner                           |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------- | ------------------------------- |
| **Q1** | Keep `icon` opt-in (1st-gen, and React Spectrum `showErrorIcon`), with a dev-mode accessibility warning when `variant="negative"` has no icon? Or always render the icon for the negative variant and make `icon` a no-op? Recommend opt-in plus warning. | Yes       | Open. Implemented provisionally as opt-in plus warning.              | Design + accessibility reviewer |
| **Q3** | Figma `S2 / Web` PNG for the Component frame with variants was not provided. The visual matrix is inferred from Spectrum CSS and React Spectrum S2.                                                                                                         | Yes       | Open. Send the PNG to validate the matrix.                           | Design + implementation         |

### Architecture and behavior

| #      | Item                                                                                                                                                                       | Blocking? | Status                                                            | Owner                 |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------- | --------------------- |
| **Q2** | Should fields propagate `size` and `disabled` to a slotted `swc-help-text`, or stay standalone? Recommend standalone now. A propagation contract is a new shared primitive. | No        | Open. Provisional: standalone. Needs a person before any contract. | Architecture reviewer |

### Scope and prerequisites

| #      | Item                                                                                                                   | Blocking? | Status                                                    | Owner        |
| ------ | ---------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------- | ------------ |
| **Q4** | Epic number and the component accessibility specification are missing. The specification belongs to a separate workstream. | Yes       | Open. Provide both, or confirm to proceed provisionally.  | Ticket owner |
| **Q5** | Jira open gen1 issues for the Help Text component could not be fetched. Re-run the query and fill the table.             | No        | Open.                                                     | Ticket owner |

---

## Decision log

| Ref | Decision                                                                           | Rationale / context                                                                                                                       |
| --- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | No role and no live region on the host.                                            | The element is static text. A field owns announcement timing.                                                                             |
| D2  | `FieldDescriptionMixin` is not used.                                               | It renders description text inside a field's shadow root. A standalone element has no field to own.                                       |
| D3  | `form-fields.css` is not imported. Its size and icon-color choices are mirrored.   | It is keyed on `.swc-FormField*` classes and `:host(:state(disabled))`.                                                                   |
| D4  | `disabled` is a reflected boolean without `DisabledMixin`.                         | `DisabledMixin` sets `aria-disabled` and handles interaction. The element is not interactive and its text must stay exposed to AT.        |
| D5  | `size` defaults to `m`.                                                            | React Spectrum S2 defaults to `M`. gen2 has no parent that supplies the size, unlike 1st-gen.                                              |
| D6  | Icon is `Icon_AlertTriangle`.                                                      | Spectrum 2 swapped the validation icon from Alert. `text-field` uses the same icon.                                                       |
| D7  | The icon gap uses the `base-gap-*` tokens, and the text and icon offsets are derived with `calc()` from the minimum block size. | The token library has no `text-to-visual-*`, `component-top-to-text-*`, or `help-text-top-to-workflow-icon-*` tokens. `status-light` also uses `base-gap-*` for its gap. |

---

## References

- [Washing machine workflow](../../02_workstreams/02_gen2-component-migration/02_step-by-step/01_washing-machine-workflow.md)
- [gen2 migration status table](../../02_workstreams/02_gen2-component-migration/01_status.md)
- Component accessibility specification: TODO (does not exist yet)
- [Rendering and styling migration analysis](./rendering-and-styling-migration-analysis.md)
- [Forms strategy RFC, section 3.3](../../05_strategies/forms-strategy-rfc.md#33-idref-strategy-label-help-text-and-errors)
- [CSS style guide — Component Custom Property Exposure](../../../../CONTRIBUTOR-DOCS/02_style-guide/01_css/02_custom-properties.md#component-custom-property-exposure)
- [1st-gen source](../../../../1st-gen/packages/help-text/src/HelpText.ts)
- [1st-gen tests](../../../../1st-gen/packages/help-text/test/help-text.test.ts)
- [1st-gen README](../../../../1st-gen/packages/help-text/README.md)
- [React Spectrum S2 `Field.tsx` (`HelpText`)](https://github.com/adobe/react-spectrum/blob/main/packages/@react-spectrum/s2/src/Field.tsx)
- [Spectrum CSS `spectrum-two`: `components/helptext/index.css`](https://github.com/adobe/spectrum-css/blob/spectrum-two/components/helptext/index.css)
- [Alert banner migration plan](../alert-banner/migration-plan.md)
- Epic: SWC-#### - Help text epic (number not provided)
