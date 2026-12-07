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

import { CSSResultArray, html, TemplateResult } from 'lit';

import { FieldLabelBase } from '@adobe/spectrum-wc-core/components/field-label';

import { UiIcon } from '../ui-icons/UiIcon.js';

import visuallyHiddenStyles from '../../stylesheets/_lit-styles/visually-hidden.css';
import styles from './field-label.css';

const REQUIRED_TEXT = '(required)';

/**
 * The visible text label of a form control. It names the control that its `for`
 * attribute points at, forwards a click on the label as focus to that control,
 * and can show that the control is required.
 *
 * @element swc-field-label
 * @since 2.0.0-beta.1
 *
 * @example
 * <swc-field-label for="name" required>Name</swc-field-label>
 * <input id="name" required />
 *
 * @cssprop --swc-field-label-color - Color of the label text.
 * @cssprop --swc-field-label-font-size - Font size of the label text.
 * @cssprop --swc-field-label-required-gap - Space between the label text and the required indicator.
 * @cssprop --swc-field-label-side-gap - Space between a side-aligned label and its control.
 */
export class FieldLabel extends FieldLabelBase {
  public static override readonly tagName = 'swc-field-label';

  public static override readonly dependencies = [UiIcon];

  // ──────────────────────────────
  //     RENDERING & STYLING
  // ──────────────────────────────

  public static override get styles(): CSSResultArray {
    return [visuallyHiddenStyles, styles];
  }

  protected override render(): TemplateResult {
    // The word joiner keeps the indicator on the same line as the last word.
    // The icon is decorative; the visually hidden text names the state for
    // assistive technology, which reads it as part of the label's name.
    return html`
      <slot></slot>
      ${this.required
        ? html`
            &#8288;
            <span class="swc-FieldLabel-requiredIndicator" aria-hidden="true">
              <swc-ui-icon
                icon="asterisk"
                size=${this.resolvedSize}
              ></swc-ui-icon>
            </span>
            <span class="swc-VisuallyHidden">${REQUIRED_TEXT}</span>
          `
        : ''}
    `;
  }
}
