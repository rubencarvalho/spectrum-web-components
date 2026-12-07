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

import { BUTTON_VALID_SIZES } from '@adobe/spectrum-wc-core/components/button';
import { CLEAR_BUTTON_STATIC_COLORS } from '@adobe/spectrum-wc-core/components/clear-button';

import '@adobe/spectrum-wc/components/clear-button/swc-clear-button.js';

// ────────────────
//    METADATA
// ────────────────

const { args, argTypes, template } = getStorybookHelpers('swc-clear-button');

argTypes['static-color'] = {
  ...argTypes['static-color'],
  control: 'select',
  options: [undefined, ...CLEAR_BUTTON_STATIC_COLORS],
  table: {
    ...argTypes['static-color']?.table,
    category: 'attributes',
  },
};

args['accessible-label'] = 'Clear';

/**
 * Clear buttons remove the value of a field, such as a search field or a tag.
 * They are compact, icon-forward controls that require an accessible name
 * describing what they clear. To dismiss a dialog or banner, see
 * [Close button](../?path=/docs/components-close-button--docs).
 */
const meta: Meta = {
  title: 'Clear button',
  component: 'swc-clear-button',
  args,
  argTypes,
  render: (args) => template(args),
  parameters: {
    docs: {
      subtitle: 'Compact control that clears the value of a field',
    },
  },
  tags: ['migrated'],
};

export default meta;

// ────────────────────
//    PLAYGROUND STORY
// ────────────────────

export const Playground: Story = {
  args: {
    'accessible-label': 'Clear',
  },
  tags: ['dev'],
};

// ──────────────────────────
//    OVERVIEW STORY
// ──────────────────────────

export const Overview: Story = {
  args: {
    'accessible-label': 'Clear',
  },
  tags: ['overview'],
};

// ──────────────────────────
//    ANATOMY STORY
// ──────────────────────────

export const Anatomy: Story = {
  render: () => html`
    <swc-clear-button accessible-label="Clear"></swc-clear-button>
  `,
  tags: ['anatomy'],
};

// ──────────────────────────
//    OPTIONS STORIES
// ──────────────────────────

export const Sizes: Story = {
  render: (args) => html`
    ${BUTTON_VALID_SIZES.map((size) =>
      template({
        ...args,
        size,
        'accessible-label': `Clear (${size})`,
      })
    )}
  `,
  tags: ['options'],
  parameters: {
    flexLayout: 'row-wrap',
  },
};

// Only one static color exists, so the shared two-child demo decorator does
// not apply. The dark background is set inline.
export const StaticColors: Story = {
  render: (args) => html`
    <div
      style="padding: 24px; background: linear-gradient(45deg, rgb(64 0 22), rgb(14 24 67));"
    >
      ${template({
        ...args,
        'static-color': 'white',
        'accessible-label': 'Clear (white)',
      })}
    </div>
  `,
  tags: ['options', '!test'],
  parameters: {
    flexLayout: false,
  },
};
StaticColors.storyName = 'Static colors';

// ──────────────────────────
//    STATES STORIES
// ──────────────────────────

export const States: Story = {
  render: (args) => html`
    ${template({ ...args, 'accessible-label': 'Clear' })}
    ${template({ ...args, disabled: true, 'accessible-label': 'Clear' })}
  `,
  tags: ['states'],
  parameters: {
    flexLayout: 'row-wrap',
  },
};

// ────────────────────────────────
//    ACCESSIBILITY STORIES
// ────────────────────────────────

export const Accessibility: Story = {
  render: (args) => html`
    <div
      style="display: flex; flex-direction: column; gap: 24px; max-inline-size: 28rem;"
    >
      <section>
        <h4 style="margin: 0 0 8px;">Icon-only with accessible-label</h4>
        <p style="margin: 0 0 12px;">
          The cross icon is decorative (
          <code>aria-hidden</code>
          ). The name comes from
          <code>accessible-label</code>
          on the host.
        </p>
        ${template({ ...args, 'accessible-label': 'Clear' })}
      </section>

      <section
        style="padding: 16px; border: 1px solid var(--spectrum-gray-300, #ccc); border-radius: 4px;"
      >
        <div
          style="display: flex; align-items: center; justify-content: space-between; gap: 16px;"
        >
          <span>Search term</span>
          ${template({
            ...args,
            'accessible-label': 'Clear search',
          })}
        </div>
        <p style="margin: 12px 0 0;">
          Name what the button clears (for example &quot;Clear search&quot;),
          not a dismiss verb.
        </p>
      </section>

      <section>
        <h4 style="margin: 0 0 8px;">Disabled</h4>
        ${template({
          ...args,
          disabled: true,
          'accessible-label': 'Clear',
        })}
      </section>
    </div>
  `,
  parameters: {
    flexLayout: 'column-stretch',
  },
  tags: ['a11y'],
};
