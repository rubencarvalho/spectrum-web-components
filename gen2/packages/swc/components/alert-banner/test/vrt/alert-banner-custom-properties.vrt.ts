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

import '@adobe/spectrum-wc/components/alert-banner/swc-alert-banner.js';
import '@adobe/spectrum-wc/components/button/swc-button.js';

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
  title: 'Alert banner/Alert banner VRT',
  component: 'swc-alert-banner',
  tags: ['dev'],
};

export default meta;

// Helpers

// --swc-alert-banner-icon-size and --swc-alert-banner-gap only resolve on a
// variant with an icon. --swc-alert-banner-line-height is tested with wrapping
// text so the multi-line spacing shows.
type AlertBannerPropertyCase =
  CustomPropertyCase<`--swc-alert-banner-${string}`> & {
    icon?: boolean;
    wrap?: boolean;
  };

const ALERT_BANNER_PROPERTY_CASES: readonly AlertBannerPropertyCase[] = [
  { property: '--swc-alert-banner-background-color', value: 'magenta' },
  { property: '--swc-alert-banner-color', value: 'yellow' },
  { property: '--swc-alert-banner-min-height', value: '120px' },
  { property: '--swc-alert-banner-max-inline-size', value: '400px' },
  { property: '--swc-alert-banner-font-size', value: '24px' },
  { property: '--swc-alert-banner-line-height', value: '3', wrap: true },
  { property: '--swc-alert-banner-icon-size', value: '40px', icon: true },
  { property: '--swc-alert-banner-gap', value: '48px', icon: true },
  { property: '--swc-alert-banner-padding-inline-start', value: '64px' },
];

const renderPropertyCase = (
  { icon, wrap }: AlertBannerPropertyCase,
  style?: string
) => html`
  <swc-alert-banner
    open
    dismissible
    variant=${icon ? 'info' : 'neutral'}
    style="${wrap ? 'max-inline-size: 320px;' : ''}${style ?? ''}"
  >
    ${wrap
      ? 'Your subscription renews automatically at the end of the billing period.'
      : 'Your trial ends in 3 days.'}
  </swc-alert-banner>
`;

const modPropertiesContent = () =>
  customPropertyRows(ALERT_BANNER_PROPERTY_CASES, renderPropertyCase);

const coveredAlertBannerCustomProperties = coveredCustomProperties(
  ALERT_BANNER_PROPERTY_CASES
);

const verifyCoverage = async () => {
  await verifyCustomPropertyCoverage({
    customElementsManifest,
    modulePath: 'components/alert-banner/AlertBanner.ts',
    declarationName: 'AlertBanner',
    coveredProperties: coveredAlertBannerCustomProperties,
  });
};

// VRT stories

export const CustomProperties: Story = {
  render: () => theme(modPropertiesContent(), 'light', 'ltr'),
  parameters: vrtParameters,
  play: verifyCoverage,
};
