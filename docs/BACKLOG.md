# Spectrum Web Components — Gen2 Migration Backlog

The Autopilot planner reads this file every hour and starts tasks in priority/wave order for the highest-priority `B-NN` item that no open or done task covers.

Rules for every component migration:
- Follow the 8-phase gen2 workflow inspired by `swc-migration-factory` and `.ai/skills/migration-*`:
  1. `plan` — Read `.ai/skills/migration-prep/SKILL.md`, `swc-component-families`, `swc-gen2-api`, 1st-gen source, and React Spectrum S2 docs. Write `component-accessibility-specification.md` and `migration-plan.md` under `CONTRIBUTOR-DOCS/03_project-planning/03_components/<component>/`.
  2. `setup` — Scaffold `gen2/packages/core/components/<component>/` and `gen2/packages/swc/components/<component>/`, exports, and custom element registration (`.ai/skills/migration-setup/SKILL.md`).
  3. `api` — Implement minimal, idiomatic public API reusing core controllers/mixins first (`.ai/skills/migration-api/SKILL.md`, `swc-gen2-api`).
  4. `a11y` — Implement semantics, ARIA, keyboard navigation, and focus behavior (`.ai/skills/migration-a11y/SKILL.md`).
  5. `styling` — Migrate Spectrum 2 tokens and CSS cleanly (`.ai/skills/migration-styling/SKILL.md`, `design-data`).
  6. `tests` — Add unit, accessibility, and interaction tests; verify `yarn check:gen2` and component tests pass (`.ai/skills/migration-testing/SKILL.md`).
  7. `docs` — Add Storybook stories, MDX docs page, JSDoc, and `migration-guide.mdx` (`.ai/skills/migration-documentation/SKILL.md`).
  8. `review` — Run `yarn build:gen2`, `yarn type-check:gen2`, and scoped `yarn lint:gen2`; fix all blocker/major findings.
- Call `update_task_phase` as you move through each phase (`plan`, `setup`, `api`, `a11y`, `styling`, `tests`, `docs`, `review`) with a short 1-sentence summary so the live Migration Phase Tracker updates.
- Do not edit `docs/BACKLOG.md` in a component task.

## Sources of Truth (REQUIRED for every component migration)

Before writing code or CSS, inspect all three design/API sources:
1. **Figma S2 / Web (`Mngz9H7WZLbrCvGQf3GnsY`)**: Use the `Figma` MCP (`get_metadata`, `get_design_context`, `get_screenshot`, `get_variable_defs`) on the component's Figma S2 page URL listed on each `B-NN` item below (and `13917-10288` Subcomponents / `115448-248` Keyboard focus states when needed).
2. **React Spectrum (S2) & React Aria**: Use the `React Spectrum (S2)` MCP (`get_s2_page`, `get_react_aria_page`) and the local checkout at `/Users/ruben/react-spectrum` to align public API, props, ARIA roles, and keyboard behavior.
3. **Spectrum CSS**: Read the local checkout at `/Users/ruben/Documents/Work/spectrum-css/components/<name>/` (also symlinked at `../spectrum-css`) for exact S2 tokens, dimensions, and states.

## Goals

### G-01 Migrate all remaining 1st-gen Spectrum Web Components to gen2
Metric: Count of components in `gen2/packages/swc/components`
How to measure: `ls gen2/packages/swc/components | wc -l` (started at 33, target 68)
Stop when: All 35 remaining components (`B-01` through `B-35`) are migrated, tested, and merged to `main`.

## P0: Wave 1 — Leaf Primitives, Status & Layout

### B-01 Migrate `alert-banner` to gen2 · @s2-builder
Core base already exists at `gen2/packages/core/components/alert-banner/AlertBanner.base.ts`. Complete phases 1–8: finish core/swc implementation, S2 tokens & CSS, close-button integration, unit & a11y tests, stories, and docs. Family: Status & feedback (read `badge`, `status-light`, `close-button`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=15963-287` · React Spectrum S2 `InlineAlert / Alert` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/alertbanner`.

### B-02 Migrate `clear-button` to gen2 · @s2-builder
Complete phases 1–8 reusing `ButtonBase`, `SizedMixin`, and `close-button` patterns. Family: Actions (read `close-button`, `infield-button`, `action-button`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=13601-149` · React Spectrum S2 `CloseButton / ClearButton` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/clearbutton`.

### B-03 Migrate `field-label` to gen2 · @s2-builder
Complete phases 1–8 for the foundational form label component (`required`, `side-aligned`, `size`, `disabled`). Family: Form fields (read `text-field`, `forms-strategy-rfc.md`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=16090-95` · React Spectrum S2 `FieldLabel` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/fieldlabel`.

### B-04 Migrate `help-text` to gen2 · @s2-builder
Complete phases 1–8 for form help and negative validation messaging (`variant`, `size`, `icon`, `disabled`). Family: Form fields (read `text-field`, `forms-strategy-rfc.md`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=13653-196` · React Spectrum S2 `HelpText` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/helptext`.

### B-05 Migrate `field-group` to gen2 · @s2-builder
Complete phases 1–8 for grouping checkboxes, radios, and form fields (`horizontal`, `vertical`, `invalid`). Family: Form fields (read `radio-group`, `text-field`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=63585-612` · React Spectrum S2 `CheckboxGroup / RadioGroup` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/fieldgroup`.

### B-06 Migrate `checkbox` to gen2 · @s2-builder
Complete phases 1–8 reusing `FieldAssociationController`, `LabellingMixin`, `FieldDescriptionMixin`, and `form-fields.css`. Support `checked`, `indeterminate`, `emphasized`, `invalid`, `readonly`, `disabled`, and native form submission. Family: Form fields (read `radio-group`, `text-field`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=164-16685` · React Spectrum S2 `Checkbox` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/checkbox`.

### B-07 Migrate `switch` to gen2 · @s2-builder
Complete phases 1–8 reusing `FieldAssociationController`, `LabellingMixin`, `FieldDescriptionMixin`, and `form-fields.css`. Support `role="switch"`, `checked`, `emphasized`, `size`, `disabled`. Family: Form fields (read `checkbox`, `radio-group`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=164-16761` · React Spectrum S2 `Switch` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/switch`.

### B-08 Migrate `swatch` to gen2 · @s2-builder
Complete phases 1–8 reusing `opacity-checkerboard` stylesheet and `ColorController` where appropriate. Support `color`, `size`, `rounding`, `selected`, `mixed-value`, `nothing`. Family: Color & Collections (read `color-handle`, `opacity-checkerboard`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=57008-1092` · React Spectrum S2 `ColorSwatch / ColorSwatchPicker` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/swatch`.

### B-09 Migrate `split-view` to gen2 · @s2-builder
Complete phases 1–8 for resizable split panes with keyboard splitter support (`role="separator"`, arrow keys, `Home`/`End`, `vertical`, `resizable`, `collapsible`). Family: Layout (read `divider`, `card`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=837-1176` · React Spectrum S2 `Divider / Panel` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/splitview`.

### B-10 Migrate `breadcrumbs` to gen2 · @s2-builder
Complete phases 1–8 (`swc-breadcrumbs`, `swc-breadcrumb-item`) with `nav` landmark, `aria-current="page"`, overflow menu hook, and `compact` variant. Family: Collections & navigation (read `link`, `action-button`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=29434-6624` · React Spectrum S2 `Breadcrumbs` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/breadcrumb`.

### B-11 Migrate `top-nav` to gen2 · @s2-builder
Complete phases 1–8 (`swc-top-nav`, `swc-top-nav-item`) reusing `FocusgroupNavigationController` and `tabs` selection indicator patterns. Family: Collections & navigation (read `tabs`, `link`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=142197-143` · React Spectrum S2 `Tabs / Navigation` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/topnav`.

### B-12 Migrate `sidenav` to gen2 · @s2-builder
Complete phases 1–8 (`swc-sidenav`, `swc-sidenav-item`, `swc-sidenav-heading`) with expandable nested items and `aria-current="page"`. Family: Collections & navigation (read `accordion`, `tabs`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=21993-665` · React Spectrum S2 `TreeView / SideNav` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/sidenav`.

### B-13 Migrate `tags` to gen2 · @s2-builder
Complete phases 1–8 (`swc-tags`, `swc-tag`) reusing `FocusgroupNavigationController` and `clear-button` for deletable tags, `invalid`, `disabled`, `readonly`, and keyboard Backspace/Delete removal. Family: Collections & navigation (read `badge`, `clear-button`, `action-group`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=715-2687` · React Spectrum S2 `TagGroup` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/tag`.

## P1: Wave 2 — Form Controls & Feedback

### B-14 Migrate `search` to gen2 · @s2-builder
Complete phases 1–8 building on `text-field` and `clear-button`, with `Escape` clear, search icon, and native form association. Family: Form fields (read `text-field`, `clear-button`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=13670-229` · React Spectrum S2 `SearchField` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/search`.

### B-15 Migrate `number-field` to gen2 · @s2-builder
Complete phases 1–8 building on `text-field` and `infield-button`, with `Intl.NumberFormat` formatting, `min`/`max`/`step` (including negative values and hold-to-repeat), and keyboard ArrowUp/ArrowDown/PageUp/PageDown/Home/End. Family: Form fields (read `text-field`, `infield-button`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=67507-450` · React Spectrum S2 `NumberField` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/stepper`.

### B-16 Migrate `slider` to gen2 · @s2-builder
Complete phases 1–8 reusing `FieldAssociationController`, `LabellingMixin`, and `Intl.NumberFormat`, supporting `min`/`max`/`step`, `filled`, `fill-start`, `editable`, `tick-step`, and pointer + keyboard scrubbing. Family: Form fields (read `meter`, `progress-bar`, `text-field`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=842-1056` · React Spectrum S2 `Slider` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/slider`.

### B-17 Migrate `picker-button` to gen2 · @s2-builder
Complete phases 1–8 reusing `ButtonBase`, `infield-button`, and chevron UI icon for `picker` and `combobox` triggers. Family: Form fields & Actions (read `infield-button`, `action-button`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=739-1453` · React Spectrum S2 `Picker` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/pickerbutton`.

### B-18 Migrate `toast` to gen2 · @s2-builder
Complete phases 1–8 reusing `close-button`, `dismissible-stack`, and live-region announcement semantics (`positive`, `negative`, `info`, `timeout`, action slot). Family: Status & feedback (read `alert-banner`, `popover`, `close-button`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=2666-4482` · React Spectrum S2 `Toast` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/toast`.

### B-19 Migrate `action-bar` to gen2 · @s2-builder
Complete phases 1–8 composing `action-group`, `close-button`, selection count slot, and `emphasized`/`sticky`/`fixed` variants. Family: Actions (read `action-group`, `close-button`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=28379-300` · React Spectrum S2 `ActionBar` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/actionbar`.

### B-36 Keystone broker: build each shared primitive once, before parallel builders fork it · @chief-of-staff
- **Problem:** 35 migrations remain, and the planner runs up to 3 builders in parallel. Many remaining components need shared code that does not exist in `gen2/packages/core` yet: focus trap and restore (modal, tray, dialog, alert-dialog, coachmark), typeahead and `aria-activedescendant` (picker, combobox, action-menu), a `SelectionController` (tags, table, swatch, action-bar), and a field-status helper (checkbox, switch, help-text, field-group). Parallel builders will each write a private copy. Tooltip already did this with trigger resolution (`Tooltip.base.ts:294`).
- **Outcome:** each missing primitive is built once in core, before its consumers start, and is tested against the contracts of its first 2 consumers. Builders reuse it instead of copying it.
- **Step 1 (read-only analysis, new files only):** add `scripts/keystone-map.js`. It reads the `B-NN` items in `docs/BACKLOG.md`, every `migration-plan.md` and `component-accessibility-specification.md` under `CONTRIBUTOR-DOCS/03_project-planning/03_components/`, and the controllers that exist in `gen2/packages/core/controllers/`. It finds needed primitives from a checked-in keyword table (for example "focus trap", "typeahead", "aria-activedescendant", "roving tabindex", "selection"). It writes `keystone-map.json` and a Markdown table: primitive, consumers (`B-NN`), the first wave that needs it, whether it already exists in core, and the recommended keystone order.
- **Step 2:** when 2 or more unstarted consumers need a missing primitive, the planner starts one keystone task first (@s2-builder). Its acceptance tests come from both consumers' a11y specs, and the consumer tasks wait for it.
- **Step 3:** an API council. The 2 consumer builders review the keystone API in the task channel thread before merge. Collision radar flags any new private copy of a listed primitive outside core.
- **Acceptance (Step 1):** `node --test` covers the parser and the keyword table. The output lists focus trap with at least 4 Wave 3 consumers and typeahead with picker, combobox, and action-menu. Output is the same on every run. Only new files change.
- **Metric:** private duplicate implementations of a listed primitive at merge (target 0). Median lead time per wave, before and after.

### B-37 swc-migrate: a consumer codemod compiled from the 31 migration guides · @s2-builder
- **Problem:** 31 gen2 components ship a `migration-guide.mdx` with structured Renamed, Removed, and `--mod-*` to `--swc-*` tables. Badge alone has 5 renamed rows, 3 removed rows, and about 15 custom property rows. Consumers apply every row by hand, and no tool checks that the tables stay accurate or readable by a machine.
- **Outcome:** a consumer runs one command and gets a reviewed diff from `sp-*` to `swc-*`. The tool changes tags, imports, and custom properties, and adds a TODO note at each default change or removed API. The guides become the single source for both the docs and the tool.
- **Step 1 (new package, new files only):** `gen2/packages/tools/swc-migrate/` with:
-   - a parser that reads the Renamed, Removed, and custom-property tables of every `migration-guide.mdx` into a generated `migration-map.json`
-   - a CLI, `swc-migrate [--write] [--strict] <glob>`, that changes `sp-x` to `swc-x` in opening and closing tags, changes import paths, and changes `--mod-*` to `--swc-*` in `.html`, `.css`, and Lit `html` templates in `.ts` files. For default changes and removed APIs, it adds a `swc-migrate:` TODO comment, for example where the badge default `variant` changes from `informative` to `neutral`. Dry run is the default and prints a unified diff.
- **Acceptance:** parser unit tests use the badge, button, and text-field guides. A fixture with `sp-badge`, `sp-button`, and `sp-status-light` migrates to markup with no `sp-` tags and has one TODO for each default change. `--strict` prints `file:line` for every table row it cannot parse and exits with a non-zero code. `yarn lint:gen2` passes.
- **Step 2:** a `lint:migration-guides` script runs the parser with `--strict`, so every new guide stays machine-readable. The `docs` migration phase then gets the map entry for free.
- **Step 3:** run the tool on the 1st-gen Storybook templates to generate the before and after snippets in each guide, and publish `migration-map.json` for the Generation twin bet and for consumers' own tools.
- **Metric:** the share of guide rows that the tool applies automatically (target 70% or more across the 31 guides), and the number of rows that still need manual work.

### B-38 Generation twin: differential fuzzing of sp-* vs swc-* with the migration guide as oracle · @qa-engineer
- **Idea:** drive the 1st-gen `sp-x` and the gen2 `swc-x` with the same seeded sequence of keys, pointer clicks, and attribute changes. After each step, record the ARIA snapshot, the focused element, the events fired, and the form value, then compare the two. A divergence passes only if a row in `migration-guide.mdx` or the component accessibility specification explains it. Any other divergence is reported as unexplained. The migration guide becomes an executable oracle. No other tool tests behavior across component generations this way.
- **Evidence:** Playwright already runs a 1st-gen project (`yarn test:a11y:1st`) and a gen2 project (`playwright.a11y.gen2.config.ts`). 31 gen2 a11y specs already use ARIA snapshots (145 assertions). The harness is mostly there; nothing compares the two generations.
- **Step 1 (new files only, not in default CI):** add a `gen2/test/twin/` harness with a hand-written tag and attribute map for `button`, `close-button`, and `tabs`. It runs seeded sequences of 50 steps and writes a JSON report and a Markdown summary that groups divergences by kind (role, name, state, focus, event, value). Each component gets an allowlist file in which every entry cites the guide or spec row that explains it. `--seed <n>` replays one run exactly.
- **Acceptance:** the same seed gives the same report. An injected regression in a fixture (remove `aria-selected` from a tab) is reported as unexplained. The 3 components run in less than 2 minutes. Lint and type check pass.
- **Step 2:** use `migration-map.json` from B-37 (swc-migrate) instead of the hand-written map, and run the twin in the `review` phase of every migration. The builder must fix each unexplained divergence or document it in the guide.
- **Step 3:** shrink each failing sequence to the smallest repro, and emit it as a Storybook play function in the component's test folder.
- **Metric:** unexplained divergences per migration at merge (target 0). 1st-gen consumer bug reports about behavior changes after each release.

## P1: Wave 3 — Overlays, Menus & Dialogs

### B-20 Migrate `underlay` to gen2 · @s2-builder
Complete phases 1–8 for modal backdrop scrim with `open`, click-to-dismiss event, and reduced-motion transition handling. Family: Overlays (read `popover`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=839-1128` · React Spectrum S2 `Modal / Underlay` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/underlay`.

### B-21 Migrate `overlay` to gen2 · @s2-builder
Complete phases 1–8 coordinating top-layer popover API, `PlacementController`, `TriggerPressController`, `HoverController`, `dismissible-stack`, and `PageScrollLockController`. Family: Overlays (read `popover`, `tooltip`, `menu`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=42086-5684` · React Spectrum S2 `Popover / DialogTrigger` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/overlay`.

### B-22 Migrate `modal` to gen2 · @s2-builder
Complete phases 1–8 composing `underlay`, `PageScrollLockController`, `dismissible-stack`, focus containment/restore, and responsive sizing. Family: Overlays (read `popover`, `underlay`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=839-1128` · React Spectrum S2 `Modal / Dialog` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/modal`.

### B-23 Migrate `tray` to gen2 · @s2-builder
Complete phases 1–8 for bottom-sheet overlay composing `underlay`, `PageScrollLockController`, and `dismissible-stack`. Family: Overlays (read `modal`, `popover`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=42086-5684` · React Spectrum S2 `Dialog / Popover` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/tray`.

### B-24 Migrate `dialog` to gen2 · @s2-builder
Complete phases 1–8 (`swc-dialog`, `swc-dialog-base`, `swc-dialog-wrapper`) with heading, hero, content, footer, button slots, `dismissable`, `size`, and `aria-labelledby`/`aria-describedby`. Family: Overlays (read `modal`, `popover`, `close-button`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=839-1128` · React Spectrum S2 `Dialog` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/dialog`.

### B-25 Migrate `alert-dialog` to gen2 · @s2-builder
Complete phases 1–8 building on `dialog` with `confirmation`, `information`, `warning`, `error`, and `destructive` variants and `role="alertdialog"`. Family: Overlays (read `dialog`, `button`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=21917-157` · React Spectrum S2 `AlertDialog` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/alertdialog`.

### B-26 Migrate `contextual-help` to gen2 · @s2-builder
Complete phases 1–8 composing `action-button` + `popover` with `info` and `help` variants, heading, content, and link slots. Family: Overlays (read `popover`, `action-button`, `tooltip`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=49480-1934` · React Spectrum S2 `ContextualHelp` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/contextualhelp`.

### B-27 Migrate `coachmark` to gen2 · @s2-builder
Complete phases 1–8 (`swc-coachmark`, `swc-coach-indicator`) composing `popover` for multi-step guided onboarding callouts. Family: Overlays (read `popover`, `action-button`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=37804-254` · React Spectrum S2 `CoachMark / Popover` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/coachmark`.

### B-28 Migrate `action-menu` to gen2 · @s2-builder
Complete phases 1–8 composing `action-button`, `menu`, `PlacementController`, `TriggerPressController`, and keyboard open/close focus restoration. Family: Overlays & Menus (read `menu`, `action-button`, `popover`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=37252-553` · React Spectrum S2 `ActionMenu / Menu` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/actionmenu`.

## P2: Wave 4 — Complex Composites & Color

### B-29 Migrate `picker` to gen2 · @s2-builder
Complete phases 1–8 composing `picker-button`, `menu`, `FieldAssociationController`, `LabellingMixin`, `FieldDescriptionMixin`, `PlacementController`, typeahead, and keyboard selection. Family: Form fields & Overlays (read `menu`, `picker-button`, `text-field`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=739-1453` · React Spectrum S2 `Picker` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/picker`.

### B-30 Migrate `combobox` to gen2 · @s2-builder
Complete phases 1–8 composing `text-field`, `picker-button`, `menu`, `PlacementController`, ARIA combobox pattern (`aria-activedescendant`, `aria-expanded`, `aria-controls`), and filtering/autocomplete. Family: Form fields & Overlays (read `picker`, `text-field`, `menu`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=727-2550` · React Spectrum S2 `ComboBox` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/combobox`.

### B-31 Migrate `color-field` to gen2 · @s2-builder
Complete phases 1–8 composing `text-field`, `swatch`, and `ColorController` for validated color string entry. Family: Color & Form fields (read `text-field`, `swatch`, `color-handle`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=717-2629` · React Spectrum S2 `ColorField` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/textfield`.

### B-32 Migrate `color-slider` to gen2 · @s2-builder
Complete phases 1–8 composing `ColorController`, `color-handle`, and `opacity-checkerboard` for 1D channel scrubbing (`hue`, `saturation`, `lightness`, `alpha`, `vertical`). Family: Color (read `color-handle`, `color-loupe`, `slider`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=36740-137` · React Spectrum S2 `ColorSlider` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/colorslider`.

### B-33 Migrate `color-area` to gen2 · @s2-builder
Complete phases 1–8 composing `ColorController`, `color-handle`, and `color-loupe` for 2D saturation/brightness selection with full 2D keyboard navigation. Family: Color (read `color-handle`, `color-loupe`, `color-slider`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=36734-2573` · React Spectrum S2 `ColorArea` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/colorarea`.

### B-34 Migrate `color-wheel` to gen2 · @s2-builder
Complete phases 1–8 composing `ColorController` and `color-handle` for circular hue selection with pointer and keyboard support. Family: Color (read `color-handle`, `color-slider`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=20606-73` · React Spectrum S2 `ColorWheel` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/colorwheel`.

### B-35 Migrate `table` to gen2 · @s2-builder
Complete phases 1–8 (`swc-table`, `swc-table-head`, `swc-table-head-cell`, `swc-table-body`, `swc-table-row`, `swc-table-cell`) with sortable columns, single/multiple row selection (`checkbox`), keyboard grid navigation, and `emphasized`/`quiet`/`density` variants. Family: Collections & navigation (read `checkbox`, `accordion`, `tabs`). Call `update_task_phase` for each phase. Sources: Figma S2 `https://www.figma.com/design/Mngz9H7WZLbrCvGQf3GnsY/S2---Web?node-id=54024-574` · React Spectrum S2 `TableView` (`React Spectrum (S2)` MCP) · Spectrum CSS `../spectrum-css/components/table`.

### B-39 Spec overlay: onion-skin the S2 Figma frame over the live gen2 story · @designer
- **Problem:** gen2 is a Spectrum 2 redesign, so 1st-gen VRT cannot tell if a gen2 story matches S2. `migration-prep` already requires a PNG of the `S2 / Web` Component frame, but reviewers compare it to Storybook by eye, in two windows. Spacing and corner-radius drift is found late, or not at all.
- **Outcome:** a designer or builder turns on one toggle and sees the S2 spec laid directly over the live gen2 story. Drift shows up as a bright halo, and nobody needs to switch windows.
- **Step 1 (new files in `gen2/packages/swc/.storybook/`):** a toolbar addon named Spec overlay. When a story sets `parameters.specOverlay` to a PNG under `CONTRIBUTOR-DOCS/03_project-planning/03_components/<component>/spec/`, the toggle draws the PNG over the canvas. Controls: an opacity slider, a difference blend mode, and nudge with the arrow keys (1px, or 10px with Shift). Ship it for the badge and button Options stories.
- **Acceptance:** the toggle is a real button with `aria-pressed`, the slider has a visible label, and Escape turns the overlay off and returns focus to the toggle. It works in Light and Dark themes. Stories without the parameter do not change. It is visible only with the `dev` tag. `yarn lint:gen2` and `yarn type-check:gen2` pass.
- **Step 2:** in the `plan` phase, get the frame with the Figma MCP `get_screenshot` tool and save it in `spec/`, so every migration gets an overlay without extra work.
- **Step 3:** compute a pixel-difference score for each Options story at the matched size, and post it in the `review` phase. A score above the threshold asks @designer for a critique.
- **Metric:** design-review round trips per migration, and the share of visual fixes found before the PR instead of after.
