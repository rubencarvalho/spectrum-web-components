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

import {
  HELP_TEXT_VALID_SIZES,
  HELP_TEXT_VALID_VARIANTS,
} from '@adobe/spectrum-wc-core/components/help-text';

import '@adobe/spectrum-wc/components/help-text/swc-help-text.js';
import '@adobe/spectrum-wc/components/text-field/swc-text-field.js';

// ────────────────
//    METADATA
// ────────────────

const { args, argTypes, template } = getStorybookHelpers('swc-help-text');

/**
 * Help text gives a short hint about a form field, or a message that explains why its value is not valid.
 */
const meta: Meta = {
  title: 'Help text',
  component: 'swc-help-text',
  parameters: {
    docs: {
      subtitle: `Help text gives a short hint about a form field, or explains why its value is not valid.`,
    },
    flexLayout: 'column-stretch',
  },
  args,
  argTypes,
  render: (args) => template(args),
  tags: ['migrated'],
};

export default meta;

// ────────────────────
//    HELPERS
// ────────────────────

const variantLabels = {
  neutral: 'Use your legal name.',
  negative: 'Enter a name to continue.',
} as const satisfies Record<(typeof HELP_TEXT_VALID_VARIANTS)[number], string>;

const sizeLabels = {
  s: 'Small help text',
  m: 'Medium help text',
  l: 'Large help text',
  xl: 'Extra-large help text',
} as const satisfies Record<(typeof HELP_TEXT_VALID_SIZES)[number], string>;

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
    <swc-help-text variant="negative" icon>
      Enter a name to continue.
    </swc-help-text>
  `,
  tags: ['anatomy'],
};

// ──────────────────────────
//    OPTIONS STORIES
// ──────────────────────────

export const Sizes: Story = {
  render: (args) => html`
    ${HELP_TEXT_VALID_SIZES.map((size) =>
      template({ ...args, size, 'default-slot': sizeLabels[size] })
    )}
  `,
  tags: ['options'],
};

export const Variants: Story = {
  render: (args) => html`
    ${HELP_TEXT_VALID_VARIANTS.map((variant) =>
      template({
        ...args,
        variant,
        icon: variant === 'negative',
        'default-slot': variantLabels[variant],
      })
    )}
  `,
  tags: ['options'],
};

export const Icon: Story = {
  render: () => html`
    <swc-help-text variant="negative">Enter a name to continue.</swc-help-text>
    <swc-help-text variant="negative" icon>
      Enter a name to continue.
    </swc-help-text>
  `,
  tags: ['options'],
};

// ──────────────────────────
//    STATES STORIES
// ──────────────────────────

export const Disabled: Story = {
  render: () => html`
    <swc-help-text disabled>Use your legal name.</swc-help-text>
    <swc-help-text variant="negative" icon disabled>
      Enter a name to continue.
    </swc-help-text>
  `,
  tags: ['states'],
};

// ──────────────────────────────
//    BEHAVIORS STORIES
// ──────────────────────────────

export const TextWrapping: Story = {
  render: () => html`
    <swc-help-text variant="negative" icon style="max-inline-size: 200px">
      Your password must be at least 12 characters and include a number.
    </swc-help-text>
  `,
  tags: ['behaviors'],
};
TextWrapping.storyName = 'Text wrapping';

// ────────────────────────────────
//    ACCESSIBILITY STORIES
// ────────────────────────────────

export const Accessibility: Story = {
  render: () => html`
    <swc-text-field
      accessible-label="Name"
      accessible-describedby="accessibility-name-help"
      value=""
    ></swc-text-field>
    <swc-help-text id="accessibility-name-help" variant="negative" icon>
      Enter a name to continue.
    </swc-help-text>
  `,
  tags: ['a11y'],
};
