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

import { html, nothing } from 'lit';
import type { Meta, StoryObj as Story } from '@storybook/web-components';

import { FIELD_GROUP_VALID_SIZES } from '@adobe/spectrum-wc-core/components/field-group/index.js';

import '@adobe/spectrum-wc/components/field-group/swc-field-group.js';

import type { CustomPropertyCase } from '../../../../.storybook/helpers/index.js';
import {
  captioned,
  coveredCustomProperties,
  customPropertyRows,
  forcedColorsVrtParameters,
  row,
  theme,
  verifyCustomPropertyCoverage,
  vrtParameters,
} from '../../../../.storybook/helpers/index.js';
import customElementsManifest from '../../../../dist/custom-elements.json';

// Metadata

const meta: Meta = {
  title: 'Field group/Field group VRT',
  component: 'swc-field-group',
  tags: ['dev'],
};

export default meta;

// Helpers

type Orientation = 'vertical' | 'horizontal';

type GroupCase = {
  size?: (typeof FIELD_GROUP_VALID_SIZES)[number];
  orientation?: Orientation;
  invalid?: boolean;
  description?: string | null;
  errorText?: string | null;
  style?: string;
};

const renderGroup = ({
  size = 'm',
  orientation = 'vertical',
  invalid = false,
  description = 'Choose how we reach you.',
  errorText = invalid ? 'Select at least one option.' : null,
  style,
}: GroupCase) => html`
  <swc-field-group
    accessible-label="Notifications"
    size=${size}
    orientation=${orientation}
    ?invalid=${invalid}
    style=${style ?? nothing}
  >
    ${description
      ? html`
          <span slot="description">${description}</span>
        `
      : nothing}
    ${errorText
      ? html`
          <span slot="error-text">${errorText}</span>
        `
      : nothing}
    <label>
      <input type="checkbox" />
      Email
    </label>
    <label>
      <input type="checkbox" />
      Text message
    </label>
    <label>
      <input type="checkbox" />
      Push notification
    </label>
  </swc-field-group>
`;

const permutationContent = () => html`
  ${row(
    FIELD_GROUP_VALID_SIZES.map((size) =>
      captioned(renderGroup({ size }), `Size ${size}`)
    ),
    'Sizes'
  )}
  ${row(
    FIELD_GROUP_VALID_SIZES.map((size) =>
      captioned(
        renderGroup({ size, orientation: 'horizontal' }),
        `Horizontal ${size}`
      )
    ),
    'Horizontal sizes'
  )}
  ${row(
    [
      captioned(renderGroup({ description: null }), 'Without description'),
      captioned(renderGroup({ invalid: true }), 'Invalid'),
      captioned(
        renderGroup({ invalid: true, errorText: null }),
        'Invalid with description only'
      ),
      captioned(
        renderGroup({ invalid: true, description: null, errorText: null }),
        'Invalid without text'
      ),
    ],
    'States'
  )}
`;

// Custom properties

type GroupPropertyCase = CustomPropertyCase<`--swc-${string}`> & {
  invalid?: boolean;
};

const GROUP_PROPERTY_CASES: readonly GroupPropertyCase[] = [
  { property: '--swc-field-group-item-gap', value: '48px' },
  { property: '--swc-field-group-row-gap', value: '40px' },
  { property: '--swc-form-field-description-font-size', value: '20px' },
  {
    property: '--swc-form-field-invalid-icon-gap',
    value: '32px',
    invalid: true,
  },
];

const renderGroupProperty = ({ invalid }: GroupPropertyCase, style?: string) =>
  renderGroup({ invalid, style });

const verifyCoverage = () =>
  verifyCustomPropertyCoverage({
    customElementsManifest,
    modulePath: 'components/field-group/FieldGroup.ts',
    declarationName: 'FieldGroup',
    coveredProperties: coveredCustomProperties(GROUP_PROPERTY_CASES),
  });

// VRT stories

export const Permutations: Story = {
  render: () => html`
    ${theme(permutationContent(), 'light', 'ltr')}
    ${theme(permutationContent(), 'dark', 'rtl')}
  `,
  parameters: vrtParameters,
};

export const ForcedColors: Story = {
  render: () =>
    theme(
      html`
        ${row([renderGroup({})], 'Default')}
        ${row([renderGroup({ invalid: true })], 'Invalid')}
      `,
      'light',
      'ltr'
    ),
  parameters: forcedColorsVrtParameters,
};

export const CustomProperties: Story = {
  render: () =>
    theme(
      customPropertyRows(GROUP_PROPERTY_CASES, renderGroupProperty),
      'light',
      'ltr'
    ),
  parameters: vrtParameters,
  play: verifyCoverage,
};
