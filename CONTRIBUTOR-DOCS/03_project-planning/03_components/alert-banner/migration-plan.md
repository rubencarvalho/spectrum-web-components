<!-- Generated breadcrumbs - DO NOT EDIT -->

[CONTRIBUTOR-DOCS](../../../README.md) / [Project planning](../../README.md) / [Components](../README.md) / Alert Banner / Alert banner migration plan

<!-- Document title (editable) -->

# Alert banner migration plan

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
> The Epic number was not provided and is still a placeholder. See Q5.
>
> This plan should provide recommendations, not just observations. Call out inconsistencies, propose better API or naming paths where appropriate, and make unresolved tradeoffs explicit for reviewers.

---

## TL;DR

- The gen2 core base (`AlertBanner.base.ts`, `AlertBanner.types.ts`) already exists. This migration adds the SWC class, S2 CSS, registration, stories, tests, MDX docs, and a migration guide.
- Must ship: `swc-alert-banner` with `neutral`, `info`, and `negative` variants, a dismiss button built from `swc-close-button`, an inner `role="alert"` live region, Escape-to-dismiss, and S2 tokens for light, dark, and forced colors.
- Breaking changes proposed: rename the `close` event to `swc-close` (Q1), name the dismiss button with the `accessible-label` attribute of `swc-close-button`, and drop all `--mod-*` and `--spectrum-*` overrides in favor of a small `--swc-alert-banner-*` set.
- The close button's accessible name is localized by the consumer, not hard-coded (Q2).
- React Spectrum S2 has no AlertBanner, so naming and behavior come from 1st-gen, Spectrum CSS (`spectrum-two`), and Figma. The Figma `S2 / Web` PNG was not available, so the visual matrix is provisional (Q4).
- Not available while drafting: a component accessibility specification, the Jira list of open gen1 issues (the query timed out), and the Epic number. These are tracked as open questions and are not guessed.

### Most blocking open questions

- Q1 in [Architecture and behavior](#architecture-and-behavior): renaming the `close` event to `swc-close` is a breaking change that needs team sign-off.
- Q4 in [Design](#design): the Figma `S2 / Web` PNG is missing, so the visual matrix and `info` and `negative` icon choices are inferred from Spectrum CSS.
- Q5 in [Scope and prerequisites](#scope-and-prerequisites): the Epic number and the component accessibility specification are missing.

---

## 1st-gen API surface

**Source:** [`1st-gen/packages/alert-banner/src/AlertBanner.ts`](../../../../1st-gen/packages/alert-banner/src/AlertBanner.ts)
**Version:** `@spectrum-web-components/alert-banner@1.12.6`
**Custom element tag:** `sp-alert-banner`

### Properties / attributes

| Property      | Type                                      | Default | Attribute     | Notes                                                                                       |
| ------------- | ----------------------------------------- | ------- | ------------- | ------------------------------------------------------------------------------------------- |
| `open`        | `boolean`                                 | `false` | `open`        | Reflected. The host is `display: none` unless open.                                         |
| `dismissible` | `boolean`                                 | `false` | `dismissible` | Reflected. Renders the close button and enables Escape handling.                            |
| `variant`     | `'' \| 'info' \| 'negative' \| 'neutral'` | `''`    | `variant`     | Reflected. An invalid value warns in dev mode and renders as neutral. Empty means no value. |

### Methods

| Method    | Signature      | Notes                                       |
| --------- | -------------- | ------------------------------------------- |
| `close()` | `() => void`   | Sets `open` to `false` without any event.   |
| `shouldClose()` | `() => void` | Protected. Dispatches `close`, then closes unless prevented. |

### Events

| Event   | Detail | Notes                                                                             |
| ------- | ------ | --------------------------------------------------------------------------------- |
| `close` | none   | `bubbles`, `composed`, `cancelable`. Fires on close button click and on Escape. |

### Slots

| Slot      | Content                                      | Notes                                                 |
| --------- | -------------------------------------------- | ----------------------------------------------------- |
| default   | Banner message text                          | Rendered inside `.text`, next to the status icon.     |
| `action`  | A single action button, such as `sp-button`  | Consumers pass `static-color="white"` and `quiet`.    |

### CSS custom properties

Spectrum CSS `--mod-alert-banner-*` modifiers and `--spectrum-alert-banner-*` properties, plus `--mod-button-*` pass-throughs for the close button. This full modifier surface will not be carried forward to gen2.

### Shadow DOM output (rendered HTML)

```html
<div class="body" role="alert">
  <div class="content">
    <sp-icon-info class="type" label="Information"></sp-icon-info>
    <!-- or sp-icon-alert with label="Error" for negative -->
    <div class="text"><slot></slot></div>
  </div>
  <slot name="action"></slot>
</div>
<div class="end">
  <sp-close-button label="Close" static-color="white"></sp-close-button>
</div>
```

The icon is omitted for `neutral`. The `.end` block exists only when `dismissible`.

---

## Dependencies

| Package                                      | Version | Role                                                                |
| -------------------------------------------- | ------- | ------------------------------------------------------------------- |
| `@spectrum-web-components/button`            | 1.12.6  | `sp-close-button` for dismiss, `sp-button` in the `action` slot.    |
| `@spectrum-web-components/icons-workflow`    | 1.12.6  | `sp-icon-info` and `sp-icon-alert`.                                 |
| `@spectrum-web-components/base`              | 1.12.6  | `SpectrumElement`, Lit re-exports, `ifDefined`.                     |
| `@spectrum-web-components/shared`            | 1.12.6  | Dev-mode variant validation.                                        |

---

## Open gen1 issues

Jira could not be queried while drafting (the search timed out), so this table is empty and not a statement that no issues exist.

| Jira | Type | Status (snapshot) | Summary |
| ---- | ---- | ----------------- | ------- |

## Migration sequencing and prerequisites

### Dependency-aware recommendation

Proceed independently. Every dependency is already migrated: `close-button`, `icon`, and the workflow icons exist in gen2. The core base already exists.

### Related components and ordering notes

- `close-button` is a hard dependency and is migrated. It supports `static-color="white"` and `accessible-label`.
- `toast` and `alert-dialog` are not migrated. Their plans use the same inner `role="alert"` approach and an `accessible-label="Close"` close button. This plan stays consistent with them, and shared logic is not extracted now because no second consumer is built yet (reuse ladder rung 3).
- `thread-alert` (AI toolkit pattern) already shows the gen2 way to render `Icon_InfoCircle` and `Icon_AlertTriangle` through `swc-icon`.

### User confirmation needed

- Whether to rename `close` to `swc-close` (Q1).
- Whether any consumer-facing default for the close button label should be provided (Q2).

---

## Changes overview

> **Priority framing:**
>
> - **Must ship** items define the in-scope work required for this migration.
> - **Additive** items are deferred or out of scope.
> - **Accessibility is non-negotiable.**

### Must ship — breaking or a11y-required

#### API and naming

| #      | What changes                  | 1st-gen behavior                                                    | gen2 behavior                                                                                   | Consumer migration path                                              |
| ------ | ----------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| **B1** | Tag and import path           | `sp-alert-banner`                                                   | `swc-alert-banner` from `@adobe/spectrum-wc/components/alert-banner/swc-alert-banner.js`        | Rename the tag and the import.                                       |
| **B2** | Dismiss event name (Q1)       | `close`                                                             | `swc-close`, exported as `SWC_ALERT_BANNER_CLOSE_EVENT`. Still bubbles, composed, cancelable.   | Listen for `swc-close`. Source: `swc-gen2-api` skill, popover and accordion precedent. |
| **B3** | Close button accessible name  | `label="Close"` on `sp-close-button`                                | `accessible-label="Close"` on `swc-close-button`, set internally (Q2)                           | None for consumers. The default text is unchanged.                   |
| **B4** | Action slot button            | `sp-button` with `static-color="white"`                             | `swc-button` with `static-color="white"`                                                        | Replace `sp-button` with `swc-button`.                               |

#### Styling and visuals

| #      | What changes                         | 1st-gen behavior                                      | gen2 behavior                                                                        | Consumer migration path                                   |
| ------ | ------------------------------------ | ----------------------------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| **B5** | Styling API                          | `--mod-alert-banner-*`, `--mod-button-*` pass-throughs | A small `--swc-alert-banner-*` set                                                   | Replace overrides with the `--swc-*` equivalents.         |
| **B6** | S2 tokens and the removed divider    | S1 colors and a vertical divider before the button    | S2 surface colors, `white` text, no divider (the divider was removed in Spectrum 2)  | None. Visual change only.                                 |

#### Accessibility and behavior

| #      | What changes                    | 1st-gen behavior                                              | gen2 behavior                                                                                         | Consumer migration path |
| ------ | ------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------- |
| **B7** | Live-region semantics           | Inner `role="alert"` on `.body`                               | Kept. The host is `display: none` while closed, so opening the banner announces the message.          | None.                   |
| **B8** | Icon labelling                  | Icons carry labels "Information" and "Error"                  | The icon stays decorative (`aria-hidden`) and the banner message carries the meaning. See Q3.         | None.                   |

### Additive — ships when ready, zero breakage for consumers already on gen2

| #      | What is added                                  | Notes                                                                         |
| ------ | ---------------------------------------------- | ----------------------------------------------------------------------------- |
| **A1** | Component-level `accessible-label` for the banner | Not in 1st-gen. Revisit when the accessibility specification exists.       |
| **A2** | Auto-dismiss or timeout behavior               | Out of scope. Belongs to `toast`.                                             |

---

## gen2 API decisions

These are derived from the 1st-gen implementation, the existing gen2 core base, Spectrum CSS on `spectrum-two`, and sibling components. Open items are tracked in [Blockers and open questions](#blockers-and-open-questions).

### Public API

#### Properties / attributes (gen2)

| Property      | Type                                      | Default | Attribute     | Notes                                                                                |
| ------------- | ----------------------------------------- | ------- | ------------- | ------------------------------------------------------------------------------------ |
| `open`        | `boolean`                                 | `false` | `open`        | **Confirmed.** Already on the core base.                                             |
| `dismissible` | `boolean`                                 | `false` | `dismissible` | **Confirmed.**                                                                       |
| `variant`     | `'' \| 'neutral' \| 'info' \| 'negative'` | `''`    | `variant`     | **Confirmed.** Empty renders as neutral. Invalid values warn in dev mode only.       |

`close()` stays public. The event is `swc-close` (Q1).

#### Visual matrix (gen2)

Provisional until the Figma PNG arrives (Q4). Variants map to Spectrum CSS as follows.

| Variant    | Surface token                                   | Icon                    |
| ---------- | ----------------------------------------------- | ----------------------- |
| `neutral`  | `neutral-subdued-background-color-default`      | none                    |
| `info`     | `informative-background-color-default`          | `Icon_InfoCircle`       |
| `negative` | `negative-background-color-default`             | `Icon_AlertTriangle`    |

Text is `white` in every variant. Forced colors draw a `CanvasText` border.

#### Slots (gen2)

| Slot      | Content                                  | Notes                                                |
| --------- | ---------------------------------------- | ---------------------------------------------------- |
| default   | Banner message                           | **Confirmed.**                                       |
| `action`  | An optional single action button         | **Confirmed.** Keep the existing named slot.         |

#### CSS custom properties (gen2)

No `--mod-*` properties will be exposed. New `--swc-*` component-level properties may be introduced where needed. See [Component Custom Property Exposure](../../../../CONTRIBUTOR-DOCS/02_style-guide/01_css/02_custom-properties.md#component-custom-property-exposure) for what to expose and how.

Each exposed `--swc-*` property must be documented with a `@cssprop` JSDoc tag on the primary SWC component class.

Initial expectation for alert banner: `--swc-alert-banner-background-color`, `--swc-alert-banner-color`, `--swc-alert-banner-min-height`, `--swc-alert-banner-max-inline-size`, `--swc-alert-banner-font-size`, `--swc-alert-banner-icon-size`, `--swc-alert-banner-padding-block`, `--swc-alert-banner-padding-inline-start`, and `--swc-alert-banner-gap`. Only values that change by variant, CJK, or forced colors are exposed.

### Behavioral semantics

- `open` controls visibility. A closed banner is `display: none`.
- A click on the close button, or Escape while the banner is open and `dismissible`, dispatches a cancelable `swc-close`. If not prevented, `open` becomes `false`.
- The Escape listener is attached only while open. It is on the host, so Escape pressed inside the `action` slot content also dismisses.
- The close button always uses `static-color="white"` because the banner surface is dark in light and dark themes.

### Accessibility semantics notes (gen2)

- The inner `.swc-AlertBanner-body` carries `role="alert"`, an assertive live region. The host is `display: none` while closed, so showing it announces the message.
- The icon is decorative and hidden from assistive technology. The variant meaning must be in the text. See Q3.
- The close button is a native `<button>` with an `aria-label`. It is keyboard reachable after the `action` slot content.
- A component accessibility specification does not exist for alert banner. Q5 tracks it.

---

## Architecture: core vs SWC split

> The 1st-gen component is a **reference only** — gen2 is built independently. Neither generation imports from the other.

Follow the [Badge migration reference](../../02_workstreams/02_gen2-component-migration/02_step-by-step/01_washing-machine-workflow.md#reference-badge-migration) as the concrete pattern for the core/SWC split.

| Layer    | Path                                                  | Contains                                                                                                                                                       |
| -------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Core** | `gen2/packages/core/components/alert-banner/`         | `AlertBanner.base.ts`, `AlertBanner.types.ts` (variants and the `swc-close` event constant), validation, `open`, `dismissible`, `close()`, and Escape handling. No rendering. |
| **SWC**  | `gen2/packages/swc/components/alert-banner/`          | `AlertBanner.ts`, `alert-banner.css`, `swc-alert-banner.ts`, `index.ts`, stories, tests, MDX, and the migration guide.                                         |

Planned rendering shape:

- Core owns API normalization, warnings, the close event, and keyboard handling.
- SWC renders: the `role="alert"` body, the decorative status icon through `swc-icon`, the default and `action` slots, and `swc-close-button` when `dismissible`. `Icon` and `CloseButton` are listed in `dependencies`.

Reuse ladder: `SpectrumElement`, `validateEnum`, and `resolveEnum` are reused (rung 1). `swc-close-button` and `swc-icon` are reused. No new controller, mixin, or shared stylesheet is needed, and no new core abstraction is proposed.

---

## Migration checklist

### Preparation (this ticket)

- [x] 1st-gen API surface documented
- [x] Dependencies identified
- [x] Breaking changes documented
- [x] gen2 API decisions drafted
- [ ] Plan reviewed by at least one other engineer

### Setup

- [x] Create `gen2/packages/core/components/alert-banner/` (already exists)
- [x] Create `gen2/packages/swc/components/alert-banner/`
- [x] Wire exports in both `package.json` files (core already exports it; swc uses wildcard exports)
- [x] Check out `spectrum-css` at `spectrum-two` branch as sibling directory

### API

#### Naming and public surface

- [x] `AlertBanner.types.ts`: add `SWC_ALERT_BANNER_CLOSE_EVENT` (no `GlobalEventHandlersEventMap` entry: the event carries no detail, as with accordion)
- [x] `AlertBanner.base.ts`: dispatch `swc-close`, update `@fires`, and keep validation and `close()`
- [x] `AlertBanner.ts`: `@element`, `@since`, `@example`, and `@cssprop` JSDoc

#### Alignment checks

- [ ] Confirm the visual matrix against the Figma `S2 / Web` PNG (Q4)

### Styling

> Follow the [CSS style guide](../../../../CONTRIBUTOR-DOCS/02_style-guide/01_css/) as the source of truth for all styling work.

- [x] Add `.swc-AlertBanner` to the internal elements in `render()`; keep styling off `:host` except `display`
- [x] Copy S2 source from `spectrum-css` `spectrum-two` branch `components/alertbanner/index.css` into `alert-banner.css` as baseline

#### Visual model and regressions

- [x] Verify i18n line-height (`:lang(ja)`, `:lang(ko)`, `:lang(zh)`)
- [x] Add `@cssprop` JSDoc tag to the primary SWC class for every exposed `--swc-*` property
- [x] Pass stylelint (property order, `no-descending-specificity`, token validation)

### Accessibility

#### Naming and semantics

- [x] Inner `role="alert"` wraps the message and `action` slot
- [x] Close button is named through `accessible-label`
- [x] Status icon is hidden from assistive technology

#### State verification

- [x] Escape closes a dismissible open banner and a prevented `swc-close` keeps it open
- [x] Close button and `action` slot content are reachable by keyboard

### Testing

- [x] Port `1st-gen/packages/alert-banner/test/alert-banner.test.ts` coverage that still applies
- [x] Add Playwright `alert-banner.a11y.spec.ts` with `toMatchAriaSnapshot`

#### Behavior

- [x] Defaults, property reflection, invalid variant warning, `close()`, dismiss click, Escape, and prevented close

#### Visual regression

- [x] VRT for variants, with and without the `action` slot, dismissible, and text wrapping
- [x] `LayoutContexts` and custom-property VRT files

### Documentation

#### General

- [x] JSDoc on all public props, slots, and CSS custom properties
- [x] Storybook stories for the Playground, Overview, Anatomy, Variants, Dismissible, Action, Text wrapping, and Accessibility
- [x] Per-component `alert-banner.mdx`

#### Breaking changes

- [x] `migration-guide.mdx` covers B1 to B6

### Review

- [x] `yarn lint:gen2` passes (ESLint, Stylelint, Prettier)
- [x] Status table in workstream doc updated
- [ ] PR created with description referencing the Epic (Q5)
- [ ] Peer engineer sign-off

---

## Blockers and open questions

### Design

| #      | Item                                                                                                                                                  | Blocking? | Status                                         | Owner                       |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------- | --------------------------- |
| **Q3** | Should the status icon stay decorative (message text carries the meaning), or keep the 1st-gen labels "Information" and "Error"? Recommend decorative. | No        | Open. Provisional: decorative.                 | Design + accessibility reviewer |
| **Q4** | Figma `S2 / Web` PNG for the Component frame with variants was not provided. The visual matrix and icons are inferred from Spectrum CSS.             | Yes       | Open. Send the PNG to validate the matrix.     | Design + implementation     |

### Architecture and behavior

| #      | Item                                                                                                                                                     | Blocking? | Status                                    | Owner                |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------- | -------------------- |
| **Q1** | Rename the `close` event to `swc-close`? Recommended per the `swc-gen2-api` skill (non-native events take the prefix; popover and accordion use `swc-close`). Breaking change. | Yes       | Open. Implemented provisionally as `swc-close`. | Architecture reviewer |
| **Q2** | How does a consumer localize the close button name? Recommend a fixed default now and a follow-up for a localized-string mechanism shared with `toast`.   | No        | Open. Provisional: fixed English default. | Architecture reviewer |

### Scope and prerequisites

| #      | Item                                                                                                                              | Blocking? | Status                                            | Owner         |
| ------ | --------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------- | ------------- |
| **Q5** | Epic number and the component accessibility specification are missing. The specification belongs to a separate workstream.        | Yes       | Open. Provide both, or confirm to proceed provisionally. | Ticket owner  |
| **Q6** | Jira open gen1 issues for the Alert Banner component could not be fetched (query timed out). Re-run the query and fill the table. | No        | Open.                                             | Ticket owner  |

---

## Decision log

| Ref | Decision                                                                                  | Rationale / context                                                                            |
| --- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| D1  | Keep the inner `role="alert"` live region and do not add a role to the host.              | Matches 1st-gen and the toast plan. The host stays a plain container.                          |
| D2  | No shared abstraction is extracted with `toast`.                                          | Reuse ladder rung 3 needs a second built consumer. Toast is not migrated yet.                  |
| D3  | Drop the vertical divider.                                                                | Removed in Spectrum 2 (Spectrum CSS `spectrum-two`).                                           |

---

## References

- [Washing machine workflow](../../02_workstreams/02_gen2-component-migration/02_step-by-step/01_washing-machine-workflow.md)
- [gen2 migration status table](../../02_workstreams/02_gen2-component-migration/01_status.md)
- Component accessibility specification: TODO (does not exist yet)
- [Rendering and styling migration analysis](./rendering-and-styling-migration-analysis.md)
- [CSS style guide — Component Custom Property Exposure](../../../../CONTRIBUTOR-DOCS/02_style-guide/01_css/02_custom-properties.md#component-custom-property-exposure)
- [1st-gen source](../../../../1st-gen/packages/alert-banner/src/AlertBanner.ts)
- [1st-gen base](../../../../1st-gen/packages/alert-banner/src/AlertBanner.base.ts)
- [1st-gen tests](../../../../1st-gen/packages/alert-banner/test/alert-banner.test.ts)
- [1st-gen README](../../../../1st-gen/packages/alert-banner/README.md)
- React Spectrum S2: no AlertBanner component exists.
- [Spectrum CSS `spectrum-two`: `components/alertbanner/index.css`](https://github.com/adobe/spectrum-css/blob/spectrum-two/components/alertbanner/index.css)
- [Badge migration reference](../../02_workstreams/02_gen2-component-migration/02_step-by-step/01_washing-machine-workflow.md#reference-badge-migration)
- [Toast migration plan](../toast/migration-plan.md)
- Epic: SWC-#### - Alert banner epic (number not provided)
