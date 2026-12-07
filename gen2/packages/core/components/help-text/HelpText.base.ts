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
import { PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';

import { SpectrumElement } from '@adobe/spectrum-wc-core/element/index.js';
import { SizedMixin } from '@adobe/spectrum-wc-core/mixins/index.js';
import {
  resolveEnum,
  validateEnum,
  warnIf,
} from '@adobe/spectrum-wc-core/utils/index.js';

import {
  HELP_TEXT_VALID_SIZES,
  HELP_TEXT_VALID_VARIANTS,
  type HelpTextSize,
  type HelpTextVariant,
} from './HelpText.types.js';

const DOCS_URL =
  'https://spectrum-web-components.adobe.com/?path=/docs/components-help-text--docs';

/**
 * Help text gives a short hint about a form field, or a message that explains why its value is not valid.
 *
 * @slot - The help text content.
 * @attribute {ElementSize} size - The size of the help text.
 */
export abstract class HelpTextBase extends SizedMixin(SpectrumElement, {
  validSizes: HELP_TEXT_VALID_SIZES,
}) {
  /**
   * The size of the help text. Match the size of the field it describes.
   */
  declare public size: HelpTextSize;

  // ──────────────────
  //     SHARED API
  // ──────────────────

  /**
   * The variant of the help text. Use `negative` for a validation message.
   * Invalid values warn in dev mode and render as `neutral`.
   */
  @property({ type: String, reflect: true })
  public variant: HelpTextVariant = 'neutral';

  /**
   * Whether the negative variant shows an alert icon next to the text.
   * The icon has no effect on the neutral variant.
   */
  @property({ type: Boolean, reflect: true })
  public icon = false;

  /**
   * Whether the help text uses the disabled color. This changes appearance
   * only: the text stays available to assistive technologies.
   */
  @property({ type: Boolean, reflect: true })
  public disabled = false;

  // ──────────────────────
  //     IMPLEMENTATION
  // ──────────────────────

  /**
   * @internal
   *
   * The variant used for rendering. Invalid values are kept on `variant` as
   * set and resolve to `neutral` here.
   */
  protected get resolvedVariant(): HelpTextVariant {
    return resolveEnum(this.variant, HELP_TEXT_VALID_VARIANTS, 'neutral');
  }

  protected override update(changes: PropertyValues): void {
    validateEnum(this, {
      prop: 'variant',
      value: this.variant,
      valid: HELP_TEXT_VALID_VARIANTS,
      url: DOCS_URL,
    });
    warnIf(
      this,
      this.resolvedVariant === 'negative' && !this.icon,
      `<${this.localName}> with variant="negative" and no icon relies on its text and color to show the error.`,
      DOCS_URL,
      {
        type: 'accessibility',
        issues: [
          'set the `icon` attribute so the error is not shown by color alone, or',
          'make sure the field already shows its own error icon next to this message.',
        ],
      }
    );
    super.update(changes);
  }
}
