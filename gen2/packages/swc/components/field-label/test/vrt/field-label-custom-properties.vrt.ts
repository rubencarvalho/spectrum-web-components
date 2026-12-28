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

import '@adobe/spectrum-wc/components/field-label/swc-field-label.js';

import type { CustomPropertyCase } from '../../../../.storybook/helpers/index.js';
import {
  coveredCustomProperties,
  customPropertyRows,
  theme,
  verifyCustomPropertyCoverage,
  vrtParameters,
} from '../../../../.storybook/helpers/index.js';
import customElementsManifest from '../../../../dist/custom-elements.json';

// Metadata

const meta: Meta = {
  title: 'Field label/Field label VRT',
  component: 'swc-field-label',
  tags: ['dev'],
};

export default meta;

// Helpers

// --swc-field-label-required-gap only resolves with the required indicator.
// --swc-field-label-side-gap only resolves with `side-aligned`.
type FieldLabelPropertyCase =
  CustomPropertyCase<`--swc-field-label-${string}`> & {
    required?: boolean;
    sideAligned?: boolean;
  };

const FIELD_LABEL_PROPERTY_CASES: readonly FieldLabelPropertyCase[] = [
  { property: '--swc-field-label-color', value: 'magenta' },
  { property: '--swc-field-label-font-size', value: '32px' },
  { property: '--swc-field-label-required-gap', value: '32px', required: true },
  { property: '--swc-field-label-side-gap', value: '48px', sideAligned: true },
];

const renderPropertyCase = (
  { required, sideAligned }: FieldLabelPropertyCase,
  style?: string
) => html`
  <swc-field-label
    ?required=${required}
    side-aligned=${sideAligned ? 'start' : nothing}
    style=${style ?? nothing}
  >
    Email address
  </swc-field-label>
`;

const customPropertiesContent = () =>
  customPropertyRows(FIELD_LABEL_PROPERTY_CASES, renderPropertyCase);

const verifyCoverage = async () => {
  await verifyCustomPropertyCoverage({
    customElementsManifest,
    modulePath: 'components/field-label/FieldLabel.ts',
    declarationName: 'FieldLabel',
    coveredProperties: coveredCustomProperties(FIELD_LABEL_PROPERTY_CASES),
  });
};

// VRT stories

export const CustomProperties: Story = {
  render: () => theme(customPropertiesContent(), 'light', 'ltr'),
  parameters: vrtParameters,
  play: verifyCoverage,
};
