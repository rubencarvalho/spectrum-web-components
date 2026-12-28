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

import {
  LINEAR_PROGRESS_LABEL_POSITIONS,
  LINEAR_PROGRESS_STATIC_COLORS,
  LINEAR_PROGRESS_VALID_SIZES,
  type LinearProgressLabelPosition,
  type LinearProgressSize,
  type LinearProgressStaticColor,
} from '@adobe/spectrum-wc-core/mixins/index.js';

import '@adobe/spectrum-wc/components/progress-bar/swc-progress-bar.js';

import {
  forcedColorsVrtParameters,
  row,
  SIZE_LABELS,
  staticColorBackground,
  theme,
  vrtParameters,
} from '../../../../.storybook/helpers/index.js';

// Metadata

const meta: Meta = {
  title: 'Progress bar/Progress bar VRT',
  component: 'swc-progress-bar',
  tags: ['dev'],
};

export default meta;

// Helpers

const labelPositionLabels = {
  top: 'Top label',
  side: 'Side label',
} as const satisfies Record<LinearProgressLabelPosition, string>;

const staticColorLabels = {
  white: 'Static white',
  black: 'Static black',
} as const satisfies Record<LinearProgressStaticColor, string>;

type ProgressBarCase = {
  size?: LinearProgressSize;
  value?: number;
  minValue?: number;
  maxValue?: number;
  indeterminate?: boolean;
  labelPosition?: LinearProgressLabelPosition;
  staticColor?: LinearProgressStaticColor;
  label?: string;
  description?: string;
  accessibleLabel?: string;
  valueLabel?: string;
  formatOptions?: Intl.NumberFormatOptions;
  lang?: string;
  style?: string;
};

// `formatOptions` is a JS-only property (no attribute), so it's set via a
// `.formatOptions=` property binding rather than an attribute like the rest
// of these cases.
const renderProgressBar = ({
  size,
  value = 50,
  minValue,
  maxValue,
  indeterminate = false,
  labelPosition,
  staticColor,
  label,
  description,
  accessibleLabel,
  valueLabel,
  formatOptions,
  lang,
  style,
}: ProgressBarCase) => html`
  <swc-progress-bar
    size=${size ?? nothing}
    value=${indeterminate ? nothing : value}
    min-value=${minValue ?? nothing}
    max-value=${maxValue ?? nothing}
    ?indeterminate=${indeterminate}
    label-position=${labelPosition ?? nothing}
    static-color=${staticColor ?? nothing}
    accessible-label=${accessibleLabel ?? nothing}
    value-label=${valueLabel ?? nothing}
    lang=${lang ?? nothing}
    style=${style ?? nothing}
    .formatOptions=${formatOptions}
  >
    ${label
      ? html`
          <span slot="label">${label}</span>
        `
      : nothing}
    ${description
      ? html`
          <span slot="description">${description}</span>
        `
      : nothing}
  </swc-progress-bar>
`;

// Mirrors meter.vrt.ts, which shares linear-progress-base.css: every size,
// both label positions, the CSS-visible range edges (0 %, midpoint, 100 %),
// an over-range value clamped to a full bar, every anatomy combination from
// the docs Anatomy story, the custom-range and format-options behaviors,
// label wrapping, CJK label rendering, and static colors on their contrast
// backgrounds. Progress bar has no variants; it adds the indeterminate state,
// which hides the value text. Indeterminate gets its own row at each label
// position and static color, because Chromatic freezes its animation to a
// single frame that could be mistaken for a determinate value in a mixed row.
const permutationContent = () => html`
  ${row(
    LINEAR_PROGRESS_VALID_SIZES.map((size) =>
      renderProgressBar({ size, label: SIZE_LABELS[size] })
    ),
    'Sizes'
  )}
  ${row(
    LINEAR_PROGRESS_LABEL_POSITIONS.map((labelPosition) =>
      renderProgressBar({
        labelPosition,
        label: labelPositionLabels[labelPosition],
      })
    ),
    'Label position'
  )}
  ${row(
    [
      renderProgressBar({ value: 0, label: '0%' }),
      renderProgressBar({ value: 25, label: '25%' }),
      renderProgressBar({ value: 50, label: '50%' }),
      renderProgressBar({ value: 75, label: '75%' }),
      renderProgressBar({ value: 100, label: '100%' }),
      renderProgressBar({
        value: 150,
        maxValue: 100,
        label: 'Over 100%',
        valueLabel: '150%',
      }),
    ],
    'Values'
  )}
  ${row(
    [
      ...LINEAR_PROGRESS_LABEL_POSITIONS.map((labelPosition) =>
        renderProgressBar({
          indeterminate: true,
          labelPosition,
          label: `Indeterminate · ${labelPositionLabels[labelPosition].toLowerCase()}`,
        })
      ),
      renderProgressBar({
        indeterminate: true,
        accessibleLabel: 'Indeterminate with no visible label',
      }),
    ],
    'Indeterminate'
  )}
  ${row(
    [
      renderProgressBar({ value: 40, label: 'Label only' }),
      renderProgressBar({
        value: 40,
        label: 'Label and description',
        description: 'Additional context below the bar',
      }),
      renderProgressBar({
        value: 40,
        accessibleLabel: 'Screen-reader-only label',
      }),
      renderProgressBar({
        value: 40,
        label: 'Custom value text',
        valueLabel: '3 of 4 steps',
      }),
    ],
    'Anatomy'
  )}
  ${row(
    [
      renderProgressBar({
        minValue: 0,
        maxValue: 10,
        value: 3,
        label: 'Custom range',
        valueLabel: '3 of 10',
      }),
      renderProgressBar({
        value: 42,
        label: 'Format options',
        formatOptions: { style: 'unit', unit: 'megabyte' },
      }),
    ],
    'Behaviors'
  )}
  ${row(
    [
      renderProgressBar({
        label:
          'A label long enough to wrap onto multiple lines within the available inline space',
        style: 'max-inline-size: 200px;',
      }),
    ],
    'Wrapping'
  )}
  ${row(
    [
      renderProgressBar({ lang: 'ja', label: 'ファイルをアップロード中' }),
      renderProgressBar({ lang: 'ko', label: '파일 업로드 중' }),
      renderProgressBar({ lang: 'zh', label: '正在上传文件' }),
    ],
    'CJK language'
  )}
  ${LINEAR_PROGRESS_STATIC_COLORS.map((staticColor) =>
    staticColorBackground(
      row(
        [
          renderProgressBar({
            staticColor,
            label: staticColorLabels[staticColor],
          }),
          renderProgressBar({
            staticColor,
            labelPosition: 'side',
            label: `${staticColorLabels[staticColor]} · side label`,
          }),
          renderProgressBar({
            staticColor,
            indeterminate: true,
            label: `${staticColorLabels[staticColor]} · indeterminate`,
          }),
        ],
        staticColorLabels[staticColor]
      ),
      staticColor
    )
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

// Covers the system-color fill and track, including the static color cases,
// which must not keep their authored colors under forced colors.
export const ForcedColors: Story = {
  render: () => theme(permutationContent(), 'light', 'ltr'),
  parameters: forcedColorsVrtParameters,
};
