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

import '@adobe/spectrum-wc/components/help-text/swc-help-text.js';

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
  title: 'Help text/Help text VRT',
  component: 'swc-help-text',
  tags: ['dev'],
};

export default meta;

// Helpers

// The wrapped text shows --swc-help-text-line-height, and the icon shows
// --swc-help-text-text-to-visual.
const HELP_TEXT_PROPERTY_CASES: readonly CustomPropertyCase<`--swc-help-text-${string}`>[] =
  [
    { property: '--swc-help-text-content-color', value: 'magenta' },
    { property: '--swc-help-text-font-size', value: '24px' },
    { property: '--swc-help-text-line-height', value: '3' },
    { property: '--swc-help-text-min-block-size', value: '80px' },
    { property: '--swc-help-text-text-to-visual', value: '40px' },
  ];

const renderPropertyCase = (_: unknown, style?: string) => html`
  <swc-help-text
    variant="negative"
    icon
    style="max-inline-size: 240px;${style ?? ''}"
  >
    Your password must be at least 12 characters and include a number.
  </swc-help-text>
`;

const customPropertiesContent = () =>
  customPropertyRows(HELP_TEXT_PROPERTY_CASES, renderPropertyCase);

const verifyCoverage = async () => {
  await verifyCustomPropertyCoverage({
    customElementsManifest,
    modulePath: 'components/help-text/HelpText.ts',
    declarationName: 'HelpText',
    coveredProperties: coveredCustomProperties(HELP_TEXT_PROPERTY_CASES),
  });
};

// VRT stories

export const CustomProperties: Story = {
  render: () => theme(customPropertiesContent(), 'light', 'ltr'),
  parameters: vrtParameters,
  play: verifyCoverage,
};
