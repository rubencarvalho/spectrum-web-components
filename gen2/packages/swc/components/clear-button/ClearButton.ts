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
import { ifDefined } from 'lit/directives/if-defined.js';

import { ClearButtonBase } from '@adobe/spectrum-wc-core/components/clear-button';

import { UiIcon } from '../ui-icons/UiIcon.js';

import styles from './clear-button.css';

/**
 * A compact control that clears the value of a field, such as a search field
 * or a tag.
 *
 * Renders a native `<button type="button">` with delegated focus. Every
 * instance needs a discernible name via `accessible-label`. The cross icon is
 * decorative (`aria-hidden="true"`).
 *
 * @element swc-clear-button
 * @since 2.0.0-beta.2
 *
 * @example
 * ```html
 * <swc-clear-button accessible-label="Clear search"></swc-clear-button>
 * ```
 *
 * @example
 * ```html
 * <swc-clear-button static-color="white" accessible-label="Clear search"></swc-clear-button>
 * ```
 *
 * @fires click - Dispatched when the button is activated by pointer, Enter, or Space. Bubbles and crosses shadow boundaries. Suppressed while `disabled`.
 *
 * @cssprop --swc-clear-button-size - Inline and block size of the clear button. Defaults to the medium component height token.
 * @cssprop --swc-clear-button-icon-color-default - Cross icon color in the default state.
 * @cssprop --swc-clear-button-icon-color-hover - Cross icon color when hovered.
 * @cssprop --swc-clear-button-icon-color-down - Cross icon color when pressed.
 * @cssprop --swc-clear-button-icon-color-focus - Cross icon color when keyboard focused.
 * @cssprop --swc-clear-button-icon-color-disabled - Cross icon color when disabled.
 * @cssprop --swc-clear-button-background-color-default - Background color in the default state. Transparent by default.
 * @cssprop --swc-clear-button-background-color-hover - Background color when hovered. Transparent by default.
 * @cssprop --swc-clear-button-background-color-down - Background color when pressed. Transparent by default.
 * @cssprop --swc-clear-button-background-color-focus - Background color when keyboard focused. Transparent by default.
 * @cssprop --swc-clear-button-focus-indicator-color - Focus ring color. Defaults to the focus indicator color token.
 */
export class ClearButton extends ClearButtonBase {
  public static override readonly tagName = 'swc-clear-button';
  public static override readonly dependencies = [UiIcon];

  // ──────────────────────────────
  //     RENDERING & STYLING
  // ──────────────────────────────

  public static override get styles(): CSSResultArray {
    return [styles];
  }

  protected override render(): TemplateResult {
    // swc-ui-icon's "size" selects both the optically-tuned glyph step and its
    // rendered box (CONTRIBUTOR-DOCS/03_project-planning/05_strategies/icon-rfc.md,
    // section 7). The clear button forwards its own size.
    return html`
      <button
        class="swc-ClearButton"
        type="button"
        @click=${this.handleClick}
        ?disabled=${this.disabled}
        aria-label=${ifDefined(this.accessibleLabel ?? undefined)}
      >
        <span class="swc-ClearButton-icon" aria-hidden="true">
          <swc-ui-icon icon="cross" size=${this.resolvedSize}></swc-ui-icon>
        </span>
      </button>
    `;
  }
}
