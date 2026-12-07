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

import {
  FIELD_LABEL_SIDE_ALIGNED,
  FIELD_LABEL_VALID_SIZES,
} from '@adobe/spectrum-wc-core/components/field-label/index.js';

import '@adobe/spectrum-wc/components/field-label/swc-field-label.js';

import {
  forcedColorsVrtParameters,
  row,
  SIZE_LABELS,
  theme,
  vrtParameters,
} from '../../../../.storybook/helpers/index.js';

// Metadata

const meta: Meta = {
  title: 'Field label/Field label VRT',
  component: 'swc-field-label',
  tags: ['dev'],
};

export default meta;

// Helpers

const permutationContent = () => html`
  ${row(
    FIELD_LABEL_VALID_SIZES.map(
      (size) => html`
        <swc-field-label size=${size}>${SIZE_LABELS[size]}</swc-field-label>
      `
    ),
    'Size'
  )}
  ${row(
    FIELD_LABEL_VALID_SIZES.map(
      (size) => html`
        <swc-field-label size=${size} required>
          ${SIZE_LABELS[size]}
        </swc-field-label>
      `
    ),
    'Required'
  )}
  ${row(
    FIELD_LABEL_VALID_SIZES.map(
      (size) => html`
        <swc-field-label size=${size} disabled>
          ${SIZE_LABELS[size]}
        </swc-field-label>
      `
    ),
    'Disabled'
  )}
  ${row(
    FIELD_LABEL_VALID_SIZES.map(
      (size) => html`
        <swc-field-label size=${size} disabled required>
          ${SIZE_LABELS[size]}
        </swc-field-label>
      `
    ),
    'Disabled · required'
  )}
  ${FIELD_LABEL_SIDE_ALIGNED.map((sideAligned) =>
    row(
      FIELD_LABEL_VALID_SIZES.map(
        (size) => html`
          <div style="inline-size: 12rem;">
            <swc-field-label
              size=${size}
              side-aligned=${sideAligned}
              required
              style="inline-size: 10rem;"
            >
              ${SIZE_LABELS[size]}
            </swc-field-label>
          </div>
        `
      ),
      `Side aligned · ${sideAligned}`
    )
  )}
  ${row(
    [
      html`
        <swc-field-label required style="max-inline-size: 100px;">
          Document review pending approval from manager
        </swc-field-label>
      `,
    ],
    'Wrapping'
  )}
  ${row(
    [
      html`
        <swc-field-label lang="ja" required>
          承認待ちワークフロー
        </swc-field-label>
      `,
      html`
        <swc-field-label lang="ko" required>승인 대기 워크플로</swc-field-label>
      `,
      html`
        <swc-field-label lang="zh" required>待审批工作流程</swc-field-label>
      `,
    ],
    'CJK language'
  )}
`;

// VRT stories

// Sizes, required, disabled, side aligned, wrapping, and CJK line-height.
// Rendered once in light/ltr and once in dark/rtl, in a single snapshot.
export const Permutations: Story = {
  render: () => html`
    ${theme(permutationContent(), 'light', 'ltr')}
    ${theme(permutationContent(), 'dark', 'rtl')}
  `,
  parameters: vrtParameters,
};

// Disabled text uses GrayText in forced-colors mode.
export const ForcedColors: Story = {
  render: () => theme(permutationContent(), 'light', 'ltr'),
  parameters: forcedColorsVrtParameters,
};
