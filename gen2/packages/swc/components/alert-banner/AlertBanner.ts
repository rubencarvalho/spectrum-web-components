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
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';

import {
  AlertBannerBase,
  type AlertBannerVariant,
} from '@adobe/spectrum-wc-core/components/alert-banner';
import { Icon_AlertTriangle } from '@adobe/spectrum-wc-icons/AlertTriangle.js';
import { Icon_InfoCircle } from '@adobe/spectrum-wc-icons/InfoCircle.js';

import { CloseButton } from '../close-button/CloseButton.js';
import { Icon } from '../icon/Icon.js';

import styles from './alert-banner.css';

/**
 * An alert banner shows pressing and high-signal messages, such as system alerts.
 * It is meant to be noticed and prompt users to take action.
 *
 * The message and `action` slot content sit in a `role="alert"` live region, so
 * assistive technologies announce them when the banner opens.
 *
 * @element swc-alert-banner
 * @since 2.0.0-beta.1
 *
 * @example
 * <swc-alert-banner open variant="info" dismissible>
 *   Your trial ends in 3 days.
 * </swc-alert-banner>
 *
 * @example
 * <swc-alert-banner open variant="negative">
 *   Your session expired.
 *   <swc-button slot="action" static-color="white" variant="secondary" fill-style="outline">Sign in</swc-button>
 * </swc-alert-banner>
 *
 * @cssprop --swc-alert-banner-background-color - Background color of the banner. Defaults to the neutral subdued background token, or the informative or negative token for those variants.
 * @cssprop --swc-alert-banner-color - Color of the message text. Defaults to white.
 * @cssprop --swc-alert-banner-min-height - Minimum block size of the banner.
 * @cssprop --swc-alert-banner-max-inline-size - Maximum inline size of the banner.
 * @cssprop --swc-alert-banner-font-size - Font size of the message text.
 * @cssprop --swc-alert-banner-line-height - Line height of the message text. Defaults to a larger value for Chinese, Japanese, and Korean text.
 * @cssprop --swc-alert-banner-icon-size - Size of the status icon.
 * @cssprop --swc-alert-banner-gap - Gap between the status icon and the message.
 * @cssprop --swc-alert-banner-padding-inline-start - Inline-start padding of the banner.
 */
export class AlertBanner extends AlertBannerBase {
  public static override readonly tagName = 'swc-alert-banner';
  public static override readonly dependencies = [CloseButton, Icon];

  // ──────────────────────────────
  //     RENDERING & STYLING
  // ──────────────────────────────

  public static override get styles(): CSSResultArray {
    return [styles];
  }

  protected override renderIcon(
    variant: AlertBannerVariant
  ): TemplateResult | typeof nothing {
    switch (variant) {
      case 'info':
        return html`
          <swc-icon>${unsafeSVG(Icon_InfoCircle())}</swc-icon>
        `;
      case 'negative':
        return html`
          <swc-icon>${unsafeSVG(Icon_AlertTriangle())}</swc-icon>
        `;
      default:
        return nothing;
    }
  }

  protected renderDismiss(): TemplateResult | typeof nothing {
    if (!this.dismissible) {
      return nothing;
    }
    return html`
      <div class="swc-AlertBanner-end">
        <swc-close-button
          accessible-label="Close"
          static-color="white"
          @click=${this.shouldClose}
        ></swc-close-button>
      </div>
    `;
  }

  protected override render(): TemplateResult {
    const icon = this.renderIcon(this.resolvedVariant);
    return html`
      <div class="swc-AlertBanner">
        <div class="swc-AlertBanner-body" role="alert">
          <div class="swc-AlertBanner-content">
            ${icon === nothing
              ? nothing
              : html`
                  <span class="swc-AlertBanner-icon" aria-hidden="true">
                    ${icon}
                  </span>
                `}
            <div class="swc-AlertBanner-text">
              <slot></slot>
            </div>
          </div>
          <slot name="action"></slot>
        </div>
        ${this.renderDismiss()}
      </div>
    `;
  }
}
