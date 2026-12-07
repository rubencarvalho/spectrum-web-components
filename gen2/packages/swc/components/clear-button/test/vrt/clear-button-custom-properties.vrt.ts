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

import '@adobe/spectrum-wc/components/clear-button/swc-clear-button.js';

import type {
  CustomPropertyCase,
  ForcedPseudoState,
} from '../../../../.storybook/helpers/index.js';
import {
  coveredCustomProperties,
  customPropertyRows,
  forcePseudoStates,
  theme,
  verifyCustomPropertyCoverage,
  vrtParameters,
} from '../../../../.storybook/helpers/index.js';
import customElementsManifest from '../../../../dist/custom-elements.json';

// Metadata

const meta: Meta = {
  title: 'Clear Button/Clear Button VRT',
  component: 'swc-clear-button',
  tags: ['dev'],
};

export default meta;

// Helpers

const forceClearButtonStates = forcePseudoStates(
  'swc-clear-button[data-force-state]',
  '.swc-ClearButton'
);

// Every `--swc-clear-button-*` custom property is a public contract:
// consumers override these directly. One row per property: a reference clear
// button next to the same button with that one property overridden to an
// obviously different value.
type ModPropertyCase = CustomPropertyCase<`--swc-clear-button-${string}`> & {
  forceState?: ForcedPseudoState;
  disabled?: boolean;
};

const MOD_PROPERTY_CASES: readonly ModPropertyCase[] = [
  { property: '--swc-clear-button-size', value: '64px' },
  { property: '--swc-clear-button-icon-color-default', value: 'magenta' },
  {
    property: '--swc-clear-button-icon-color-hover',
    value: 'magenta',
    forceState: 'hover',
  },
  {
    property: '--swc-clear-button-icon-color-down',
    value: 'magenta',
    forceState: 'active',
  },
  {
    property: '--swc-clear-button-icon-color-focus',
    value: 'magenta',
    forceState: 'focus-visible',
  },
  {
    property: '--swc-clear-button-icon-color-disabled',
    value: 'magenta',
    disabled: true,
  },
  {
    property: '--swc-clear-button-background-color-default',
    value: 'magenta',
  },
  {
    property: '--swc-clear-button-background-color-hover',
    value: 'magenta',
    forceState: 'hover',
  },
  {
    property: '--swc-clear-button-background-color-down',
    value: 'magenta',
    forceState: 'active',
  },
  {
    property: '--swc-clear-button-background-color-focus',
    value: 'magenta',
    forceState: 'focus-visible',
  },
  {
    property: '--swc-clear-button-focus-indicator-color',
    value: 'magenta',
    forceState: 'focus-visible',
  },
];

const modPropertyClearButton = (
  { forceState, disabled }: ModPropertyCase,
  style?: string
) => html`
  <swc-clear-button
    accessible-label="Clear"
    ?disabled=${disabled}
    data-force-state=${forceState ?? nothing}
    style=${style ?? nothing}
  ></swc-clear-button>
`;

const modPropertiesContent = () =>
  customPropertyRows(MOD_PROPERTY_CASES, modPropertyClearButton);

const coveredClearButtonCustomProperties =
  coveredCustomProperties(MOD_PROPERTY_CASES);

const forceStatesAndVerifyCoverage = async (
  context: Parameters<ReturnType<typeof forcePseudoStates>>[0]
) => {
  await forceClearButtonStates(context);
  await verifyCustomPropertyCoverage({
    customElementsManifest,
    modulePath: 'components/clear-button/ClearButton.ts',
    declarationName: 'ClearButton',
    coveredProperties: coveredClearButtonCustomProperties,
  });
};

// VRT stories

export const CustomProperties: Story = {
  render: () => theme(modPropertiesContent(), 'light', 'ltr'),
  parameters: vrtParameters,
  play: forceStatesAndVerifyCoverage,
};
