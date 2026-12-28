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
  FIELD_LABEL_SIDE_ALIGNED,
  FIELD_LABEL_VALID_SIZES,
} from '@adobe/spectrum-wc-core/components/field-label/index.js';

import '@adobe/spectrum-wc/components/field-label/swc-field-label.js';
import '@adobe/spectrum-wc/components/text-field/swc-text-field.js';

import { SIZE_LABELS } from '../../../.storybook/helpers/index.js';

// ────────────────
//    METADATA
// ────────────────

const { args, argTypes, template } = getStorybookHelpers('swc-field-label');

/**
 * A field label is the visible text label of a form control. It names the control that its `for` attribute points at, and a click on the label moves focus to that control.
 */
const meta: Meta = {
  title: 'Field label',
  component: 'swc-field-label',
  args,
  argTypes,
  render: (args) => template(args),
  parameters: {
    docs: {
      subtitle: `Names a form control with visible text and shows when the control is required`,
    },
    flexLayout: 'row-wrap',
  },
  tags: ['migrated'],
};

export default meta;

// ────────────────────
//    HELPERS
// ────────────────────

const SIDE_ALIGNED_LABELS = {
  start: 'Start aligned',
  end: 'End aligned',
} as const;

// ────────────────────────
//    PLAYGROUND STORY
// ────────────────────────

export const Playground: Story = {
  args: {
    'default-slot': 'Email address',
  },
  tags: ['dev'],
};

// ──────────────────────────
//    OVERVIEW STORY
// ──────────────────────────

export const Overview: Story = {
  render: (args) => html`
    ${template(args)}
    <input id="overview-input" type="email" />
  `,
  args: {
    'default-slot': 'Email address',
    for: 'overview-input',
  },
  parameters: { flexLayout: 'column-stretch' },
  tags: ['overview'],
};

// ──────────────────────────
//    ANATOMY STORIES
// ──────────────────────────

export const Anatomy: Story = {
  render: (args) => html`
    ${template({ ...args, 'default-slot': 'Label text' })}
    ${template({
      ...args,
      'default-slot': 'Label text and required indicator',
      required: true,
    })}
  `,
  parameters: { flexLayout: 'column-stretch' },
  tags: ['anatomy'],
};

// ──────────────────────────
//    OPTIONS STORIES
// ──────────────────────────

export const Sizes: Story = {
  render: (args) => html`
    ${FIELD_LABEL_VALID_SIZES.map((size) =>
      template({ ...args, size, 'default-slot': SIZE_LABELS[size] })
    )}
  `,
  parameters: { flexLayout: 'column-stretch' },
  tags: ['options'],
};

export const Required: Story = {
  render: (args) => html`
    ${FIELD_LABEL_VALID_SIZES.map((size) =>
      template({
        ...args,
        required: true,
        size,
        'default-slot': SIZE_LABELS[size],
      })
    )}
  `,
  parameters: { flexLayout: 'column-stretch' },
  tags: ['options'],
};

export const SideAligned: Story = {
  render: (args) => html`
    ${FIELD_LABEL_SIDE_ALIGNED.map(
      (sideAligned) => html`
        <div style="display: flex; inline-size: 24rem;">
          <div style="flex: none; inline-size: 12rem;">
            ${template({
              ...args,
              'side-aligned': sideAligned,
              for: `side-aligned-${sideAligned}`,
              'default-slot': SIDE_ALIGNED_LABELS[sideAligned],
            })}
          </div>
          <input
            id="side-aligned-${sideAligned}"
            type="text"
            style="flex: 1;"
          />
        </div>
      `
    )}
  `,
  parameters: { flexLayout: 'column-stretch' },
  tags: ['options'],
};
SideAligned.storyName = 'Side aligned';

// ──────────────────────────
//    STATES STORIES
// ──────────────────────────

export const Disabled: Story = {
  render: (args) => html`
    ${template({
      ...args,
      'default-slot': 'Disabled label',
      for: 'disabled-input',
    })}
    <input id="disabled-input" type="text" disabled />
    ${template({
      ...args,
      'default-slot': 'Disabled and required label',
      for: 'disabled-required-input',
      required: true,
    })}
    <input id="disabled-required-input" type="text" disabled required />
  `,
  args: {
    disabled: true,
  },
  parameters: {
    flexLayout: 'column-stretch',
  },
  tags: ['states'],
};

// ──────────────────────────
//    BEHAVIORS STORIES
// ──────────────────────────

export const ForNativeControl: Story = {
  render: (args) => html`
    ${template({ ...args, for: 'for-native-input' })}
    <input id="for-native-input" type="text" required />
  `,
  args: {
    'default-slot': 'Full name',
    required: true,
  },
  parameters: { flexLayout: 'column-stretch' },
  tags: ['behaviors'],
};
ForNativeControl.storyName = 'For a native control';

export const ForFieldComponent: Story = {
  render: (args) => html`
    ${template({ ...args, for: 'for-text-field' })}
    <swc-text-field id="for-text-field" required></swc-text-field>
  `,
  args: {
    'default-slot': 'Full name',
    required: true,
  },
  parameters: { flexLayout: 'column-stretch' },
  tags: ['behaviors'],
};
ForFieldComponent.storyName = 'For a field component';

export const InFieldLabelSlot: Story = {
  render: () => html`
    <swc-text-field id="slotted-text-field">
      <swc-field-label slot="label" required>Full name</swc-field-label>
    </swc-text-field>
  `,
  parameters: { flexLayout: 'column-stretch' },
  tags: ['behaviors'],
};
InFieldLabelSlot.storyName = 'In a field label slot';

// ────────────────────────────────
//    ACCESSIBILITY STORIES
// ────────────────────────────────

export const Accessibility: Story = {
  render: (args) => html`
    ${template({ ...args, for: 'a11y-input' })}
    <input id="a11y-input" type="text" required />
  `,
  args: {
    'default-slot': 'Full name',
    required: true,
  },
  parameters: { flexLayout: 'column-stretch' },
  tags: ['a11y'],
};
