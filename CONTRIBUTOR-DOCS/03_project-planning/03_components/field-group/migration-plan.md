<!-- Generated breadcrumbs - DO NOT EDIT -->

[CONTRIBUTOR-DOCS](../../../README.md) / [Project planning](../../README.md) / [Components](../README.md) / Field Group / Field group migration plan

<!-- Document title (editable) -->

# Field group migration plan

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

> **Epic SWC-239** · Planning output. Must be reviewed before implementation begins.
>
> Every decision marked **Inferred** below awaits sign-off from a person. Nothing here adds a shared primitive.

---

## TL;DR

- `swc-field-group` is a non-form-associated layout wrapper. It lays out a set of fields (checkboxes, radios, text fields) vertically or horizontally, names them as one `role="group"`, and shows group-level description or error text.
- It composes `SizedMixin`, `FieldDescriptionMixin`, and `LabellingMixin`, and reuses `form-fields.css`. It adds no new shared controller, mixin, directive, or stylesheet, and it does not use `FocusgroupNavigationController` (a group has no roving focus).
- Breaking changes: the `horizontal` and `vertical` booleans become one `orientation` property (B1), `label` becomes `accessible-label` (B2), and the `help-text` and `negative-help-text` slots become `description` and `error-text` (B3).
- `invalid` stays a boolean. It shows an error icon plus the `error-text` slot, so the state is never conveyed by color alone (B4). `aria-invalid` is not set, because it is not allowed on `role="group"`.
- Tension to confirm: the checkbox group research concluded that a generic field group is not needed, and the radio group plan said field group is not a base class for radio group. This plan delivers the requested wrapper and keeps it independent of both (Q1).
- A visible `label` slot, `label-position`, and size propagation to slotted items are deferred (A1 to A3) because each would copy logic that belongs in a shared primitive. Adding a shared primitive needs a person.

### Most blocking open questions

- Q1 in [Scope and prerequisites](#scope-and-prerequisites): whether to ship a generic `swc-field-group` at all, given the checkbox group direction.
- Q2 in [Design](#design): `orientation` plus `invalid`, or the `field-status` convention used by radio group and text field.

---

## 1st-gen API surface

**Source:** [`1st-gen/packages/field-group/src/FieldGroup.ts`](../../../../1st-gen/packages/field-group/src/FieldGroup.ts)
**Version:** `@spectrum-web-components/field-group@1.12.6`
**Custom element tag:** `sp-field-group`

### Properties / attributes

| Property     | Type      | Default | Attribute    | Notes                                                                    |
| ------------ | --------- | ------- | ------------ | ------------------------------------------------------------------------ |
| `horizontal` | `boolean` | `false` | `horizontal` | Reflected. Lays items out in a row.                                      |
| `vertical`   | `boolean` | `false` | `vertical`   | Reflected. Columns are already the default, so it only restates it.      |
| `invalid`    | `boolean` | `false` | `invalid`    | Reflected. Swaps `help-text` for `negative-help-text`.                   |
| `label`      | `string`  | `''`    | `label`      | Sets `aria-label` on the host.                                           |

### Methods

None.

### Events

None.

### Slots

| Slot                 | Content            | Notes                                              |
| -------------------- | ------------------ | -------------------------------------------------- |
| default              | The grouped fields | Rendered inside `div.group[role=presentation]`.    |
| `help-text`          | `sp-help-text`     | Shown while valid.                                 |
| `negative-help-text` | `sp-help-text`     | Shown while `invalid`.                             |

### CSS custom properties

The only styling hook is `--mod-fieldgroup-margin` (item gap, default from the Spectrum group margin token). This full modifier surface will not be carried forward to gen2.

### Shadow DOM output (rendered HTML)

```html
<div class="group" role="presentation">
  <slot></slot>
</div>
<slot name="help-text"></slot>
<slot name="negative-help-text"></slot>
```

The host gets `role="group"` unless the consumer already set a role.

---

## Dependencies

| Package                                | Version  | Role                                                    |
| -------------------------------------- | -------- | ------------------------------------------------------- |
| `@spectrum-web-components/base`        | `1.12.6` | `SpectrumElement` and decorators.                       |
| `@spectrum-web-components/help-text`   | `1.12.6` | `ManageHelpText` mixin and the slotted help text items. |

---

## Open gen1 issues

The Jira query for this table timed out during drafting. Refresh it before review.

| Jira | Type | Status (snapshot) | Summary |
| ---- | ---- | ----------------- | ------- |
| n/a  | n/a  | not loaded        | Jira lookup unavailable at drafting time. |

## Migration sequencing and prerequisites

### Dependency-aware recommendation

Proceed independently. `swc-field-group` needs no other unmigrated component. Its examples use migrated `swc-text-field` and `swc-radio-group`, and native checkbox inputs until `swc-checkbox` exists.

### Related components and ordering notes

- **Radio group** is already migrated (`gen2/packages/*/components/radio-group/`). In 1st-gen it extends `sp-field-group`. In gen2 it composes the same three mixins and does not extend field group. This migration does not touch it.
- **Checkbox and checkbox group** are not migrated. The checkbox group accessibility specification describes a dedicated `swc-checkbox-group` with a fixed `group` role. Nothing here builds it or duplicates its logic.
- **Field label and help text** (B-03, B-04) migrate in parallel. Field group does not depend on them: it names itself through `LabellingMixin` and renders description through `FieldDescriptionMixin`.

### User confirmation needed

- Q1 (ship a generic wrapper) and Q2 (`orientation` plus `invalid`) need a person to confirm before merge.
- A1 to A3 would each need a shared primitive or a copy of radio group's label wiring. A person must approve that before anyone builds them.

---

## Changes overview

### Must ship — breaking or a11y-required

#### API and naming

| #      | What changes                       | 1st-gen behavior                                  | gen2 behavior                                                                          | Consumer migration path                                                                                |
| ------ | ---------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **B1** | `horizontal` and `vertical` become `orientation` | Two booleans that can contradict each other. | One reflected `orientation` property: `vertical` (default) or `horizontal`. | Replace `horizontal` with `orientation="horizontal"`. Drop `vertical`, which is the default. |
| **B2** | `label` becomes `accessible-label` | `label` sets `aria-label` on the host.            | `accessible-label` and `accessible-labelledby` name the inner `role="group"` element.  | Rename `label` to `accessible-label`, or point `accessible-labelledby` at a visible label.             |
| **B3** | Slots renamed                      | `help-text` and `negative-help-text` hold `sp-help-text`. | `description` and `error-text` hold plain content. The mixin shows `error-text` while `invalid`. | Move content to `slot="description"` and `slot="error-text"`. Remove `sp-help-text` wrappers.   |

Source for B1 to B3: radio group (`RADIO_GROUP_ORIENTATIONS`, slot names), `swc-component-families` forms conventions, and the `swc-gen2-api` simplicity review (two contradictory booleans are flagged).

#### Styling and visuals

| #      | What changes                      | 1st-gen behavior                         | gen2 behavior                                                                                | Consumer migration path                                                               |
| ------ | --------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **B5** | `size` and group gap tokens       | One fixed gap, `--mod-fieldgroup-margin`. | `size` (`s`, `m`, `l`, `xl`) sets item gap, description font, and error font. Gaps use `group-gap-*-spacious` tokens. | Set `size`. Override spacing with the documented `--swc-field-group-*` properties. |

#### Accessibility and behavior

| #      | What changes                         | 1st-gen behavior                                       | gen2 behavior                                                                                                         | Consumer migration path                                                                        |
| ------ | ------------------------------------ | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **B4** | `invalid` is conveyed beyond color   | Swaps help text; no icon.                              | Shows an error icon and the `error-text`, which is also referenced by `aria-describedby`. Dev warning if there is no `error-text`. | Provide `slot="error-text"` content whenever `invalid` is set.                                 |
| **B6** | Role on a rendered inner element     | Role on the host.                                      | `role="group"` on a rendered inner element, as radio group does. Name and description wire onto it.                   | None for markup. Do not set `role` or `aria-*` on the host.                                    |

### Additive — ships when ready, zero breakage for consumers already on gen2

| #      | What is added                                  | Notes                                                                                                                                                  |
| ------ | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **A1** | Visible `label` slot                           | Radio group wires its slotted label with a local `LABEL_ID` fix in `updated()`. Copying it duplicates logic that is a candidate shared primitive. Needs a person to decide where it lives. |
| **A2** | `label-position` (`top`, `side`)               | Depends on A1.                                                                                                                                         |
| **A3** | `size` propagation to slotted items            | Needs `SlotAttributePropagationController` wiring and a decision on which items accept `size`. Until then set `size` on each item.                     |
| **A4** | `field-status` (`disabled`, `invalid`, `readonly`) | Would align with radio group and text field. A disabled group needs `:state(disabled)` and cascade rules that field group does not own.             |

---

## gen2 API decisions

Confirmed items are marked; open items are tracked in [Blockers and open questions](#blockers-and-open-questions).

### Public API

#### Properties / attributes (gen2)

| Property              | Type                         | Default      | Attribute              | Notes                                                                                                     |
| --------------------- | ---------------------------- | ------------ | ---------------------- | --------------------------------------------------------------------------------------------------------- |
| `orientation`         | `'horizontal' \| 'vertical'` | `'vertical'` | `orientation`          | **Inferred.** Reflected. Validated in development.                                                        |
| `invalid`             | `boolean`                    | `false`      | `invalid`              | **Inferred** (Q2). Reflected. Read by `FieldDescriptionMixin`.                                            |
| `size`                | `'s' \| 'm' \| 'l' \| 'xl'`  | `'m'`        | `size`                 | **Confirmed.** From `SizedMixin`.                                                                         |
| `accessibleLabel`     | `string`                     | `''`         | `accessible-label`     | **Confirmed.** From `LabellingMixin`.                                                                     |
| `accessibleLabelledby`| `string`                     | `undefined`  | `accessible-labelledby`| **Confirmed.** From `LabellingMixin`.                                                                     |
| `accessibleDescribedby`| `string`                    | `undefined`  | `accessible-describedby`| **Confirmed.** From `FieldDescriptionMixin`. Adds to the visible description or error text.               |

#### Visual matrix (gen2)

N/A. Field group has no fill, variant, or static color. Its visual states are orientation (2) by size (4) by invalid (2).

#### Slots (gen2)

| Slot         | Content                                     | Notes                                                                 |
| ------------ | ------------------------------------------- | --------------------------------------------------------------------- |
| default      | The grouped fields                          | **Confirmed.**                                                        |
| `description`| Group-level guidance text                   | **Confirmed.** Replaces `help-text`.                                  |
| `error-text` | Error message shown while `invalid`         | **Confirmed.** Replaces `negative-help-text`.                         |

#### CSS custom properties (gen2)

No `--mod-*` properties will be exposed. New `--swc-*` component-level properties may be introduced where needed — these are additive and not breaking. See [Component Custom Property Exposure](../../../../CONTRIBUTOR-DOCS/02_style-guide/01_css/02_custom-properties.md#component-custom-property-exposure) for what to expose and how.

Each exposed `--swc-*` property must be documented with a `@cssprop` JSDoc tag on the primary SWC component class.

Initial expectation for Field group is a small reviewed set that changes by size: `--swc-field-group-item-gap`, `--swc-field-group-row-gap`, plus the shared `--swc-form-field-*` properties from `form-fields.css`.

### Behavioral semantics

- The group is not form-associated. It holds no value, and `name`, `required`, and `disabled` are out of scope. Items keep their own form behavior.
- `orientation="horizontal"` lays items in a row that wraps. `vertical` stacks them in a column.
- `size` styles the group's own gaps and text. It does not reach slotted items (A3).
- While `invalid`, the `error-text` slot replaces `description`, and the error icon shows even with no error text.

### Accessibility semantics notes (gen2)

No field group accessibility specification exists. This plan relies on the checkbox group and radio group specifications and the WAI-ARIA group pattern.

- The inner element has `role="group"`. The group needs a name from `accessible-label` or `accessible-labelledby`. A dev warning fires without one.
- `aria-invalid` is not set. It is not a supported attribute on `role="group"`, and axe reports it. The invalid state reaches assistive technology through the `error-text` description and the visible icon.
- Description and error text are exposed through `aria-describedby` on the group element, through `FieldDescriptionMixin`.
- The group is not focusable and has no keyboard handling. Tab order comes from the slotted items.
- A group is a generic wrapper, so it should not be used for a single control.

---

## Architecture: core vs SWC split

> The 1st-gen component is a **reference only** — gen2 is built independently. Neither generation imports from the other.

| Layer    | Path                                          | Contains                                                                                                                              |
| -------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Core** | `gen2/packages/core/components/field-group/`  | `FieldGroup.base.ts`, `FieldGroup.types.ts`, `index.ts`: properties, mixins, enum validation, and the invalid-without-error-text warning. No rendering. |
| **SWC**  | `gen2/packages/swc/components/field-group/`   | `FieldGroup.ts`, `field-group.css`, `swc-field-group.ts`, `index.ts`, stories, tests, docs, and the migration guide.                    |

Planned rendering shape:

- Core owns API normalization and warnings.
- SWC renders `div.swc-FormField.swc-FieldGroup[role=group]` containing `div.swc-FieldGroup-items > slot`, then `renderFieldDescription({ invalid, errorIcon })`. It overrides `roleElement` to return the group element.
- `renderLabel` is not rendered (A1).

Shared code reused (reuse ladder rung 1 only): `SizedMixin`, `LabellingMixin`, `FieldDescriptionMixin`, `renderFieldDescription`, `form-fields.css`, `Icon`, `validateEnum`, `warnIf`. Not used: `FieldAssociationController`, `FocusgroupNavigationController`, `SlotAttributePropagationController`.

---

## Migration checklist

### Preparation (this ticket)

- [x] 1st-gen API surface documented
- [x] Dependencies identified
- [x] Breaking changes documented
- [x] gen2 API decisions drafted
- [ ] Plan reviewed by at least one other engineer

### Setup

- [x] Create `gen2/packages/core/components/field-group/`
- [x] Create `gen2/packages/swc/components/field-group/`
- [x] Wire exports in both `package.json` files (core needs explicit entries; swc uses the `./components/*` wildcard)
- [ ] Check out `spectrum-css` at `spectrum-two` branch as sibling directory (not available here; the S2 field group CSS was read from GitHub)

### API

#### Naming and public surface

- [x] `FieldGroup.types.ts`: `FIELD_GROUP_ORIENTATIONS`, `FIELD_GROUP_VALID_SIZES`, and derived types
- [x] `FieldGroup.base.ts`: `orientation`, `invalid`, mixins, validation, warnings

#### Alignment checks

- [ ] Confirm with design that field group has no visible label of its own in S2 (A1)
- [ ] Confirm the React Spectrum S2 equivalent (`CheckboxGroup` and `RadioGroup` own their label; there is no generic field group)

### Styling

> Follow the [CSS style guide](../../../../CONTRIBUTOR-DOCS/02_style-guide/01_css/) as the source of truth for all styling work.

- [x] Layout and gaps from the S2 `fieldgroup` source, tokens via `token()`
- [x] Add `@cssprop` JSDoc to the SWC class for every exposed `--swc-*` property
- [x] Pass stylelint

### Accessibility

#### Naming and semantics

- [x] `role="group"` on the inner element
- [x] Name through `accessible-label` and `accessible-labelledby`

#### State verification

- [x] `invalid` shows an icon and `error-text`, never color alone
- [x] No `aria-invalid` on `role="group"`

### Testing

- [x] Port the 1st-gen help text tests as description and error-text tests
- [x] Playwright `field-group.a11y.spec.ts` with `toMatchAriaSnapshot`

#### Behavior

- [x] Orientation, size, invalid with and without `error-text`, naming through both properties, and description/error swap

#### Visual regression

- [x] VRT for orientation, size, invalid, and a `LayoutContexts` story

### Documentation

- [x] JSDoc on all public props, slots, and CSS custom properties
- [x] Storybook stories and `field-group.mdx`

#### Breaking changes

- [x] `migration-guide.mdx` with the renamed, added, and removed tables

### Review

- [x] `yarn lint:gen2` passes (ESLint, Stylelint, Prettier)
- [x] Status table in workstream doc updated
- [ ] PR created with description referencing Epic SWC-239
- [ ] Peer engineer sign-off

---

## Blockers and open questions

### Design

| #  | Item                                                                                                                                                                                              | Blocking? | Status                                      | Owner                |
| -- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------- | -------------------- |
| Q2 | Keep a boolean `invalid` with `orientation`, or move to `field-status="invalid"` like radio group and text field? A group with no disabled or read-only state would get a one-value enum. Recommendation: the boolean. | Yes       | Inferred; ship the boolean, revisit with A4. | Design + implementation |

### Architecture and behavior

| #  | Item                                                                                                                                              | Blocking? | Status                                         | Owner                   |
| -- | ------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------- | ----------------------- |
| Q3 | The `LabellingMixin` missing-name warning lists the `label` slot as a fix, but field group does not render that slot. Fix the mixin message or accept it? | No        | Open. Shared mixin; not changed in this ticket. | Architecture reviewer   |

### Scope and prerequisites

| #  | Item                                                                                                                                                                                                                       | Blocking? | Status                                                    | Owner                 |
| -- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------- | --------------------- |
| Q1 | The checkbox group research concluded a generic field group is not needed, and a dedicated `swc-checkbox-group` replaces `sp-field-group` for checkboxes. Ship the generic wrapper anyway? Recommendation: yes, because the migration was requested and the wrapper is small and independent. | Yes       | Open. Ship as requested; a person confirms before merge. | Ticket owner          |

---

## Decision log

| Ref | Decision                                                                                  | Rationale / context                                                                                                                                 |
| --- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| B1  | One `orientation` property replaces `horizontal` and `vertical`.                          | Two booleans can contradict each other. Radio group already uses `orientation`.                                                                     |
| B4  | No `aria-invalid` on the group.                                                           | It is not supported on `role="group"`. Radio group can set it because `radiogroup` supports it.                                                     |
| A1  | No visible `label` slot in this migration.                                                | The only working pattern is a local id fix in radio group. A person must decide whether it becomes shared.                                          |
| n/a | No `FocusgroupNavigationController`.                                                      | A group has no roving focus. Items own their keyboard behavior.                                                                                     |
| n/a | The Jira lookup for open gen1 issues timed out.                                           | The table above is a placeholder, not a finding.                                                                                                    |

---

## References

- [Washing machine workflow](../../02_workstreams/02_gen2-component-migration/02_step-by-step/01_washing-machine-workflow.md)
- [gen2 migration status table](../../02_workstreams/02_gen2-component-migration/01_status.md)
- [Checkbox group component accessibility specification](../checkbox-group/component-accessibility-specification.md)
- [Radio group migration plan](../radio-group/migration-plan.md)
- [Rendering and styling migration analysis](./rendering-and-styling-migration-analysis.md)
- [Forms strategy RFC](../../05_strategies/forms-strategy-rfc.md)
- [gen2 shared resources](../../../01_contributor-guides/16_gen2-shared-resources.md)
- [CSS style guide — Component Custom Property Exposure](../../../02_style-guide/01_css/02_custom-properties.md#component-custom-property-exposure)
- [1st-gen source](../../../../1st-gen/packages/field-group/src/FieldGroup.ts)
- [1st-gen tests](../../../../1st-gen/packages/field-group/test/field-group.test.ts)
- [1st-gen README](../../../../1st-gen/packages/field-group/README.md)
- [Spectrum CSS — `spectrum-two` branch `fieldgroup`](https://github.com/adobe/spectrum-css/tree/spectrum-two/components/fieldgroup)
- [Badge migration reference](../../02_workstreams/02_gen2-component-migration/02_step-by-step/01_washing-machine-workflow.md#reference-badge-migration)
- Epic: SWC-239 - Migrate `field-group` to gen2
