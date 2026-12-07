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
  HELP_TEXT_VALID_SIZES,
  HELP_TEXT_VALID_VARIANTS,
} from '@adobe/spectrum-wc-core/components/help-text';

import '@adobe/spectrum-wc/components/help-text/swc-help-text.js';

import {
  forcedColorsVrtParameters,
  groupPermutationsBy,
  row,
  theme,
  vrtParameters,
} from '../../../../.storybook/helpers/index.js';

// Metadata

const meta: Meta = {
  title: 'Help text/Help text VRT',
  component: 'swc-help-text',
  tags: ['dev'],
};

export default meta;

// Helpers

const MESSAGES = {
  neutral: 'Use your legal name.',
  negative: 'Enter a name to continue.',
} as const satisfies Record<(typeof HELP_TEXT_VALID_VARIANTS)[number], string>;

const permutations = HELP_TEXT_VALID_VARIANTS.flatMap((variant) =>
  HELP_TEXT_VALID_SIZES.flatMap((size) =>
    [false, true].flatMap((disabled) =>
      (variant === 'negative' ? [false, true] : [false]).map((icon) => ({
        variant,
        size,
        disabled,
        icon,
      }))
    )
  )
);

const CJK_MESSAGES = [
  ['ja', '名前を入力してください。'],
  ['ko', '이름을 입력하세요.'],
  ['zh', '请输入姓名。'],
] as const;

const renderPermutation = ({
  variant,
  size,
  disabled,
  icon,
}: (typeof permutations)[number]) => html`
  <swc-help-text
    variant=${variant}
    size=${size}
    ?icon=${icon}
    ?disabled=${disabled}
  >
    ${MESSAGES[variant]}
  </swc-help-text>
`;

const permutationContent = () => html`
  ${groupPermutationsBy(permutations, 'variant').map(([variant, perms]) =>
    row(perms.map(renderPermutation), variant)
  )}
  ${row(
    [
      html`
        <swc-help-text variant="negative" icon style="max-inline-size: 200px">
          Your password must be at least 12 characters and include a number.
        </swc-help-text>
      `,
    ],
    'wrapping'
  )}
  ${row(
    CJK_MESSAGES.map(
      ([lang, message]) => html`
        <swc-help-text variant="negative" icon lang=${lang}>
          ${message}
        </swc-help-text>
      `
    ),
    'CJK language'
  )}
`;

// VRT stories

export const Permutations: Story = {
  render: () => html`
    ${theme(permutationContent(), 'light', 'ltr')}
    ${theme(permutationContent(), 'dark', 'rtl')}
  `,
  parameters: vrtParameters,
};

export const ForcedColors: Story = {
  render: () => theme(permutationContent(), 'light', 'ltr'),
  parameters: forcedColorsVrtParameters,
};
