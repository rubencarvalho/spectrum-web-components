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
  withWarningSpy,
} from '@swc-test-helpers/dom';

import { ClearButton } from '@adobe/spectrum-wc/components/clear-button';
import {
  BUTTON_VALID_SIZES,
  ButtonBase,
} from '@adobe/spectrum-wc-core/components/button';
import { CLEAR_BUTTON_STATIC_COLORS } from '@adobe/spectrum-wc-core/components/clear-button';

import '@adobe/spectrum-wc/components/clear-button/swc-clear-button.js';

import meta, {
  Accessibility,
  Overview,
  Sizes,
  States,
  StaticColors,
} from '../stories/clear-button.stories.js';

export default {
  ...meta,
  title: 'Clear button/Tests',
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
  ...Overview,
  play: async ({ canvasElement, step }) => {
    const clearButton = await getComponent<ClearButton>(
      canvasElement,
      'swc-clear-button'
    );

    await step('renders with default size and accessible name', async () => {
      expect(clearButton.size, 'default size is m').toBe('m');
      expect(
        clearButton.getAttribute('size'),
        'default size is reflected on the host'
      ).toBe('m');
      expect(
        clearButton.shadowRoot
          ?.querySelector('button')
          ?.getAttribute('aria-label'),
        'inner button exposes the accessible name'
      ).toBe('Clear');
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Properties / attributes
// ──────────────────────────────────────────────────────────────

export const PropertyMutationTest: Story = {
  ...Overview,
  play: async ({ canvasElement, step }) => {
    const clearButton = await getComponent<ClearButton>(
      canvasElement,
      'swc-clear-button'
    );

    await step('reflects size on the host', async () => {
      clearButton.size = 'l';
      await clearButton.updateComplete;
      expect(clearButton.getAttribute('size'), 'size is reflected').toBe('l');
    });

    await step('reflects static-color when set', async () => {
      clearButton.staticColor = 'white';
      await clearButton.updateComplete;
      expect(
        clearButton.getAttribute('static-color'),
        'static-color is reflected'
      ).toBe('white');
    });

    await step('disables the inner button when disabled is set', async () => {
      clearButton.disabled = true;
      await clearButton.updateComplete;
      expect(
        clearButton.shadowRoot?.querySelector('button')?.disabled,
        'inner button is disabled'
      ).toBe(true);
    });
  },
};

export const AccessibleLabelMutationTest: Story = {
  render: () => html`
    <swc-clear-button accessible-label="Clear"></swc-clear-button>
  `,
  play: async ({ canvasElement, step }) => {
    const clearButton = await getComponent<ClearButton>(
      canvasElement,
      'swc-clear-button'
    );
    const internalButton = clearButton.shadowRoot?.querySelector('button');

    await step('forwards accessible-label as aria-label', async () => {
      expect(
        internalButton?.getAttribute('aria-label'),
        'aria-label matches accessible-label'
      ).toBe('Clear');
    });

    await step('updates aria-label when accessible-label changes', async () => {
      clearButton.accessibleLabel = 'Clear search';
      await clearButton.updateComplete;
      expect(
        internalButton?.getAttribute('aria-label'),
        'aria-label matches the new accessible-label'
      ).toBe('Clear search');
    });

    await step(
      'removes aria-label when accessible-label is cleared',
      async () => {
        clearButton.accessibleLabel = undefined;
        await clearButton.updateComplete;
        expect(
          internalButton?.hasAttribute('aria-label'),
          'aria-label is removed'
        ).toBe(false);
      }
    );
  },
};

export const LightDomTextIgnoredTest: Story = {
  render: () => html`
    <swc-clear-button>Clear</swc-clear-button>
  `,
  play: async ({ canvasElement, step }) => {
    const clearButton = await getComponent<ClearButton>(
      canvasElement,
      'swc-clear-button'
    );

    await step(
      'does not use light DOM text for the accessible name',
      async () => {
        await clearButton.updateComplete;
        expect(
          clearButton.shadowRoot
            ?.querySelector('button')
            ?.hasAttribute('aria-label'),
          'light DOM text is not forwarded as aria-label'
        ).toBe(false);
      }
    );
  },
};

export const InvalidSizeTest: Story = {
  render: () => html`
    <swc-clear-button size="XL" accessible-label="Clear"></swc-clear-button>
  `,
  play: async ({ canvasElement, step }) => {
    const clearButton = await getComponent<ClearButton>(
      canvasElement,
      'swc-clear-button'
    );

    await step(
      'keeps an invalid size and gives its icon the default',
      async () => {
        const icon = clearButton.shadowRoot!.querySelector('swc-ui-icon')!;
        await (icon as HTMLElement & { updateComplete: Promise<unknown> })
          .updateComplete;
        expect(clearButton.getAttribute('size')).toBe('XL');
        expect(icon.getAttribute('size'), 'icon gets the default').toBe('m');
      }
    );
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Accessibility
// ──────────────────────────────────────────────────────────────

export const DelegatesFocusTest: Story = {
  render: () => html`
    <swc-clear-button accessible-label="Clear"></swc-clear-button>
  `,
  play: async ({ canvasElement, step }) => {
    const clearButton = await getComponent<ClearButton>(
      canvasElement,
      'swc-clear-button'
    );

    await step('routes programmatic focus to the inner button', async () => {
      ensureDocumentHasFocus(canvasElement);
      // Retry focus while sibling test frames compete for it in Firefox.
      await waitFor(() => {
        clearButton.focus();
        expect(
          (
            clearButton.renderRoot as ShadowRoot
          ).activeElement?.tagName.toLowerCase(),
          'delegatesFocus routes focus to the internal <button>'
        ).toBe('button');
      });
    });
  },
};

export const HostSemanticsTest: Story = {
  render: () => html`
    <swc-clear-button accessible-label="Clear"></swc-clear-button>
  `,
  play: async ({ canvasElement, step }) => {
    const clearButton = await getComponent<ClearButton>(
      canvasElement,
      'swc-clear-button'
    );

    await step('host does not duplicate the button role', async () => {
      expect(clearButton.getAttribute('role'), 'host has no role').toBeNull();
      expect(
        clearButton.shadowRoot?.querySelector('button')?.getAttribute('type'),
        'inner native button does not submit forms'
      ).toBe('button');
    });

    await step('cross icon is hidden from assistive technology', async () => {
      expect(
        clearButton.shadowRoot
          ?.querySelector('.swc-ClearButton-icon')
          ?.getAttribute('aria-hidden'),
        'icon wrapper is aria-hidden'
      ).toBe('true');
    });
  },
};

export const KeyboardActivationTest: Story = {
  render: () => html`
    <swc-clear-button accessible-label="Clear"></swc-clear-button>
  `,
  play: async ({ canvasElement, step }) => {
    const clearButton = await getComponent<ClearButton>(
      canvasElement,
      'swc-clear-button'
    );
    const internalButton = clearButton.shadowRoot?.querySelector('button');
    let activations = 0;
    clearButton.addEventListener('click', () => {
      activations += 1;
    });

    await step('Enter activates the clear button', async () => {
      internalButton?.focus();
      await userEvent.keyboard('{Enter}');
      expect(activations, 'Enter activates the control').toBe(1);
    });

    await step('Space activates the clear button', async () => {
      internalButton?.focus();
      await userEvent.keyboard(' ');
      expect(activations, 'Space activates the control').toBe(2);
    });

    await step('pointer click activates the clear button', async () => {
      await userEvent.click(internalButton!);
      expect(activations, 'click activates the control').toBe(3);
    });
  },
};

export const DisabledKeyboardTest: Story = {
  render: () => html`
    <swc-clear-button disabled accessible-label="Clear"></swc-clear-button>
  `,
  play: async ({ canvasElement, step }) => {
    const clearButton = await getComponent<ClearButton>(
      canvasElement,
      'swc-clear-button'
    );
    const internalButton = clearButton.shadowRoot?.querySelector('button');

    await step('disabled clear button does not activate on click', async () => {
      let activated = false;
      clearButton.addEventListener('click', () => {
        activated = true;
      });

      internalButton?.click();
      expect(activated, 'click is suppressed when disabled').toBe(false);
      expect(internalButton?.disabled, 'inner button is disabled').toBe(true);
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Story coverage
// ──────────────────────────────────────────────────────────────

export const SizesStoryTest: Story = {
  ...Sizes,
  play: async ({ canvasElement, step }) => {
    await step('renders all size variants', async () => {
      expect(
        canvasElement.querySelectorAll('swc-clear-button').length,
        'one clear button per size'
      ).toBe(BUTTON_VALID_SIZES.length);
    });
  },
};

export const StaticColorsStoryTest: Story = {
  ...StaticColors,
  play: async ({ canvasElement, step }) => {
    await step('renders the static white example', async () => {
      const clearButtons = canvasElement.querySelectorAll('swc-clear-button');
      expect(clearButtons.length, 'one static color example').toBe(1);
      expect(clearButtons[0]?.getAttribute('static-color')).toBe('white');
    });
  },
};

export const StatesStoryTest: Story = {
  ...States,
  play: async ({ canvasElement, step }) => {
    await step('renders default and disabled states', async () => {
      const clearButtons = canvasElement.querySelectorAll('swc-clear-button');
      expect(clearButtons.length, 'default and disabled examples').toBe(2);
      expect(
        clearButtons[1]?.shadowRoot?.querySelector('button')?.disabled,
        'disabled example is not interactive'
      ).toBe(true);
    });
  },
};

export const AccessibilityStoryTest: Story = {
  ...Accessibility,
  play: async ({ canvasElement, step }) => {
    await step('renders accessibility examples', async () => {
      expect(
        canvasElement.querySelectorAll('swc-clear-button').length,
        'icon-only, field context, and disabled examples'
      ).toBe(3);
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Dev mode warnings
// ──────────────────────────────────────────────────────────────

export const InvalidStaticColorWarningTest: Story = {
  render: () => html`
    <swc-clear-button accessible-label="Clear"></swc-clear-button>
  `,
  play: async ({ canvasElement, step }) => {
    const clearButton = await getComponent<ClearButton>(
      canvasElement,
      'swc-clear-button'
    );

    await step('warns when an invalid static-color is set in DEBUG mode', () =>
      withWarningSpy(async (warnCalls) => {
        clearButton.staticColor =
          'black' as unknown as ClearButton['staticColor'];
        await clearButton.updateComplete;

        expect(warnCalls.length, 'a warning is emitted').toBeGreaterThan(0);
        expect(
          String(warnCalls[0]?.[1] || ''),
          'warning references static-color'
        ).toContain('static-color');
      })
    );
  },
};

export const MissingAccessibleLabelWarningTest: Story = {
  render: () => html`
    <swc-clear-button></swc-clear-button>
  `,
  play: async ({ canvasElement, step }) => {
    const clearButton = await getComponent<ClearButton>(
      canvasElement,
      'swc-clear-button'
    );

    await step('warns when there is no accessible name in DEBUG mode', () =>
      withWarningSpy(async (warnCalls) => {
        clearButton.requestUpdate();
        await clearButton.updateComplete;

        expect(warnCalls.length, 'a warning is emitted').toBeGreaterThan(0);
        expect(
          String(warnCalls[0]?.[1] || ''),
          'warning references accessible-label'
        ).toContain('accessible-label');
      })
    );
  },
};

export const ValidStaticColorNoWarningTest: Story = {
  render: () => html`
    <swc-clear-button accessible-label="Clear"></swc-clear-button>
  `,
  play: async ({ canvasElement, step }) => {
    const clearButton = await getComponent<ClearButton>(
      canvasElement,
      'swc-clear-button'
    );

    await step('does not warn for a valid static-color in DEBUG mode', () =>
      withWarningSpy(async (warnCalls) => {
        for (const color of CLEAR_BUTTON_STATIC_COLORS) {
          clearButton.staticColor = color;
          await clearButton.updateComplete;
        }

        expect(warnCalls.length, 'no warnings are emitted').toBe(0);
      })
    );

    await step('does not warn when static-color is removed', () =>
      withWarningSpy(async (warnCalls) => {
        clearButton.setAttribute('static-color', 'white');
        await clearButton.updateComplete;
        clearButton.removeAttribute('static-color');
        await clearButton.updateComplete;

        expect(warnCalls.length, 'no warnings are emitted').toBe(0);
      })
    );
  },
};

export const SizeDimensionsTest: Story = {
  render: () => html`
    <swc-clear-button accessible-label="Clear"></swc-clear-button>
  `,
  play: async ({ canvasElement, step }) => {
    const clearButton = await getComponent<ClearButton>(
      canvasElement,
      'swc-clear-button'
    );
    const internalButton = clearButton.shadowRoot?.querySelector('button');
    const expected = { s: 24, m: 32, l: 40, xl: 48 } as const;

    for (const [size, px] of Object.entries(expected)) {
      await step(`size ${size} renders at ${px}px`, async () => {
        clearButton.size = size as ClearButton['size'];
        await clearButton.updateComplete;
        expect(
          internalButton?.getBoundingClientRect().height,
          `size ${size} block size`
        ).toBe(px);
      });
    }

    await step('static-color white adopts the static icon color', async () => {
      clearButton.size = 'm';
      const before = getComputedStyle(internalButton as Element).color;
      clearButton.staticColor = 'white';
      await clearButton.updateComplete;
      // The color transitions, so wait for it to settle.
      await waitFor(() =>
        expect(
          getComputedStyle(internalButton as Element).color,
          'static white changes the icon color'
        ).not.toBe(before)
      );
    });
  },
};

export const ButtonBaseInstanceofTest: Story = {
  ...Overview,
  play: async ({ canvasElement, step }) => {
    const clearButton = await getComponent<ClearButton>(
      canvasElement,
      'swc-clear-button'
    );

    await step('is a ButtonBase', async () => {
      expect(clearButton instanceof ButtonBase).toBe(true);
    });
  },
};
