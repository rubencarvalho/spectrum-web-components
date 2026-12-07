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

import { ALERT_BANNER_VALID_VARIANTS } from '@adobe/spectrum-wc-core/components/alert-banner';

import '@adobe/spectrum-wc/components/alert-banner/swc-alert-banner.js';
import '@adobe/spectrum-wc/components/button/swc-button.js';

import {
  forcedColorsVrtParameters,
  theme,
  vrtParameters,
} from '../../../../.storybook/helpers/index.js';

// Metadata

const meta: Meta = {
  title: 'Alert banner/Alert banner VRT',
  component: 'swc-alert-banner',
  tags: ['dev'],
};

export default meta;

// Helpers

const VARIANT_LABELS = {
  neutral: 'Your trial ends in 3 days.',
  info: 'A new version is available.',
  negative: 'Your session expired. Sign in again to continue.',
} as const satisfies Record<
  (typeof ALERT_BANNER_VALID_VARIANTS)[number],
  string
>;

const actionButton = (label: string) => html`
  <swc-button
    slot="action"
    variant="secondary"
    fill-style="outline"
    static-color="white"
  >
    ${label}
  </swc-button>
`;

// Each banner is full width, so stack them in a column instead of a
// flex-wrap row. The caption above each banner names the case.
const labeled = (label: string, banner: unknown) => html`
  <div
    style="display: flex; flex-direction: column; gap: var(--swc-spacing-100);"
  >
    <span class="swc-Detail swc-Detail--sizeM">${label}</span>
    ${banner}
  </div>
`;

const permutationContent = () => html`
  ${ALERT_BANNER_VALID_VARIANTS.map((variant) =>
    labeled(
      `${variant}`,
      html`
        <swc-alert-banner open variant=${variant}>
          ${VARIANT_LABELS[variant]}
        </swc-alert-banner>
      `
    )
  )}
  ${ALERT_BANNER_VALID_VARIANTS.map((variant) =>
    labeled(
      `${variant} · dismissible`,
      html`
        <swc-alert-banner open dismissible variant=${variant}>
          ${VARIANT_LABELS[variant]}
        </swc-alert-banner>
      `
    )
  )}
  ${ALERT_BANNER_VALID_VARIANTS.map((variant) =>
    labeled(
      `${variant} · action and dismissible`,
      html`
        <swc-alert-banner open dismissible variant=${variant}>
          ${VARIANT_LABELS[variant]} ${actionButton('Action')}
        </swc-alert-banner>
      `
    )
  )}
  ${labeled(
    'Wrapping',
    html`
      <swc-alert-banner
        open
        dismissible
        variant="info"
        style="max-inline-size: 320px"
      >
        Your subscription renews automatically at the end of the billing period
        unless you cancel it from the account settings page.
        ${actionButton('Manage')}
      </swc-alert-banner>
    `
  )}
  ${labeled(
    'CJK language',
    html`
      <div
        style="display: flex; flex-direction: column; gap: var(--swc-spacing-100);"
      >
        <swc-alert-banner open dismissible variant="info" lang="ja">
          新しいバージョンが利用可能です。
        </swc-alert-banner>
        <swc-alert-banner open dismissible variant="info" lang="ko">
          새 버전을 사용할 수 있습니다.
        </swc-alert-banner>
        <swc-alert-banner open dismissible variant="info" lang="zh">
          有新版本可用。
        </swc-alert-banner>
      </div>
    `
  )}
`;

// VRT stories

// Every variant, with and without dismiss and action, plus wrapping and CJK
// line-height. Rendered once in light/ltr and once in dark/rtl in a single
// story so it costs one snapshot. The banner has no interactive pseudo-state
// styles of its own: the slotted buttons own their hover and focus styles.
export const Permutations: Story = {
  render: () => html`
    ${theme(permutationContent(), 'light', 'ltr')}
    ${theme(permutationContent(), 'dark', 'rtl')}
  `,
  parameters: vrtParameters,
};

// Forced colors adds a border to the banner, so it gets the full set.
export const ForcedColors: Story = {
  render: () => theme(permutationContent(), 'light', 'ltr'),
  parameters: forcedColorsVrtParameters,
};
