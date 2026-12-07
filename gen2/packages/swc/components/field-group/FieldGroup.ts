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
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';

import { FieldGroupBase } from '@adobe/spectrum-wc-core/components/field-group';
import { Icon_AlertTriangle } from '@adobe/spectrum-wc-icons/AlertTriangle.js';

import { Icon } from '../icon/Icon.js';

import formFieldStyles from '../../stylesheets/_lit-styles/form-fields.css';
import styles from './field-group.css';

/**
 * Lays out a set of fields, such as checkboxes, radios, or text fields, as one
 * named group with optional group-level description or error text.
 *
 * @element swc-field-group
 * @since 2.0.0-beta.8
 *
 * @slot - The fields to group.
 * @slot description - Group-level guidance text.
 * @slot error-text - Error text shown while `invalid` is set; replaces `description`.
 *
 * @cssprop --swc-field-group-item-gap - Space between items, or between wrapped rows when horizontal. Changes by size.
 * @cssprop --swc-field-group-row-gap - Space between the items and the description or error text. Changes by size.
 * @cssprop --swc-form-field-description-font-size - Font size of the description and error text. Changes by size.
 * @cssprop --swc-form-field-invalid-icon-gap - Space between the error icon and the error message. Changes by size.
 *
 * @example
 * <swc-field-group accessible-label="Notifications">
 *   <label><input type="checkbox" name="email" /> Email</label>
 *   <label><input type="checkbox" name="sms" /> Text message</label>
 * </swc-field-group>
 */
export class FieldGroup extends FieldGroupBase {
  public static override readonly tagName = 'swc-field-group';
  public static override readonly dependencies = [Icon];

  public static override get styles(): CSSResultArray {
    return [formFieldStyles, styles];
  }

  /** The element that carries `role="group"`, its name, and its description. */
  public override get roleElement(): Element | null {
    return this.renderRoot.querySelector('.swc-FieldGroup');
  }

  protected override render(): TemplateResult {
    // `aria-invalid` is not allowed on `role="group"`, so the invalid state
    // reaches assistive technology through the described-by error text.
    return html`
      <div class="swc-FormField swc-FieldGroup" role="group">
        <div class="swc-FieldGroup-items">
          <slot></slot>
        </div>
        ${this.renderFieldDescription({
          invalid: this.invalid,
          errorIcon: html`
            <swc-icon>${unsafeSVG(Icon_AlertTriangle())}</swc-icon>
          `,
        })}
      </div>
    `;
  }
}
