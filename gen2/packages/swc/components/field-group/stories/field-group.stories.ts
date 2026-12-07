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

import { FIELD_GROUP_VALID_SIZES } from '@adobe/spectrum-wc-core/components/field-group/index.js';

import '@adobe/spectrum-wc/components/field-group/swc-field-group.js';

// ────────────────
//    METADATA
// ────────────────

const { events, args, argTypes, template } =
  getStorybookHelpers('swc-field-group');

/**
 * Lays out a set of fields, such as checkboxes, radios, or text fields, as one
 * named group with an optional group-level description or error text.
 */
const meta: Meta = {
  title: 'Field group',
  component: 'swc-field-group',
  args,
  argTypes,
  render: (args) => html`
    ${group(args)}
  `,
  parameters: {
    actions: {
      handles: events,
    },
    docs: {
      subtitle: 'A named group of related fields',
    },
  },
  tags: ['migrated'],
};

export default meta;

// ────────────────
//    HELPERS
// ────────────────

const checkbox = (name: string, label: string, attributes = ''): string =>
  `<label><input type="checkbox" name="${name}" ${attributes} /> ${label}</label>`;

const NOTIFICATIONS = [
  ['email', 'Email'],
  ['sms', 'Text message'],
  ['push', 'Push notification'],
] as const;

const ITEMS = NOTIFICATIONS.map(([name, label]) => checkbox(name, label)).join(
  ''
);

const ITEMS_HTML = html`
  ${NOTIFICATIONS.map(
    ([name, label]) => html`
      <label>
        <input type="checkbox" name=${name} />
        ${label}
      </label>
    `
  )}
`;

const SIZES = FIELD_GROUP_VALID_SIZES;

// Use `''` to omit a slot; `undefined` renders the text "undefined".
const group = (
  args: Record<string, unknown>,
  overrides: Record<string, unknown> = {}
) =>
  template({
    ...args,
    'accessible-label': 'Notifications',
    'description-slot': 'Choose how we reach you.',
    'error-text-slot': '',
    'default-slot': ITEMS,
    ...overrides,
  });

// ────────────────────
//    PLAYGROUND STORY
// ────────────────────

export const Playground: Story = {
  args: {
    'accessible-label': 'Notifications',
    'description-slot': 'Choose how we reach you.',
    'error-text-slot': 'Select at least one way to be notified.',
    'default-slot': ITEMS,
  },
  render: (args) => template(args),
  tags: ['dev'],
};

// ──────────────────────────
//    OVERVIEW STORY
// ──────────────────────────

export const Overview: Story = {
  tags: ['overview'],
};

// ──────────────────────────
//    ANATOMY STORIES
// ──────────────────────────

export const Anatomy: Story = {
  render: (args) => html`
    ${group(args)}
  `,
  tags: ['anatomy'],
};

// ──────────────────────────
//    OPTIONS STORIES
// ──────────────────────────

export const Labelling: Story = {
  render: () => html`
    <section style="display: grid; gap: var(--swc-spacing-100);">
      <h4 id="labelling-heading" class="swc-Heading swc-Heading--sizeXS">
        accessible-labelledby attribute
      </h4>
      <swc-field-group accessible-labelledby="labelling-heading">
        ${ITEMS_HTML}
      </swc-field-group>
    </section>
    <swc-field-group accessible-label="accessible-label attribute">
      ${ITEMS_HTML}
    </swc-field-group>
  `,
  parameters: {
    flexLayout: 'row-wrap',
    styles: { gap: 'var(--swc-spacing-500)', alignItems: 'start' },
  },
  tags: ['options'],
};

export const Orientation: Story = {
  render: (args) => html`
    ${group(args, {
      orientation: 'vertical',
      'accessible-label': 'Vertical',
      'description-slot': '',
    })}
    ${group(args, {
      orientation: 'horizontal',
      'accessible-label': 'Horizontal',
      'description-slot': '',
    })}
  `,
  parameters: {
    flexLayout: 'column-stretch',
    styles: { gap: 'var(--swc-spacing-500)' },
  },
  tags: ['options'],
};

export const Sizes: Story = {
  render: (args) => html`
    ${SIZES.map(
      (size) => html`
        ${group(args, {
          size,
          'accessible-label': `Size ${size}`,
          'description-slot': `Gaps and text at size ${size}.`,
        })}
      `
    )}
  `,
  parameters: {
    flexLayout: 'row-wrap',
    styles: { gap: 'var(--swc-spacing-500)', alignItems: 'start' },
  },
  tags: ['options'],
};

// ──────────────────────────
//    STATES STORIES
// ──────────────────────────

export const Invalid: Story = {
  render: (args) => html`
    ${group(args, {
      invalid: true,
      'error-text-slot': 'Select at least one way to be notified.',
    })}
  `,
  tags: ['states'],
};

// ────────────────────────────────
//    ACCESSIBILITY STORIES
// ────────────────────────────────

export const Accessibility: Story = {
  render: (args) => html`
    ${group(args, {
      invalid: true,
      'error-text-slot': 'Select at least one way to be notified.',
    })}
  `,
  tags: ['a11y'],
};
