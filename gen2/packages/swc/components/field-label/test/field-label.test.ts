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
        expect(warnCalls.length, 'warns once').toBeGreaterThan(0);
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
      expect(document.activeElement, 'input is focused').toBe(input);
    });

    await step('does not move focus when the click is prevented', async () => {
      input.blur();
      // Capture on an ancestor so it runs before the label's own handler.
      canvasElement.addEventListener(
        'click',
        (event) => event.preventDefault(),
        {
          capture: true,
          once: true,
        }
      );
      await userEvent.click(label);
      expect(document.activeElement, 'focus stays put').not.toBe(input);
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
      expect(
        field.shadowRoot?.activeElement?.tagName,
        'the field input is focused'
      ).toBe('INPUT');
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
      expect(document.activeElement, 'input is not focused').not.toBe(input);
    });

    await step('moves focus again once enabled', async () => {
      label.disabled = false;
      await label.updateComplete;
      await userEvent.click(label);
      expect(document.activeElement, 'input is focused').toBe(input);
    });
  },
};
