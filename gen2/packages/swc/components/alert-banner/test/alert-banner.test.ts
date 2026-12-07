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
import { expect, fn, userEvent, waitFor } from '@storybook/test';
import type { Meta, StoryObj as Story } from '@storybook/web-components';
import {
  ensureDocumentHasFocus,
  getComponent,
  withWarningSpy,
} from '@swc-test-helpers/dom';

import { AlertBanner } from '@adobe/spectrum-wc/components/alert-banner';
import { SWC_ALERT_BANNER_CLOSE_EVENT } from '@adobe/spectrum-wc-core/components/alert-banner';

import '@adobe/spectrum-wc/components/alert-banner/swc-alert-banner.js';
import '@adobe/spectrum-wc/components/button/swc-button.js';

import meta, { Overview, Variants } from '../stories/alert-banner.stories.js';

export default {
  ...meta,
  title: 'Alert banner/Tests',
  parameters: {
    ...meta.parameters,
    docs: { disable: true, page: null },
  },
  tags: ['!autodocs', 'dev'],
} as Meta;

// ──────────────────────────────────────────────────────────────
// TEST: Defaults and semantics
// ──────────────────────────────────────────────────────────────

export const OverviewTest: Story = {
  ...Overview,
  play: async ({ canvasElement, step }) => {
    const banner = await getComponent<AlertBanner>(
      canvasElement,
      'swc-alert-banner'
    );

    await step(
      'renders with no variant, no icon and no close button',
      async () => {
        expect(banner.open, 'banner is open').toBe(true);
        expect(banner.variant, 'no variant is set by default').toBeFalsy();
        expect(
          banner.shadowRoot?.querySelector('.swc-AlertBanner-icon'),
          'neutral has no status icon'
        ).toBeNull();
        expect(
          banner.shadowRoot?.querySelector('swc-close-button'),
          'close button is absent when not dismissible'
        ).toBeNull();
      }
    );

    await step('exposes the message in an alert live region', async () => {
      const region = banner.shadowRoot?.querySelector('[role="alert"]');
      expect(region, 'role=alert element exists').not.toBeNull();
      expect(
        region?.querySelector('slot:not([name])'),
        'default slot sits inside the live region'
      ).not.toBeNull();
      expect(banner.textContent, 'message is slotted').toContain(
        'Your trial ends in 3 days.'
      );
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Variants
// ──────────────────────────────────────────────────────────────

export const VariantsTest: Story = {
  ...Variants,
  play: async ({ canvasElement, step }) => {
    const banners = Array.from(
      canvasElement.querySelectorAll<AlertBanner>('swc-alert-banner')
    );

    await step('shows a decorative icon for info and negative', async () => {
      for (const banner of banners) {
        const icon = banner.shadowRoot?.querySelector('.swc-AlertBanner-icon');
        if (banner.variant === 'neutral') {
          expect(icon, 'neutral has no icon').toBeNull();
        } else {
          expect(icon, `${banner.variant} has an icon`).not.toBeNull();
          expect(
            icon?.getAttribute('aria-hidden'),
            `${banner.variant} icon is hidden from assistive technology`
          ).toBe('true');
        }
      }
    });
  },
};

export const InvalidVariantWarningTest: Story = {
  ...Overview,
  play: async ({ canvasElement, step }) => {
    const banner = await getComponent<AlertBanner>(
      canvasElement,
      'swc-alert-banner'
    );

    await step('does not warn for valid variants', () =>
      withWarningSpy(async (warnCalls) => {
        for (const variant of ['neutral', 'info', 'negative', '']) {
          banner.variant = variant as AlertBanner['variant'];
          await banner.updateComplete;
        }
        expect(warnCalls.length, 'no warning is emitted').toBe(0);
      })
    );

    await step('warns and renders neutral for an invalid variant', () =>
      withWarningSpy(async (warnCalls) => {
        banner.variant = 'not-a-variant' as unknown as AlertBanner['variant'];
        await banner.updateComplete;

        expect(warnCalls.length, 'a warning is emitted').toBeGreaterThan(0);
        expect(
          String(warnCalls[0]?.[1] || ''),
          'warning references variant'
        ).toContain('variant');
        expect(
          banner.shadowRoot?.querySelector('.swc-AlertBanner-icon'),
          'renders as neutral without an icon'
        ).toBeNull();
      })
    );
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Dismissal
// ──────────────────────────────────────────────────────────────

const dismissibleRender = () => html`
  <swc-alert-banner open dismissible variant="info">
    Your trial ends in 3 days.
  </swc-alert-banner>
`;

export const DismissClickTest: Story = {
  render: dismissibleRender,
  play: async ({ canvasElement, step }) => {
    const banner = await getComponent<AlertBanner>(
      canvasElement,
      'swc-alert-banner'
    );

    await step('names the close button', async () => {
      const closeButton = banner.shadowRoot?.querySelector('swc-close-button');
      expect(closeButton, 'close button renders').not.toBeNull();
      expect(
        closeButton?.getAttribute('accessible-label'),
        'close button has an accessible name'
      ).toBe('Close');
    });

    await step('closes and dispatches a bubbling, composed event', async () => {
      let event: Event | undefined;
      banner.addEventListener(
        SWC_ALERT_BANNER_CLOSE_EVENT,
        (closeEvent) => (event = closeEvent),
        { once: true }
      );
      const closeButton = banner.shadowRoot!.querySelector('swc-close-button')!;
      await userEvent.click(closeButton);

      await waitFor(() => expect(banner.open, 'banner closes').toBe(false));
      expect(event?.bubbles, 'event bubbles').toBe(true);
      expect(event?.composed, 'event is composed').toBe(true);
      expect(event?.cancelable, 'event is cancelable').toBe(true);
    });
  },
};

export const PreventCloseTest: Story = {
  render: dismissibleRender,
  play: async ({ canvasElement, step }) => {
    const banner = await getComponent<AlertBanner>(
      canvasElement,
      'swc-alert-banner'
    );

    await step('stays open when the close event is canceled', async () => {
      banner.addEventListener(SWC_ALERT_BANNER_CLOSE_EVENT, (closeEvent) =>
        closeEvent.preventDefault()
      );
      const closeButton = banner.shadowRoot!.querySelector('swc-close-button')!;
      await userEvent.click(closeButton);
      await banner.updateComplete;

      expect(banner.open, 'banner remains open').toBe(true);
    });
  },
};

export const EscapeTest: Story = {
  render: dismissibleRender,
  play: async ({ canvasElement, step }) => {
    const banner = await getComponent<AlertBanner>(
      canvasElement,
      'swc-alert-banner'
    );

    await step('closes on Escape when dismissible', async () => {
      await ensureDocumentHasFocus(canvasElement);
      const onClose = fn();
      banner.addEventListener('swc-close', onClose);
      banner.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
      );
      await waitFor(() => expect(banner.open, 'banner closes').toBe(false));
      expect(onClose, 'swc-close is dispatched once').toHaveBeenCalledTimes(1);
    });

    await step('stays open when Escape was already handled', async () => {
      banner.open = true;
      await banner.updateComplete;
      const handled = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      });
      handled.preventDefault();
      banner.dispatchEvent(handled);
      await banner.updateComplete;
      expect(banner.open, 'banner stays open').toBe(true);
    });
  },
};

export const EscapeIgnoredTest: Story = {
  ...Overview,
  play: async ({ canvasElement, step }) => {
    const banner = await getComponent<AlertBanner>(
      canvasElement,
      'swc-alert-banner'
    );

    await step('ignores Escape when not dismissible', async () => {
      banner.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
      );
      await banner.updateComplete;
      expect(banner.open, 'banner stays open').toBe(true);
    });
  },
};

export const CloseMethodTest: Story = {
  render: dismissibleRender,
  play: async ({ canvasElement, step }) => {
    const banner = await getComponent<AlertBanner>(
      canvasElement,
      'swc-alert-banner'
    );

    await step('close() closes the banner without an event', async () => {
      const onClose = fn();
      banner.addEventListener('swc-close', onClose);
      banner.close();
      await banner.updateComplete;
      expect(banner.open, 'banner is closed').toBe(false);
      expect(onClose, 'swc-close is not dispatched').not.toHaveBeenCalled();
    });
  },
};

// ──────────────────────────────────────────────────────────────
// TEST: Action slot
// ──────────────────────────────────────────────────────────────

export const ActionSlotTest: Story = {
  render: () => html`
    <swc-alert-banner open dismissible>
      Your trial ends in 3 days.
      <swc-button slot="action" static-color="white">Buy now</swc-button>
    </swc-alert-banner>
  `,
  play: async ({ canvasElement, step }) => {
    const button = await getComponent<HTMLElement>(canvasElement, 'swc-button');
    let clicks = 0;
    button.addEventListener('click', () => clicks++);

    await step('slots the action button and keeps it clickable', async () => {
      expect(button.slot, 'button is in the action slot').toBe('action');
      await userEvent.click(button);
      expect(clicks, 'click reaches the action handler').toBe(1);
    });
  },
};
