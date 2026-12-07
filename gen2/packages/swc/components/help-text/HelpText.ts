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
import { CSSResultArray, html, nothing, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';

import { HelpTextBase } from '@adobe/spectrum-wc-core/components/help-text';
import { Icon_AlertTriangle } from '@adobe/spectrum-wc-icons/AlertTriangle.js';

import { Icon } from '../icon/Icon.js';

import styles from './help-text.css';

/**
 * Help text gives a short hint about a form field, or a message that explains why its value is not valid.
 *
 * To describe a field, set `accessible-describedby` on the field to the `id` of the help text. The `negative` variant shows its message in the error color, and with the `icon` attribute it also shows an alert icon, so the error is not shown by color alone.
 *
 * @element swc-help-text
 * @since 2.0.0-beta.1
 *
 * @example
 * <swc-help-text id="name-help">Use your legal name.</swc-help-text>
 *
 * @example
 * <swc-help-text id="name-error" variant="negative" icon>Enter a name.</swc-help-text>
 *
 * @cssprop --swc-help-text-content-color - Color of the text and the icon. Defaults to the neutral subdued content token, the negative content token for the negative variant, and the disabled content token when disabled.
 * @cssprop --swc-help-text-font-size - Font size of the text. Defaults to the font size token for the current size.
 * @cssprop --swc-help-text-line-height - Line height of the text. Defaults to a larger value for Chinese, Japanese, and Korean text.
 * @cssprop --swc-help-text-min-block-size - Minimum block size of the help text. Defaults to the component height token for the current size.
 * @cssprop --swc-help-text-text-to-visual - Gap between the icon and the text. Defaults to the base gap token for the current size.
 */
export class HelpText extends HelpTextBase {
  public static override readonly tagName = 'swc-help-text';
  public static override readonly dependencies = [Icon];

  // ──────────────────────────────
  //     RENDERING & STYLING
  // ──────────────────────────────

  public static override get styles(): CSSResultArray {
    return [styles];
  }

  protected renderIcon(): TemplateResult | typeof nothing {
    if (this.resolvedVariant !== 'negative' || !this.icon) {
      return nothing;
    }
    return html`
      <swc-icon
        class="swc-HelpText-icon"
        size=${this.resolvedSize}
        aria-hidden="true"
      >
        ${unsafeSVG(Icon_AlertTriangle())}
      </swc-icon>
    `;
  }

  protected override render(): TemplateResult {
    return html`
      <div
        class=${classMap({
          'swc-HelpText': true,
          [`swc-HelpText--size${this.resolvedSize.toUpperCase()}`]: true,
          [`swc-HelpText--${this.resolvedVariant}`]: true,
        })}
      >
        ${this.renderIcon()}
        <div class="swc-HelpText-text"><slot></slot></div>
      </div>
    `;
  }
}
