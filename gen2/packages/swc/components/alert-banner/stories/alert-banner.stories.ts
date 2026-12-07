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
import type { Meta, StoryObj as Story } from '@storybook/web-components';
import { getStorybookHelpers } from '@wc-toolkit/storybook-helpers';

import { ALERT_BANNER_VALID_VARIANTS } from '@adobe/spectrum-wc-core/components/alert-banner';

import '@adobe/spectrum-wc/components/alert-banner/swc-alert-banner.js';
import '@adobe/spectrum-wc/components/button/swc-button.js';

// ────────────────
//    METADATA
// ────────────────

const { args, argTypes, template } = getStorybookHelpers('swc-alert-banner');

/**
 * An alert banner shows pressing and high-signal messages, such as system alerts. It is meant to be noticed and prompt users to take action.
 */
const meta: Meta = {
  title: 'Alert banner',
  component: 'swc-alert-banner',
  parameters: {
    docs: {
      subtitle: `Alert banners show pressing and high-signal messages that prompt users to take action.`,
    },
    flexLayout: 'column-stretch',
  },
  args: { ...args, open: true },
  argTypes,
  render: (args) => template(args),
  tags: ['migrated'],
};

export default meta;

// ────────────────────
//    HELPERS
// ────────────────────

const variantLabels = {
  neutral: 'Your trial ends in 3 days.',
  info: 'A new version is available.',
  negative: 'Your session expired. Sign in again to continue.',
} as const satisfies Record<
  (typeof ALERT_BANNER_VALID_VARIANTS)[number],
  string
>;

// ────────────────────
//    PLAYGROUND STORY
// ────────────────────

export const Playground: Story = {
  tags: ['dev'],
  args: {
    'default-slot': variantLabels.neutral,
  },
};

// ────────────────────
//    OVERVIEW STORIES
// ────────────────────

export const Overview: Story = {
  tags: ['overview'],
  args: {
    'default-slot': variantLabels.neutral,
  },
};

// ──────────────────────────
//    ANATOMY STORIES
// ──────────────────────────

export const Anatomy: Story = {
  render: () => html`
    <swc-alert-banner open variant="info" dismissible>
      A new version is available.
      <swc-button
        slot="action"
        variant="secondary"
        fill-style="outline"
        static-color="white"
      >
        Update
      </swc-button>
    </swc-alert-banner>
  `,
  tags: ['anatomy'],
};

// ──────────────────────────
//    OPTIONS STORIES
// ──────────────────────────

export const Variants: Story = {
  render: (args) => html`
    ${ALERT_BANNER_VALID_VARIANTS.map((variant) =>
      template({
        ...args,
        variant,
        'default-slot': variantLabels[variant],
      })
    )}
  `,
  tags: ['options'],
};

export const Dismissible: Story = {
  render: (args) => html`
    ${template({
      ...args,
      dismissible: true,
      variant: 'info',
      'default-slot': variantLabels.info,
    })}
  `,
  tags: ['options'],
};

export const WithAction: Story = {
  render: () => html`
    <swc-alert-banner open variant="negative" dismissible>
      Your session expired. Sign in again to continue.
      <swc-button
        slot="action"
        variant="secondary"
        fill-style="outline"
        static-color="white"
      >
        Sign in
      </swc-button>
    </swc-alert-banner>
  `,
  tags: ['options'],
};
WithAction.storyName = 'With action';

// ──────────────────────────────
//    BEHAVIORS STORIES
// ──────────────────────────────

export const TextWrapping: Story = {
  render: () => html`
    <swc-alert-banner
      open
      variant="info"
      dismissible
      style="max-inline-size: 320px"
    >
      Your subscription renews automatically at the end of the billing period
      unless you cancel it from the account settings page.
      <swc-button
        slot="action"
        variant="secondary"
        fill-style="outline"
        static-color="white"
      >
        Manage
      </swc-button>
    </swc-alert-banner>
  `,
  tags: ['behaviors'],
};
TextWrapping.storyName = 'Text wrapping';

// ────────────────────────────────
//    ACCESSIBILITY STORIES
// ────────────────────────────────

export const Accessibility: Story = {
  render: () => html`
    <swc-alert-banner open variant="negative" dismissible>
      Your session expired. Sign in again to continue.
      <swc-button
        slot="action"
        variant="secondary"
        fill-style="outline"
        static-color="white"
      >
        Sign in
      </swc-button>
    </swc-alert-banner>
  `,
  tags: ['a11y'],
};
