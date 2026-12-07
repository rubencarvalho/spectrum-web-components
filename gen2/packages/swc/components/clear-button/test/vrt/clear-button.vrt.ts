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

import { BUTTON_VALID_SIZES } from '@adobe/spectrum-wc-core/components/button';
import { CLEAR_BUTTON_STATIC_COLORS } from '@adobe/spectrum-wc-core/components/clear-button';

import '@adobe/spectrum-wc/components/clear-button/swc-clear-button.js';

import {
  createPermutations,
  FORCED_STATES,
  forcedColorsVrtParameters,
  forcePseudoStates,
  groupPermutationsBy,
  renderStorybookPermutation,
  row,
  staticColorBackground,
  theme,
  vrtParameters,
} from '../../../../.storybook/helpers/index.js';

// Metadata

const meta: Meta = {
  title: 'Clear Button/Clear Button VRT',
  component: 'swc-clear-button',
  tags: ['dev'],
};

export default meta;

// Helpers

const renderClearButtonPermutation = renderStorybookPermutation(
  'swc-clear-button',
  { 'accessible-label': 'Clear' }
);

// One snapshot per size: the cross icon renders via the internal
// <swc-ui-icon>, which selects a discrete art asset per size step.
const SIZE_PERMUTATIONS = createPermutations([{ size: BUTTON_VALID_SIZES }]);

const DISABLED_PERMUTATIONS = [{ disabled: true }];

const FORCED_STATE_PERMUTATIONS = createPermutations([
  { 'data-force-state': FORCED_STATES },
]);

const STATIC_COLOR_PERMUTATION_GROUPS = CLEAR_BUTTON_STATIC_COLORS.map(
  (color) => ({
    color,
    sizes: createPermutations([
      { 'static-color': [color], size: BUTTON_VALID_SIZES },
    ]),
    disabled: [{ 'static-color': color, disabled: true }],
    forcedStates: createPermutations([
      { 'static-color': [color], 'data-force-state': FORCED_STATES },
    ]),
  })
);

const forceClearButtonStates = forcePseudoStates(
  'swc-clear-button[data-force-state]',
  '.swc-ClearButton'
);

const permutationContent = () => html`
  ${row(SIZE_PERMUTATIONS.map(renderClearButtonPermutation), 'Sizes')}
  ${row(DISABLED_PERMUTATIONS.map(renderClearButtonPermutation), 'Disabled')}
  ${groupPermutationsBy(FORCED_STATE_PERMUTATIONS, 'data-force-state').map(
    ([state, perms]) => row(perms.map(renderClearButtonPermutation), state)
  )}
  ${STATIC_COLOR_PERMUTATION_GROUPS.map(
    ({ color, sizes, disabled, forcedStates }) =>
      staticColorBackground(
        [
          row(sizes.map(renderClearButtonPermutation), `Static ${color}`),
          row(
            disabled.map(renderClearButtonPermutation),
            `Static ${color} · disabled`
          ),
          ...groupPermutationsBy(forcedStates, 'data-force-state').map(
            ([state, perms]) =>
              row(
                perms.map(renderClearButtonPermutation),
                `Static ${color} · ${state}`
              )
          ),
        ],
        color
      )
  )}
`;

// VRT stories

// Rendered once in light/ltr and once in dark/rtl (that combination covers
// both axes) in a single story so it costs one snapshot. Forced states are
// applied after render because :hover and :active cannot be triggered by
// synthetic events (see helpers/pseudo-state.ts).
export const Permutations: Story = {
  render: () => html`
    ${theme(permutationContent(), 'light', 'ltr')}
    ${theme(permutationContent(), 'dark', 'rtl')}
  `,
  parameters: vrtParameters,
  play: forceClearButtonStates,
};

export const ForcedColors: Story = {
  render: () => theme(permutationContent(), 'light', 'ltr'),
  parameters: forcedColorsVrtParameters,
  play: forceClearButtonStates,
};
