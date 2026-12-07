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

    await step('defaults to neutral, medium, enabled', async () => {
      expect(helpText.variant, 'variant').toBe('neutral');
      expect(helpText.size, 'size').toBe('m');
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

    await step('reflects every size', async () => {
      expect(items.map((item) => item.size)).toEqual(['s', 'm', 'l', 'xl']);
    });

    await step('grows the font size with each size', async () => {
      const sizes = items.map((item) =>
        parseFloat(getComputedStyle(innerText(item)).fontSize)
      );
      for (let i = 1; i < sizes.length; i++) {
        expect(sizes[i], `size ${items[i].size} is larger`).toBeGreaterThan(
          sizes[i - 1]
        );
      }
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

    await step('negative shows a decorative icon beside the text', async () => {
      const icon = negative.shadowRoot?.querySelector('swc-icon');
      expect(icon, 'icon renders').not.toBeNull();
      expect(
        icon?.getAttribute('aria-hidden'),
        'icon is hidden from assistive technology'
      ).toBe('true');
      expect(negative.textContent, 'text carries the message').toContain(
        'Enter a name'
      );
    });
  },
};

export const NeutralIconTest: Story = {
  ...Variants,
  play: async ({ canvasElement, step }) => {
    const [neutral, negative] = await getComponents<HelpText>(
      canvasElement,
      'swc-help-text'
    );

    await step('shows the icon only for the negative variant', async () => {
      expect(neutral.shadowRoot?.querySelector('swc-icon')).toBeNull();
      expect(negative.shadowRoot?.querySelector('swc-icon')).not.toBeNull();
      negative.variant = 'neutral';
      await negative.updateComplete;
      expect(negative.shadowRoot?.querySelector('swc-icon')).toBeNull();
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Disabled
// ──────────────────────────────────────────────────────────────

export const DisabledTest: Story = {
  ...Disabled,
  play: async ({ canvasElement, step }) => {
    const [neutral, negative] = await getComponents<HelpText>(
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
      expect(
        getComputedStyle(innerText(negative)).color,
        'disabled negative uses the disabled color'
      ).toBe(getComputedStyle(innerText(neutral)).color);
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
          await helpText.updateComplete;
        }
        expect(warnCalls.length, 'no warning').toBe(0);
      })
    );

    await step('warns and renders neutral for an invalid variant', () =>
      withWarningSpy(async (warnCalls) => {
        helpText.variant = 'not-a-variant' as unknown as HelpText['variant'];
        await helpText.updateComplete;
        expect(warnCalls.length, 'a warning is emitted').toBeGreaterThan(0);
        expect(String(warnCalls[0]?.[1] || '')).toContain('variant');
        expect(
          helpText.shadowRoot?.querySelector('swc-icon'),
          'renders as neutral, without an icon'
        ).toBeNull();
      })
    );

    await step('resets variant when the attribute is removed', () =>
      withWarningSpy(async (warnCalls) => {
        helpText.setAttribute('variant', 'negative');
        await helpText.updateComplete;
        helpText.removeAttribute('variant');
        await helpText.updateComplete;
        expect(helpText.variant, 'back to neutral').toBe('neutral');
        expect(warnCalls.length, 'no warning').toBe(0);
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

// ──────────────────────────────────────────────────────────────
// TEST: Text wrapping
// ──────────────────────────────────────────────────────────────

export const TextWrappingTest: Story = {
  ...Overview,
  play: async ({ canvasElement, step }) => {
    const helpText = await getComponent<HelpText>(
      canvasElement,
      'swc-help-text'
    );

    await step('breaks a long unbroken string inside its parent', async () => {
      const parent = document.createElement('div');
      parent.style.inlineSize = '200px';
      helpText.replaceWith(parent);
      parent.append(helpText);
      helpText.variant = 'negative';
      helpText.textContent = 'a'.repeat(120);
      await helpText.updateComplete;
      expect(
        helpText.getBoundingClientRect().width,
        'host stays within its parent'
      ).toBeLessThanOrEqual(200);
    });
  },
};

export const CjkLineHeightTest: Story = {
  ...Overview,
  play: async ({ canvasElement, step }) => {
    const helpText = await getComponent<HelpText>(
      canvasElement,
      'swc-help-text'
    );

    await step('uses the CJK line height at every size', async () => {
      helpText.lang = 'ja';
      helpText.textContent = 'ヘルプテキスト';
      for (const size of ['s', 'm', 'l', 'xl'] as const) {
        helpText.size = size;
        await helpText.updateComplete;
        const style = getComputedStyle(innerText(helpText));
        expect(
          parseFloat(style.lineHeight) / parseFloat(style.fontSize),
          `size ${size} uses the CJK ratio`
        ).toBeCloseTo(1.5, 1);
      }
    });
  },
};
