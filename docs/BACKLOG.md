# Spectrum Web Components — Gen2 Migration Backlog

Autonomous migration backlog for remaining 1st-gen components into `gen2/packages/core` and `gen2/packages/swc`.

## Migration protocol (every item)

Every component migration follows the 8-phase SWC gen2 migration workflow (inspired by `swc-migration-factory` and `.ai/skills/migration-*`):

1. **Plan (`plan`)**: Read `.ai/skills/migration-prep/SKILL.md`, `swc-component-families`, `swc-gen2-api`, 1st-gen source, React Spectrum S2 docs, and Spectrum guidelines. Write `component-accessibility-specification.md` and `migration-plan.md` under `CONTRIBUTOR-DOCS/03_project-planning/03_components/<component>/`.
2. **Setup (`setup`)**: Follow `.ai/skills/migration-setup/SKILL.md` to scaffold `gen2/packages/core/components/<component>/` and `gen2/packages/swc/components/<component>/`, exports, and entrypoints. Verify `yarn build:gen2`.
3. **API (`api`)**: Follow `.ai/skills/migration-api/SKILL.md` and `swc-gen2-api`. Reuse shared core controllers/mixins first (reuse ladder). Keep public surface minimal and idiomatic. Verify `yarn check:gen2`.
4. **Accessibility (`a11y`)**: Follow `.ai/skills/migration-a11y/SKILL.md`. Implement semantics, ARIA, keyboard navigation, and focus behavior matching the spec.
5. **Styling (`styling`)**: Follow `.ai/skills/migration-styling/SKILL.md` and `design-data`. Migrate Spectrum 2 tokens and CSS cleanly.
6. **Testing (`tests`)**: Follow `.ai/skills/migration-testing/SKILL.md` and `.ai/skills/migration-conformance/SKILL.md`. Add unit, accessibility, and interaction tests; verify `yarn check:gen2` and scoped gen2 tests pass.
7. **Docs (`docs`)**: Follow `.ai/skills/migration-documentation/SKILL.md`. Add Storybook stories, MDX docs page, JSDoc, and `migration-guide.mdx`.
8. **Review (`review`)**: Run final `yarn build:gen2`, `yarn type-check:gen2`, and `yarn lint:gen2` (or scoped lint on touched paths), fix every blocker/major finding, and ship.

Call `update_task_phase` as you move through each phase (`plan`, `setup`, `api`, `a11y`, `styling`, `tests`, `docs`, `review`) with a short summary of what landed so the Migration Tracker updates live.

## P0 — Wave 1: Leaf Primitives, Status & Layout

- [ ] **SWC-01** Migrate `alert-banner` to gen2 (`@s2-builder`). Core base already exists at `gen2/packages/core/components/alert-banner/AlertBanner.base.ts`. Complete phases 1–8: finish core/swc implementation, S2 tokens & CSS, close-button integration, unit & a11y tests, stories, and docs. Family: Status & feedback (read `badge`, `status-light`, `close-button`).
- [ ] **SWC-02** Migrate `clear-button` to gen2 (`@s2-builder`). Complete phases 1–8 reusing `ButtonBase`, `SizedMixin`, and `close-button` patterns. Family: Actions (read `close-button`, `infield-button`, `action-button`).
- [ ] **SWC-03** Migrate `field-label` to gen2 (`@s2-builder`). Complete phases 1–8 for the foundational form label component (`required`, `side-aligned`, `size`, `disabled`). Family: Form fields (read `text-field`, `forms-strategy-rfc.md`).
- [ ] **SWC-04** Migrate `help-text` to gen2 (`@s2-builder`). Complete phases 1–8 for form help and negative validation messaging (`variant`, `size`, `icon`, `disabled`). Family: Form fields (read `text-field`, `forms-strategy-rfc.md`).
- [ ] **SWC-05** Migrate `field-group` to gen2 (`@s2-builder`). Complete phases 1–8 for grouping checkboxes, radios, and form fields (`horizontal`, `vertical`, `invalid`). Family: Form fields (read `radio-group`, `text-field`).
- [ ] **SWC-06** Migrate `checkbox` to gen2 (`@s2-builder`). Complete phases 1–8 reusing `FieldAssociationController`, `LabellingMixin`, `FieldDescriptionMixin`, and `form-fields.css`. Support `checked`, `indeterminate`, `emphasized`, `invalid`, `readonly`, `disabled`, and native form submission. Family: Form fields (read `radio-group`, `text-field`).
- [ ] **SWC-07** Migrate `switch` to gen2 (`@s2-builder`). Complete phases 1–8 reusing `FieldAssociationController`, `LabellingMixin`, `FieldDescriptionMixin`, and `form-fields.css`. Support `role="switch"`, `checked`, `emphasized`, `size`, `disabled`. Family: Form fields (read `checkbox`, `radio-group`).
- [ ] **SWC-08** Migrate `swatch` to gen2 (`@s2-builder`). Complete phases 1–8 reusing `opacity-checkerboard` stylesheet and `ColorController` where appropriate. Support `color`, `size`, `rounding`, `selected`, `mixed-value`, `nothing`. Family: Color & Collections (read `color-handle`, `opacity-checkerboard`).
- [ ] **SWC-09** Migrate `split-view` to gen2 (`@s2-builder`). Complete phases 1–8 for resizable split panes with keyboard splitter support (`role="separator"`, arrow keys, `Home`/`End`, `vertical`, `resizable`, `collapsible`). Family: Layout (read `divider`, `card`).
- [ ] **SWC-10** Migrate `breadcrumbs` to gen2 (`@s2-builder`). Complete phases 1–8 (`swc-breadcrumbs`, `swc-breadcrumb-item`) with `nav` landmark, `aria-current="page"`, overflow menu hook, and `compact` variant. Family: Collections & navigation (read `link`, `action-button`).
- [ ] **SWC-11** Migrate `top-nav` to gen2 (`@s2-builder`). Complete phases 1–8 (`swc-top-nav`, `swc-top-nav-item`) reusing `FocusgroupNavigationController` and `tabs` selection indicator patterns. Family: Collections & navigation (read `tabs`, `link`).
- [ ] **SWC-12** Migrate `sidenav` to gen2 (`@s2-builder`). Complete phases 1–8 (`swc-sidenav`, `swc-sidenav-item`, `swc-sidenav-heading`) with expandable nested items and `aria-current="page"`. Family: Collections & navigation (read `accordion`, `tabs`).
- [ ] **SWC-13** Migrate `tags` to gen2 (`@s2-builder`). Complete phases 1–8 (`swc-tags`, `swc-tag`) reusing `FocusgroupNavigationController` and `clear-button` for deletable tags, `invalid`, `disabled`, `readonly`, and keyboard Backspace/Delete removal. Family: Collections & navigation (read `badge`, `clear-button`, `action-group`).

## P1 — Wave 2: Form Controls & Feedback

- [ ] **SWC-14** Migrate `search` to gen2 (`@s2-builder`). Complete phases 1–8 building on `text-field` and `clear-button`, with `Escape` clear, search icon, and native form association. Family: Form fields (read `text-field`, `clear-button`).
- [ ] **SWC-15** Migrate `number-field` to gen2 (`@s2-builder`). Complete phases 1–8 building on `text-field` and `infield-button`, with `Intl.NumberFormat` formatting, `min`/`max`/`step` (including negative values and hold-to-repeat), and keyboard ArrowUp/ArrowDown/PageUp/PageDown/Home/End. Family: Form fields (read `text-field`, `infield-button`).
- [ ] **SWC-16** Migrate `slider` to gen2 (`@s2-builder`). Complete phases 1–8 reusing `FieldAssociationController`, `LabellingMixin`, and `Intl.NumberFormat`, supporting `min`/`max`/`step`, `filled`, `fill-start`, `editable`, `tick-step`, and pointer + keyboard scrubbing. Family: Form fields (read `meter`, `progress-bar`, `text-field`).
- [ ] **SWC-17** Migrate `picker-button` to gen2 (`@s2-builder`). Complete phases 1–8 reusing `ButtonBase`, `infield-button`, and chevron UI icon for `picker` and `combobox` triggers. Family: Form fields & Actions (read `infield-button`, `action-button`).
- [ ] **SWC-18** Migrate `toast` to gen2 (`@s2-builder`). Complete phases 1–8 reusing `close-button`, `dismissible-stack`, and live-region announcement semantics (`positive`, `negative`, `info`, `timeout`, action slot). Family: Status & feedback (read `alert-banner`, `popover`, `close-button`).
- [ ] **SWC-19** Migrate `action-bar` to gen2 (`@s2-builder`). Complete phases 1–8 composing `action-group`, `close-button`, selection count slot, and `emphasized`/`sticky`/`fixed` variants. Family: Actions (read `action-group`, `close-button`).

## P1 — Wave 3: Overlays, Menus & Dialogs

- [ ] **SWC-20** Migrate `underlay` to gen2 (`@s2-builder`). Complete phases 1–8 for modal backdrop scrim with `open`, click-to-dismiss event, and reduced-motion transition handling. Family: Overlays (read `popover`).
- [ ] **SWC-21** Migrate `overlay` to gen2 (`@s2-builder`). Complete phases 1–8 coordinating top-layer popover API, `PlacementController`, `TriggerPressController`, `HoverController`, `dismissible-stack`, and `PageScrollLockController`. Family: Overlays (read `popover`, `tooltip`, `menu`).
- [ ] **SWC-22** Migrate `modal` to gen2 (`@s2-builder`). Complete phases 1–8 composing `underlay`, `PageScrollLockController`, `dismissible-stack`, focus containment/restore, and responsive sizing. Family: Overlays (read `popover`, `underlay`).
- [ ] **SWC-23** Migrate `tray` to gen2 (`@s2-builder`). Complete phases 1–8 for bottom-sheet overlay composing `underlay`, `PageScrollLockController`, and `dismissible-stack`. Family: Overlays (read `modal`, `popover`).
- [ ] **SWC-24** Migrate `dialog` to gen2 (`@s2-builder`). Complete phases 1–8 (`swc-dialog`, `swc-dialog-base`, `swc-dialog-wrapper`) with heading, hero, content, footer, button slots, `dismissable`, `size`, and `aria-labelledby`/`aria-describedby`. Family: Overlays (read `modal`, `popover`, `close-button`).
- [ ] **SWC-25** Migrate `alert-dialog` to gen2 (`@s2-builder`). Complete phases 1–8 building on `dialog` with `confirmation`, `information`, `warning`, `error`, and `destructive` variants and `role="alertdialog"`. Family: Overlays (read `dialog`, `button`).
- [ ] **SWC-26** Migrate `contextual-help` to gen2 (`@s2-builder`). Complete phases 1–8 composing `action-button` + `popover` with `info` and `help` variants, heading, content, and link slots. Family: Overlays (read `popover`, `action-button`, `tooltip`).
- [ ] **SWC-27** Migrate `coachmark` to gen2 (`@s2-builder`). Complete phases 1–8 (`swc-coachmark`, `swc-coach-indicator`) composing `popover` for multi-step guided onboarding callouts. Family: Overlays (read `popover`, `action-button`).
- [ ] **SWC-28** Migrate `action-menu` to gen2 (`@s2-builder`). Complete phases 1–8 composing `action-button`, `menu`, `PlacementController`, `TriggerPressController`, and keyboard open/close focus restoration. Family: Overlays & Menus (read `menu`, `action-button`, `popover`).

## P2 — Wave 4: Complex Composites & Color

- [ ] **SWC-29** Migrate `picker` to gen2 (`@s2-builder`). Complete phases 1–8 composing `picker-button`, `menu`, `FieldAssociationController`, `LabellingMixin`, `FieldDescriptionMixin`, `PlacementController`, typeahead, and keyboard selection. Family: Form fields & Overlays (read `menu`, `picker-button`, `text-field`).
- [ ] **SWC-30** Migrate `combobox` to gen2 (`@s2-builder`). Complete phases 1–8 composing `text-field`, `picker-button`, `menu`, `PlacementController`, ARIA combobox pattern (`aria-activedescendant`, `aria-expanded`, `aria-controls`), and filtering/autocomplete. Family: Form fields & Overlays (read `picker`, `text-field`, `menu`).
- [ ] **SWC-31** Migrate `color-field` to gen2 (`@s2-builder`). Complete phases 1–8 composing `text-field`, `swatch`, and `ColorController` for validated color string entry. Family: Color & Form fields (read `text-field`, `swatch`, `color-handle`).
- [ ] **SWC-32** Migrate `color-slider` to gen2 (`@s2-builder`). Complete phases 1–8 composing `ColorController`, `color-handle`, and `opacity-checkerboard` for 1D channel scrubbing (`hue`, `saturation`, `lightness`, `alpha`, `vertical`). Family: Color (read `color-handle`, `color-loupe`, `slider`).
- [ ] **SWC-33** Migrate `color-area` to gen2 (`@s2-builder`). Complete phases 1–8 composing `ColorController`, `color-handle`, and `color-loupe` for 2D saturation/brightness selection with full 2D keyboard navigation. Family: Color (read `color-handle`, `color-loupe`, `color-slider`).
- [ ] **SWC-34** Migrate `color-wheel` to gen2 (`@s2-builder`). Complete phases 1–8 composing `ColorController` and `color-handle` for circular hue selection with pointer and keyboard support. Family: Color (read `color-handle`, `color-slider`).
- [ ] **SWC-35** Migrate `table` to gen2 (`@s2-builder`). Complete phases 1–8 (`swc-table`, `swc-table-head`, `swc-table-head-cell`, `swc-table-body`, `swc-table-row`, `swc-table-cell`) with sortable columns, single/multiple row selection (`checkbox`), keyboard grid navigation, and `emphasized`/`quiet`/`density` variants. Family: Collections & navigation (read `checkbox`, `accordion`, `tabs`).
