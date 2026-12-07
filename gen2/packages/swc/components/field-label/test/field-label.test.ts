/**
 * Copyright 2026 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */

import { html } from 'lit';
import { expect, userEvent, waitFor } from '@storybook/test';
import type { Meta, StoryObj as Story } from '@storybook/web-components';
import {
  ensureDocumentHasFocus,
  getComponent,
  getComponents,
  withWarningSpy,
} from '@swc-test-helpers/dom';

import type { FieldLabel } from '@adobe/spectrum-wc/components/field-label/FieldLabel.js';
import type { TextField } from '@adobe/spectrum-wc/components/text-field/TextField.js';
import {
  FIELD_LABEL_SIDE_ALIGNED,
  FIELD_LABEL_VALID_SIZES,
} from '@adobe/spectrum-wc-core/components/field-label/index.js';

import '@adobe/spectrum-wc/components/field-label/swc-field-label.js';
import '@adobe/spectrum-wc/components/text-field/swc-text-field.js';

import meta, {
  Disabled,
  ForFieldComponent,
  ForNativeControl,
  InFieldLabelSlot,
  Overview,
  Required,
} from '../stories/field-label.stories.js';

// This file defines dev-only test stories that reuse the main story metadata.
export default {
  ...meta,
  title: 'Field label/Tests',
  parameters: {
    ...meta.parameters,
    docs: { disable: true, page: null },
  },
  tags: ['!autodocs', 'dev'],
} as Meta;

const getInput = (canvasElement: HTMLElement): HTMLInputElement =>
  canvasElement.querySelector('input') as HTMLInputElement;

const REQUIRED_TEXT_SELECTOR = '.swc-VisuallyHidden';
const INDICATOR_SELECTOR = '.swc-FieldLabel-requiredIndicator';

// ──────────────────────────────────────────────────────────────
// TEST: Defaults
// ──────────────────────────────────────────────────────────────

export const OverviewTest: Story = {
  ...Overview,
  play: async ({ canvasElement, step }) => {
    const label = await getComponent<FieldLabel>(
      canvasElement,
      'swc-field-label'
    );

    await step('renders expected default values', async () => {
      expect(label.size, 'default size is m').toBe('m');
      expect(label.required, 'not required by default').toBe(false);
      expect(label.disabled, 'not disabled by default').toBe(false);
      expect(label.sideAligned, 'not side aligned by default').toBeUndefined();
      expect(
        label.shadowRoot?.querySelector(INDICATOR_SELECTOR),
        'no required indicator by default'
      ).toBeNull();
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Properties / Attributes
// ──────────────────────────────────────────────────────────────

export const PropertyMutationTest: Story = {
  ...Overview,
  play: async ({ canvasElement, step }) => {
    const label = await getComponent<FieldLabel>(
      canvasElement,
      'swc-field-label'
    );

    await step('required and disabled reflect to attributes', async () => {
      label.required = true;
      label.disabled = true;
      await label.updateComplete;
      expect(label.hasAttribute('required'), 'required attribute').toBe(true);
      expect(label.hasAttribute('disabled'), 'disabled attribute').toBe(true);

      label.required = false;
      label.disabled = false;
      await label.updateComplete;
      expect(label.hasAttribute('required'), 'required removed').toBe(false);
      expect(label.hasAttribute('disabled'), 'disabled removed').toBe(false);
    });

    await step('side-aligned and size reflect to attributes', async () => {
      for (const value of FIELD_LABEL_SIDE_ALIGNED) {
        label.sideAligned = value;
        await label.updateComplete;
        expect(
          label.getAttribute('side-aligned'),
          `side-aligned ${value}`
        ).toBe(value);
      }
      for (const size of FIELD_LABEL_VALID_SIZES) {
        label.size = size;
        await label.updateComplete;
        expect(label.getAttribute('size'), `size ${size}`).toBe(size);
      }
    });
  },
};

export const InvalidValuesTest: Story = {
  ...Overview,
  play: async ({ canvasElement, step }) => {
    const label = await getComponent<FieldLabel>(
      canvasElement,
      'swc-field-label'
    );

    await step('warns in development for an invalid side-aligned', async () => {
      await withWarningSpy(async (warnCalls) => {
        label.sideAligned = 'middle' as FieldLabel['sideAligned'];
        await label.updateComplete;
        expect(warnCalls.length, 'warns for a wrong value').toBeGreaterThan(0);
      });
      await withWarningSpy(async (warnCalls) => {
        label.sideAligned = '' as FieldLabel['sideAligned'];
        await label.updateComplete;
        expect(warnCalls.length, 'warns for an empty value').toBeGreaterThan(0);
      });
    });

    await step('warns in development for an invalid size', async () => {
      await withWarningSpy(async (warnCalls) => {
        label.sideAligned = undefined;
        label.size = 'xxl' as FieldLabel['size'];
        await label.updateComplete;
        expect(warnCalls.length, 'warns once').toBeGreaterThan(0);
      });
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Required indicator
// ──────────────────────────────────────────────────────────────

export const RequiredTest: Story = {
  ...Required,
  play: async ({ canvasElement, step }) => {
    const labels = await getComponents<FieldLabel>(
      canvasElement,
      'swc-field-label'
    );

    await step('shows the indicator and the text for every size', async () => {
      expect(labels.length, 'one label per size').toBe(
        FIELD_LABEL_VALID_SIZES.length
      );
      for (const label of labels) {
        const indicator = label.shadowRoot?.querySelector(INDICATOR_SELECTOR);
        expect(indicator, `${label.size} indicator`).toBeTruthy();
        expect(
          indicator?.getAttribute('aria-hidden'),
          `${label.size} icon is decorative`
        ).toBe('true');
        expect(
          label.shadowRoot
            ?.querySelector(REQUIRED_TEXT_SELECTOR)
            ?.textContent?.trim(),
          `${label.size} states the requirement in text`
        ).toBe('(required)');
      }
    });

    await step('removes the indicator and the text again', async () => {
      const [label] = labels;
      label.required = false;
      await label.updateComplete;
      expect(label.shadowRoot?.querySelector(INDICATOR_SELECTOR)).toBeNull();
      expect(
        label.shadowRoot?.querySelector(REQUIRED_TEXT_SELECTOR)
      ).toBeNull();
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Association
// ──────────────────────────────────────────────────────────────

export const ForNativeControlTest: Story = {
  ...ForNativeControl,
  play: async ({ canvasElement, step }) => {
    const label = await getComponent<FieldLabel>(
      canvasElement,
      'swc-field-label'
    );
    const input = getInput(canvasElement);

    await step('names the native control through aria-labelledby', async () => {
      expect(label.id, 'label gets an id').toBeTruthy();
      expect(input.getAttribute('aria-labelledby'), 'input is labelled').toBe(
        label.id
      );
    });

    await step('removes only its own id when `for` is cleared', async () => {
      input.setAttribute('aria-labelledby', `other ${label.id}`);
      label.for = undefined;
      await label.updateComplete;
      expect(input.getAttribute('aria-labelledby'), 'other id stays').toBe(
        'other'
      );
    });

    await step('removes the attribute when nothing is left', async () => {
      input.removeAttribute('aria-labelledby');
      label.for = input.id;
      await label.updateComplete;
      expect(input.getAttribute('aria-labelledby')).toBe(label.id);
      label.for = undefined;
      await label.updateComplete;
      expect(input.hasAttribute('aria-labelledby')).toBe(false);
    });
  },
};

export const ForFieldComponentTest: Story = {
  ...ForFieldComponent,
  play: async ({ canvasElement, step }) => {
    const label = await getComponent<FieldLabel>(
      canvasElement,
      'swc-field-label'
    );
    const field = await getComponent<TextField>(
      canvasElement,
      'swc-text-field'
    );

    await step('names a field through accessibleLabelledby', async () => {
      expect(field.accessibleLabelledby, 'field is labelled').toBe(label.id);
      await waitFor(() =>
        expect(
          field.shadowRoot?.querySelector('input')?.ariaLabelledByElements,
          'inner input is labelled'
        ).toEqual([label])
      );
    });

    await step('clears the field when the label leaves', async () => {
      label.remove();
      await waitFor(() =>
        expect(field.accessibleLabelledby, 'field is unlabelled').toBeFalsy()
      );
    });
  },
};

export const ForResolutionTest: Story = {
  render: () => html`
    <swc-field-label id="fixed-id" for="first">First</swc-field-label>
    <input id="first" type="text" />
    <input id="second" type="text" />
  `,
  play: async ({ canvasElement, step }) => {
    const label = await getComponent<FieldLabel>(
      canvasElement,
      'swc-field-label'
    );
    const first = canvasElement.querySelector('#first') as HTMLInputElement;
    const second = canvasElement.querySelector('#second') as HTMLInputElement;

    await step('keeps an author-supplied id', async () => {
      expect(label.id).toBe('fixed-id');
      expect(first.getAttribute('aria-labelledby')).toBe('fixed-id');
    });

    await step('moves the name when `for` changes', async () => {
      label.for = 'second';
      await label.updateComplete;
      expect(first.hasAttribute('aria-labelledby'), 'old target').toBe(false);
      expect(second.getAttribute('aria-labelledby'), 'new target').toBe(
        'fixed-id'
      );
    });

    await step('finds a control that is added later', async () => {
      label.for = 'late';
      await label.updateComplete;
      const late = document.createElement('input');
      late.id = 'late';
      canvasElement.append(late);
      await waitFor(() =>
        expect(late.getAttribute('aria-labelledby'), 'late target').toBe(
          'fixed-id'
        )
      );
    });

    await step('follows a control whose id changes', async () => {
      const late = canvasElement.querySelector('#late') as HTMLInputElement;
      late.id = 'renamed';
      await waitFor(() =>
        expect(late.hasAttribute('aria-labelledby'), 'old id unnamed').toBe(
          false
        )
      );
      label.for = 'renamed';
      await label.updateComplete;
      expect(late.getAttribute('aria-labelledby')).toBe('fixed-id');
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Interaction
// ──────────────────────────────────────────────────────────────

export const ClickFocusTest: Story = {
  ...ForNativeControl,
  play: async ({ canvasElement, step }) => {
    ensureDocumentHasFocus(canvasElement);
    const label = await getComponent<FieldLabel>(
      canvasElement,
      'swc-field-label'
    );
    const input = getInput(canvasElement);

    await step('moves focus to the control on click', async () => {
      await userEvent.click(label);
      await waitFor(() =>
        expect(document.activeElement, 'input is focused').toBe(input)
      );
    });

    await step('does not move focus when the click is prevented', async () => {
      input.blur();
      // An ancestor in the bubbling phase must be able to cancel the focus.
      canvasElement.addEventListener(
        'click',
        (event) => event.preventDefault(),
        { once: true }
      );
      await userEvent.click(label);
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(document.activeElement, 'focus stays put').not.toBe(input);
    });

    await step('leaves focus alone when an ancestor moves it', async () => {
      const other = document.createElement('button');
      canvasElement.append(other);
      canvasElement.addEventListener('click', () => other.focus(), {
        once: true,
      });
      await userEvent.click(label);
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(document.activeElement, 'ancestor choice wins').toBe(other);
      other.remove();
    });

    await step(
      'leaves focus on a clicked control inside the label',
      async () => {
        const inner = document.createElement('button');
        inner.textContent = 'Info';
        label.append(inner);
        await userEvent.click(inner);
        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(document.activeElement, 'inner control keeps focus').toBe(inner);
        inner.remove();
      }
    );

    await step('focuses the control that was pointed at on click', async () => {
      input.blur();
      const other = document.createElement('input');
      other.id = 'other-input';
      canvasElement.append(other);
      canvasElement.addEventListener('click', () => (label.for = other.id), {
        once: true,
      });
      await userEvent.click(label);
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(document.activeElement, 'original target is not focused').not.toBe(
        other
      );
      expect(document.activeElement, 'retargeted control stays put').not.toBe(
        input
      );
      label.for = input.id;
      other.remove();
    });

    await step('ignores a listener that enables the label', async () => {
      input.blur();
      label.disabled = true;
      canvasElement.addEventListener('click', () => (label.disabled = false), {
        once: true,
      });
      await userEvent.click(label);
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(document.activeElement, 'disabled at click time').not.toBe(input);
      label.disabled = false;
    });

    await step(
      'leaves focus on a clicked control in a slotted shadow root',
      async () => {
        const host = document.createElement('div');
        const button = document.createElement('button');
        button.textContent = 'Info';
        host.attachShadow({ mode: 'open' }).append(button);
        label.append(host);
        await userEvent.click(button);
        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(
          host.shadowRoot?.activeElement,
          'shadow button keeps focus'
        ).toBe(button);
        host.remove();
      }
    );

    await step(
      'leaves focus alone when an ancestor moves it inside one shadow root',
      async () => {
        const host = document.createElement('div');
        const root = host.attachShadow({ mode: 'open' });
        root.innerHTML = `<swc-field-label for="a">A</swc-field-label><input id="a" /><input id="b" />`;
        canvasElement.append(host);
        const shadowLabel = root.querySelector('swc-field-label') as FieldLabel;
        const second = root.querySelector('#b') as HTMLInputElement;
        await shadowLabel.updateComplete;
        root.addEventListener('click', () => second.focus(), { once: true });
        await userEvent.click(shadowLabel);
        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(root.activeElement, 'ancestor choice wins').toBe(second);
        host.remove();
      }
    );
  },
};

export const InFieldLabelSlotTest: Story = {
  ...InFieldLabelSlot,
  play: async ({ canvasElement, step }) => {
    ensureDocumentHasFocus(canvasElement);
    const label = await getComponent<FieldLabel>(
      canvasElement,
      'swc-field-label'
    );
    const field = await getComponent<TextField>(
      canvasElement,
      'swc-text-field'
    );

    await step('moves focus into the field on click', async () => {
      await userEvent.click(label);
      await waitFor(() =>
        expect(
          field.shadowRoot?.activeElement?.tagName,
          'the field input is focused'
        ).toBe('INPUT')
      );
    });
  },
};

export const ClickFocusFieldTest: Story = {
  ...ForFieldComponent,
  play: async ({ canvasElement, step }) => {
    ensureDocumentHasFocus(canvasElement);
    const label = await getComponent<FieldLabel>(
      canvasElement,
      'swc-field-label'
    );
    const field = await getComponent<TextField>(
      canvasElement,
      'swc-text-field'
    );

    await step('moves focus into the field on click', async () => {
      await userEvent.click(label);
      await waitFor(() =>
        expect(
          field.shadowRoot?.activeElement?.tagName,
          'the field input is focused'
        ).toBe('INPUT')
      );
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: States
// ──────────────────────────────────────────────────────────────

export const DisabledTest: Story = {
  ...Disabled,
  render: (args) => html`
    <swc-field-label for="disabled-input" ?disabled=${args.disabled}>
      Disabled label
    </swc-field-label>
    <input id="disabled-input" type="text" />
    <swc-field-label id="enabled-label">Enabled label</swc-field-label>
  `,
  play: async ({ canvasElement, step }) => {
    ensureDocumentHasFocus(canvasElement);
    const [label, enabled] = await getComponents<FieldLabel>(
      canvasElement,
      'swc-field-label'
    );
    const input = getInput(canvasElement);

    await step('dims the label compared to an enabled label', async () => {
      expect(label.hasAttribute('disabled'), 'disabled reflects').toBe(true);
      expect(
        getComputedStyle(label).color,
        'disabled color differs from the enabled color'
      ).not.toBe(getComputedStyle(enabled).color);
    });

    await step('does not move focus on click', async () => {
      await userEvent.click(label);
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(document.activeElement, 'input is not focused').not.toBe(input);
    });

    await step('moves focus again once enabled', async () => {
      label.disabled = false;
      await label.updateComplete;
      await userEvent.click(label);
      await waitFor(() =>
        expect(document.activeElement, 'input is focused').toBe(input)
      );
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Side aligned
// ──────────────────────────────────────────────────────────────

export const SideAlignedTest: Story = {
  render: () => html`
    <div>
      <swc-field-label id="plain" for="plain-input">Plain</swc-field-label>
      <input id="plain-input" type="text" />
    </div>
    <div>
      <swc-field-label id="start" side-aligned="start" for="start-input">
        Start
      </swc-field-label>
      <input id="start-input" type="text" />
    </div>
    <div>
      <swc-field-label id="end" side-aligned="end" for="end-input">
        End
      </swc-field-label>
      <input id="end-input" type="text" />
    </div>
  `,
  play: async ({ canvasElement, step }) => {
    const [plain, start, end] = await getComponents<FieldLabel>(
      canvasElement,
      'swc-field-label'
    );

    await step('lays out inline only when side aligned', async () => {
      expect(getComputedStyle(plain).display, 'plain is block').toBe('block');
      expect(getComputedStyle(start).display, 'start is inline').toBe(
        'inline-block'
      );
      expect(getComputedStyle(end).display, 'end is inline').toBe(
        'inline-block'
      );
      expect(
        getComputedStyle(plain).marginInlineEnd,
        'plain has no side gap'
      ).toBe('0px');
      expect(
        getComputedStyle(start).marginInlineEnd,
        'start has a side gap'
      ).not.toBe('0px');
    });

    await step('aligns text to the end only for `end`', async () => {
      expect(getComputedStyle(start).textAlign, 'start').toBe('start');
      expect(getComputedStyle(end).textAlign, 'end').toBe('end');
    });

    await step('ignores a value that is not valid', async () => {
      await withWarningSpy(async () => {
        plain.sideAligned = '' as FieldLabel['sideAligned'];
        await plain.updateComplete;
      });
      expect(getComputedStyle(plain).display, 'stays block').toBe('block');
      plain.sideAligned = undefined;
    });

    await step('stays hidden when side aligned', async () => {
      start.hidden = true;
      expect(getComputedStyle(start).display, 'hidden wins').toBe('none');
      start.hidden = false;
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Association edge cases
// ──────────────────────────────────────────────────────────────

export const AssociationEdgeCasesTest: Story = {
  render: () => html`
    <div id="host">
      <swc-field-label for="a">A</swc-field-label>
      <swc-field-label for="a">Also A</swc-field-label>
      <input id="a" type="text" />
    </div>
  `,
  play: async ({ canvasElement, step }) => {
    const [first, second] = await getComponents<FieldLabel>(
      canvasElement,
      'swc-field-label'
    );
    const input = getInput(canvasElement);

    await step('gives each label a unique generated id', async () => {
      await first.updateComplete;
      await second.updateComplete;
      expect(first.id, 'first id').toBeTruthy();
      expect(second.id, 'second id').toBeTruthy();
      expect(first.id, 'ids differ').not.toBe(second.id);
      expect(input.getAttribute('aria-labelledby')?.split(' ').sort()).toEqual(
        [first.id, second.id].sort()
      );
    });

    await step('skips a generated id that is already taken', async () => {
      const first = document.createElement('swc-field-label') as FieldLabel;
      first.for = 'a';
      canvasElement.append(first);
      await first.updateComplete;
      const counter = Number(first.id.replace('swc-field-label-', ''));
      first.remove();
      // The counter only grows, so the next generated id is `counter + 1`.
      const taken = document.createElement('div');
      taken.id = `swc-field-label-${counter + 1}`;
      canvasElement.append(taken);
      const probe = document.createElement('swc-field-label') as FieldLabel;
      probe.for = 'a';
      canvasElement.append(probe);
      await probe.updateComplete;
      expect(probe.id, 'generated id is free').not.toBe(taken.id);
      expect(
        canvasElement.querySelectorAll(`#${CSS.escape(probe.id)}`).length,
        'generated id is unique'
      ).toBe(1);
      probe.remove();
      taken.remove();
    });

    await step('keeps an id the consumer already wrote', async () => {
      const mine = document.createElement('swc-field-label') as FieldLabel;
      mine.id = 'mine';
      input.setAttribute('aria-labelledby', `${first.id} ${second.id} mine`);
      canvasElement.append(mine);
      mine.for = 'a';
      await mine.updateComplete;
      mine.remove();
      await waitFor(() =>
        expect(
          input.getAttribute('aria-labelledby')?.split(' '),
          'consumer token stays'
        ).toContain('mine')
      );
    });

    await step('keeps a consumer token that has extra whitespace', async () => {
      const mine = document.createElement('swc-field-label') as FieldLabel;
      mine.id = 'spaced';
      input.setAttribute('aria-labelledby', `  ${first.id}   spaced `);
      canvasElement.append(mine);
      mine.for = 'a';
      await mine.updateComplete;
      mine.remove();
      await waitFor(() =>
        expect(
          input.getAttribute('aria-labelledby')?.split(/\s+/),
          'consumer token stays'
        ).toContain('spaced')
      );
    });

    await step('keeps the name when the label id is removed', async () => {
      input.setAttribute('aria-labelledby', `${first.id} ${second.id}`);
      second.removeAttribute('id');
      await waitFor(() => expect(second.id, 'id is generated').toBeTruthy());
      await waitFor(() =>
        expect(
          input.getAttribute('aria-labelledby')?.split(' ').sort(),
          'name points at the new id'
        ).toEqual([first.id, second.id].sort())
      );
    });

    await step('removes the name when the label leaves', async () => {
      first.remove();
      second.remove();
      await waitFor(() =>
        expect(input.getAttribute('aria-labelledby') ?? '').not.toContain(
          'swc-field-label-'
        )
      );
    });
  },
};

export const ElementReferencesTest: Story = {
  render: () => html`
    <span id="part">Part</span>
    <input id="el" type="text" />
  `,
  play: async ({ canvasElement, step }) => {
    const part = canvasElement.querySelector('#part') as HTMLElement;
    const input = getInput(canvasElement);

    await step('keeps element references the control already has', async () => {
      input.ariaLabelledByElements = [part];
      const label = document.createElement('swc-field-label') as FieldLabel;
      label.for = 'el';
      label.textContent = 'Name';
      canvasElement.append(label);
      await label.updateComplete;
      expect(input.ariaLabelledByElements, 'both names').toEqual([part, label]);

      label.remove();
      await waitFor(() =>
        expect(input.ariaLabelledByElements, 'only the label leaves').toEqual([
          part,
        ])
      );
    });
  },
};

export const LateUpgradeTest: Story = {
  render: () => html`
    <div id="slot"></div>
  `,
  play: async ({ canvasElement, step }) => {
    const tag = `swc-late-field-${Math.random().toString(36).slice(2, 8)}`;
    const host = canvasElement.querySelector('#slot') as HTMLElement;
    host.innerHTML = `
      <swc-field-label id="late-label" for="late-field">Late</swc-field-label>
      <${tag} id="late-field"></${tag}>
    `;
    const label = host.querySelector('swc-field-label') as FieldLabel;
    const field = host.querySelector(tag) as HTMLElement & {
      accessibleLabelledby?: string;
    };

    await step('names the element through the attribute first', async () => {
      await label.updateComplete;
      expect(field.getAttribute('aria-labelledby')).toBe('late-label');
    });

    await step('switches to the property after the upgrade', async () => {
      customElements.define(
        tag,
        class extends HTMLElement {
          accessibleLabelledby: string | undefined = undefined;
        }
      );
      await waitFor(() =>
        expect(field.accessibleLabelledby, 'property is set').toBe('late-label')
      );
      expect(
        field.hasAttribute('aria-labelledby'),
        'attribute is removed'
      ).toBe(false);
    });
  },
};
