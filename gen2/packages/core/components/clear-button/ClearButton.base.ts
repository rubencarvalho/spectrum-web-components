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

import type { PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';

import { ButtonBase } from '@adobe/spectrum-wc-core/components/button';
import { validateEnum } from '@adobe/spectrum-wc-core/utils';

import {
  CLEAR_BUTTON_STATIC_COLORS,
  type ClearButtonStaticColor,
} from './ClearButton.types.js';

/**
 * Abstract base class for clear button components. Extends ButtonBase with a
 * static color treatment. The cross icon is always rendered, so an
 * `accessible-label` is required.
 *
 * @attribute {ClearButtonStaticColor} static-color - Static color treatment for display over colored or image backgrounds.
 */
export abstract class ClearButtonBase extends ButtonBase {
  // ──────────────────────
  //     SHARED API
  // ──────────────────────

  /** @internal */
  static readonly STATIC_COLORS: readonly ClearButtonStaticColor[] =
    CLEAR_BUTTON_STATIC_COLORS;

  /**
   * Static color treatment for display over colored or image backgrounds.
   */
  @property({ type: String, reflect: true, attribute: 'static-color' })
  public staticColor?: ClearButtonStaticColor;

  // ──────────────────────
  //     IMPLEMENTATION
  // ──────────────────────

  /**
   * Clear buttons always render a cross icon; treat as icon-present for
   * shared {@link ButtonBase} accessibility checks.
   *
   * @internal
   */
  protected override get hasIcon(): boolean {
    return true;
  }

  /** @internal */
  protected override get hasLabel(): boolean {
    return false;
  }

  // ──────────────────────
  //     IMPLEMENTATION
  // ──────────────────────

  protected override update(changedProperties: PropertyValues): void {
    // Lit sets the property to null when the attribute is removed.
    if (this.staticColor != null) {
      validateEnum(this, {
        prop: 'static-color',
        value: this.staticColor,
        valid: (this.constructor as typeof ClearButtonBase).STATIC_COLORS,
        url: this.docsHref,
      });
    }
    super.update(changedProperties);
  }
}
