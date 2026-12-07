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
import {
  fixture,
  getComponent,
  getComponents,
  withWarningSpy,
} from '@swc-test-helpers/dom';

import { HelpText } from '@adobe/spectrum-wc/components/help-text';
import { TextField } from '@adobe/spectrum-wc/components/text-field';

import '@adobe/spectrum-wc/components/help-text/swc-help-text.js';
import '@adobe/spectrum-wc/components/text-field/swc-text-field.js';

import meta, {
  Accessibility,
  Disabled,
  Icon,
  Overview,
  Sizes,
  Variants,
} from '../stories/help-text.stories.js';

export default {
  ...meta,
  title: 'Help text/Tests',
  parameters: {
    ...meta.parameters,
    docs: { disable: true, page: null },
  },
  tags: ['!autodocs', 'dev'],
} as Meta;

// The content color is set on the inner element, not the host.
const innerText = (helpText: HelpText): Element => {
  const inner = helpText.shadowRoot?.querySelector('.swc-HelpText');
  if (!inner) {
    throw new Error('.swc-HelpText not found');
  }
  return inner;
};

// ──────────────────────────────────────────────────────────────
// TEST: Defaults
// ──────────────────────────────────────────────────────────────

export const OverviewTest: Story = {
  ...Overview,
  play: async ({ canvasElement, step }) => {
    const helpText = await getComponent<HelpText>(
      canvasElement,
      'swc-help-text'
    );

    await step('defaults to neutral, medium, enabled, no icon', async () => {
      expect(helpText.variant, 'variant').toBe('neutral');
      expect(helpText.size, 'size').toBe('m');
      expect(helpText.icon, 'icon').toBe(false);
      expect(helpText.disabled, 'disabled').toBe(false);
      expect(
        helpText.shadowRoot?.querySelector('swc-icon'),
        'neutral renders no icon'
      ).toBeNull();
    });

    await step('has no role and projects the slotted text', async () => {
      expect(helpText.hasAttribute('role'), 'no host role').toBe(false);
      expect(
        helpText.shadowRoot?.querySelector('[role]'),
        'no role inside the shadow root'
      ).toBeNull();
      expect(helpText.textContent).toContain('Use your legal name.');
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Sizes
// ──────────────────────────────────────────────────────────────

export const SizesTest: Story = {
  ...Sizes,
  play: async ({ canvasElement, step }) => {
    const items = await getComponents<HelpText>(canvasElement, 'swc-help-text');

    await step('renders a size class for every size', async () => {
      for (const item of items) {
        expect(
          item.shadowRoot?.querySelector(
            `.swc-HelpText--size${item.size.toUpperCase()}`
          ),
          `size ${item.size} class`
        ).not.toBeNull();
      }
      expect(items.map((item) => item.size)).toEqual(['s', 'm', 'l', 'xl']);
    });

    await step('grows taller with each size', async () => {
      const heights = items.map((item) => item.getBoundingClientRect().height);
      for (let i = 1; i < heights.length; i++) {
        expect(heights[i], `size ${items[i].size} is taller`).toBeGreaterThan(
          heights[i - 1]
        );
      }
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Variants and icon
// ──────────────────────────────────────────────────────────────

export const VariantsTest: Story = {
  ...Variants,
  play: async ({ canvasElement, step }) => {
    const [neutral, negative] = await getComponents<HelpText>(
      canvasElement,
      'swc-help-text'
    );

    await step('uses a different color for the negative variant', async () => {
      const neutralColor = getComputedStyle(innerText(neutral)).color;
      const negativeColor = getComputedStyle(innerText(negative)).color;
      expect(negativeColor, 'negative color differs').not.toBe(neutralColor);
    });

    await step(
      'negative with icon shows a decorative icon beside the text',
      async () => {
        const icon = negative.shadowRoot?.querySelector('swc-icon');
        expect(icon, 'icon renders').not.toBeNull();
        expect(
          icon?.getAttribute('aria-hidden'),
          'icon is hidden from assistive technology'
        ).toBe('true');
        expect(negative.textContent, 'text carries the message').toContain(
          'Enter a name'
        );
      }
    );
  },
};

export const IconTest: Story = {
  ...Icon,
  play: async ({ canvasElement, step }) => {
    const [withoutIcon, withIcon] = await getComponents<HelpText>(
      canvasElement,
      'swc-help-text'
    );

    await step('renders the icon only when `icon` is set', async () => {
      expect(withoutIcon.shadowRoot?.querySelector('swc-icon')).toBeNull();
      expect(withIcon.shadowRoot?.querySelector('swc-icon')).not.toBeNull();
    });

    await step('ignores `icon` on the neutral variant', async () => {
      withIcon.variant = 'neutral';
      await withIcon.updateComplete;
      expect(withIcon.shadowRoot?.querySelector('swc-icon')).toBeNull();
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Disabled
// ──────────────────────────────────────────────────────────────

export const DisabledTest: Story = {
  ...Disabled,
  play: async ({ canvasElement, step }) => {
    const [neutral] = await getComponents<HelpText>(
      canvasElement,
      'swc-help-text'
    );

    await step('uses a different color and stays readable', async () => {
      const enabledColor = await fixture<HelpText>(html`
        <swc-help-text>Use your legal name.</swc-help-text>
      `);
      expect(neutral.hasAttribute('disabled'), 'reflects disabled').toBe(true);
      expect(
        getComputedStyle(innerText(neutral)).color,
        'disabled color differs'
      ).not.toBe(getComputedStyle(innerText(enabledColor)).color);
      expect(
        neutral.hasAttribute('aria-disabled'),
        'no aria-disabled on a non-interactive element'
      ).toBe(false);
      expect(neutral.textContent).toContain('Use your legal name.');
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Validation warnings
// ──────────────────────────────────────────────────────────────

export const WarningsTest: Story = {
  ...Overview,
  play: async ({ canvasElement, step }) => {
    const helpText = await getComponent<HelpText>(
      canvasElement,
      'swc-help-text'
    );

    await step('does not warn for valid values', () =>
      withWarningSpy(async (warnCalls) => {
        for (const variant of ['neutral', 'negative']) {
          helpText.variant = variant as HelpText['variant'];
          helpText.icon = true;
          await helpText.updateComplete;
        }
        expect(warnCalls.length, 'no warning').toBe(0);
      })
    );

    await step('warns and renders neutral for an invalid variant', () =>
      withWarningSpy(async (warnCalls) => {
        helpText.icon = false;
        helpText.variant = 'not-a-variant' as unknown as HelpText['variant'];
        await helpText.updateComplete;
        expect(warnCalls.length, 'a warning is emitted').toBeGreaterThan(0);
        expect(String(warnCalls[0]?.[1] || '')).toContain('variant');
        expect(
          helpText.shadowRoot?.querySelector('.swc-HelpText--neutral'),
          'renders as neutral'
        ).not.toBeNull();
      })
    );

    await step('warns for negative without an icon', () =>
      withWarningSpy(async (warnCalls) => {
        helpText.variant = 'negative';
        helpText.icon = false;
        await helpText.updateComplete;
        expect(warnCalls.length, 'an accessibility warning').toBeGreaterThan(0);
        expect(String(warnCalls[0]?.[1] || '')).toContain('icon');
      })
    );
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: accessible-describedby from a field
// ──────────────────────────────────────────────────────────────

export const DescribedByTest: Story = {
  ...Accessibility,
  play: async ({ canvasElement, step }) => {
    const field = await getComponent<TextField>(
      canvasElement,
      'swc-text-field'
    );
    const helpText = await getComponent<HelpText>(
      canvasElement,
      'swc-help-text'
    );
    const input = field.roleElement;
    if (!input) {
      throw new Error('Description test requires a native input');
    }

    await step('the field resolves the help text as its description', () => {
      const resolved = input.ariaDescribedByElements ?? [];
      expect(resolved, 'one description').toHaveLength(1);
      expect(resolved[0], 'references the help text').toBe(helpText);
    });

    await step('the description text includes the error message', () => {
      expect(helpText.textContent?.trim()).toBe('Enter a name to continue.');
    });
  },
};
