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
import { expect } from '@storybook/test';
import type { Meta, StoryObj as Story } from '@storybook/web-components';
import { fixture, getComponent, withWarningSpy } from '@swc-test-helpers/dom';

import { FieldGroup } from '@adobe/spectrum-wc/field-group';

import '@adobe/spectrum-wc/components/field-group/swc-field-group.js';

import meta, { Invalid, Playground } from '../stories/field-group.stories.js';

/** An element carrying the ARIA element-reflection properties this file asserts on. */
type ReflectedAriaElement = Element & {
  ariaLabelledByElements: Element[] | null;
  ariaDescribedByElements: Element[] | null;
};

// This file defines dev-only test stories that reuse the main story metadata.
export default {
  ...meta,
  title: 'Field group/Tests - field group',
  parameters: {
    ...meta.parameters,
    docs: { disable: true, page: null },
  },
  tags: ['!autodocs', 'dev'],
} as Meta;

// ──────────────────────────────────────────────────────────────
// TEST: Defaults
// ──────────────────────────────────────────────────────────────

export const OverviewTest: Story = {
  ...Playground,
  play: async ({ canvasElement }) => {
    const group = await getComponent<FieldGroup>(
      canvasElement,
      'swc-field-group'
    );

    expect(group, 'renders a swc-field-group').toBeInstanceOf(FieldGroup);
    expect(group.orientation, 'default orientation is vertical').toBe(
      'vertical'
    );
    expect(group.invalid, 'is not invalid by default').toBe(false);
    expect(group.size, 'default size is m').toBe('m');
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: role="group" lives on the rendered wrapper, not the host
// ──────────────────────────────────────────────────────────────

export const RoleWiringTest: Story = {
  ...Playground,
  play: async ({ canvasElement }) => {
    const group = await getComponent<FieldGroup>(
      canvasElement,
      'swc-field-group'
    );
    const wrapper = group.shadowRoot?.querySelector('.swc-FieldGroup');

    expect(group.getAttribute('role'), 'host carries no role').toBeNull();
    expect(wrapper?.getAttribute('role')).toBe('group');
    expect(group.roleElement, 'roleElement is the wrapper').toBe(wrapper);

    const items = group.shadowRoot?.querySelector('.swc-FieldGroup-items');
    expect(items?.getAttribute('role')).toBeNull();
    const slot = items?.querySelector('slot:not([name])');
    expect(slot, 'light DOM items render in the default slot').not.toBeNull();
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Orientation
// ──────────────────────────────────────────────────────────────

export const OrientationTest: Story = {
  ...Playground,
  play: async ({ canvasElement, step }) => {
    const group = await getComponent<FieldGroup>(
      canvasElement,
      'swc-field-group'
    );
    const items = group.shadowRoot!.querySelector(
      '.swc-FieldGroup-items'
    ) as HTMLElement;

    await step('lays items out in a column by default', () => {
      expect(getComputedStyle(items).flexDirection).toBe('column');
    });

    await step('reflects and lays out horizontal in a row', async () => {
      group.orientation = 'horizontal';
      await group.updateComplete;
      expect(group.getAttribute('orientation')).toBe('horizontal');
      expect(getComputedStyle(items).flexDirection).toBe('row');
    });

    await step('keeps an invalid value and warns once', () =>
      withWarningSpy(async (warnCalls) => {
        group.setAttribute('orientation', 'diagonal');
        await group.updateComplete;
        expect(group.getAttribute('orientation')).toBe('diagonal');
        expect(warnCalls[0]?.[0]).toBe(group);
        expect(String(warnCalls[0]?.[1] ?? '')).toMatch(
          /"orientation".*"diagonal"/
        );
      })
    );
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Size
// ──────────────────────────────────────────────────────────────

export const SizeTest: Story = {
  ...Playground,
  play: async ({ canvasElement }) => {
    const group = await getComponent<FieldGroup>(
      canvasElement,
      'swc-field-group'
    );
    const items = group.shadowRoot!.querySelector(
      '.swc-FieldGroup-items'
    ) as HTMLElement;
    const gapAt = async (size: string): Promise<string> => {
      group.setAttribute('size', size);
      await group.updateComplete;
      return getComputedStyle(items).rowGap;
    };

    const gaps = [await gapAt('s'), await gapAt('m'), await gapAt('xl')];
    expect(
      Number.parseFloat(gaps[0]),
      'small gap is smaller than medium'
    ).toBeLessThan(Number.parseFloat(gaps[1]));
    expect(
      Number.parseFloat(gaps[2]),
      'extra-large gap is larger than medium'
    ).toBeGreaterThan(Number.parseFloat(gaps[1]));
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Naming
// ──────────────────────────────────────────────────────────────

export const NamingTest: Story = {
  render: () => html`
    <swc-field-group accessible-label="Notifications">
      <label>
        <input type="checkbox" />
        Email
      </label>
    </swc-field-group>
    <h4 id="naming-heading">Contact</h4>
    <swc-field-group accessible-labelledby="naming-heading">
      <label>
        <input type="checkbox" />
        Email
      </label>
    </swc-field-group>
  `,
  play: async ({ canvasElement }) => {
    const [labelled, labelledBy] = Array.from(
      canvasElement.querySelectorAll<FieldGroup>('swc-field-group')
    );
    await Promise.all([labelled.updateComplete, labelledBy.updateComplete]);

    expect(
      (labelled.roleElement as HTMLElement).getAttribute('aria-label'),
      'accessible-label names the role element'
    ).toBe('Notifications');
    expect(
      (labelledBy.roleElement as ReflectedAriaElement).ariaLabelledByElements,
      'accessible-labelledby points at the heading'
    ).toEqual([canvasElement.querySelector('#naming-heading')]);
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Invalid conveys state beyond color and swaps the description
// ──────────────────────────────────────────────────────────────

export const InvalidTest: Story = {
  ...Invalid,
  play: async ({ canvasElement, step }) => {
    const group = await getComponent<FieldGroup>(
      canvasElement,
      'swc-field-group'
    );
    const root = group.shadowRoot!;

    await step('reflects invalid and shows the error icon', () => {
      expect(group.hasAttribute('invalid')).toBe(true);
      expect(
        root.querySelector('swc-icon'),
        'error icon renders next to the error text'
      ).not.toBeNull();
    });

    await step('describes the group with the error text', () => {
      expect(
        (group.roleElement as ReflectedAriaElement).ariaDescribedByElements,
        'the error text container describes the group'
      ).toEqual([root.querySelector('.swc-FormFieldErrorText')]);
      const slot = root.querySelector<HTMLSlotElement>(
        'slot[name="error-text"]'
      );
      expect(slot?.assignedNodes()[0]?.textContent).toBe(
        'Select at least one way to be notified.'
      );
    });

    await step('does not set aria-invalid on role="group"', () => {
      expect(group.roleElement?.hasAttribute('aria-invalid')).toBe(false);
    });

    await step('swaps back to the description when valid again', async () => {
      group.invalid = false;
      await group.updateComplete;
      expect(root.querySelector('swc-icon'), 'icon is removed').toBeNull();
      expect(
        (group.roleElement as ReflectedAriaElement).ariaDescribedByElements
      ).toEqual([root.querySelector('.swc-FormFieldDescription')]);
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Dev warning when invalid has no error text
// ──────────────────────────────────────────────────────────────

export const InvalidWithoutErrorTextTest: Story = {
  play: async ({ step }) => {
    await step('warns when invalid has no error-text content', () =>
      withWarningSpy(async (calls) => {
        const group = await fixture<FieldGroup>(html`
          <swc-field-group accessible-label="Notifications" invalid>
            <label>
              <input type="checkbox" />
              Email
            </label>
          </swc-field-group>
        `);
        try {
          await group.updateComplete;
          const messages = calls.map(([, message]) => String(message));
          expect(messages.some((m) => m.includes('error-text'))).toBe(true);
        } finally {
          group.remove();
        }
      })
    );

    await step('does not warn when error-text is provided', () =>
      withWarningSpy(async (calls) => {
        const group = await fixture<FieldGroup>(html`
          <swc-field-group accessible-label="Notifications" invalid>
            <span slot="error-text">Choose one.</span>
            <label>
              <input type="checkbox" />
              Email
            </label>
          </swc-field-group>
        `);
        try {
          await group.updateComplete;
          const messages = calls.map(([, message]) => String(message));
          expect(messages.some((m) => m.includes('error-text'))).toBe(false);
        } finally {
          group.remove();
        }
      })
    );
  },
};
