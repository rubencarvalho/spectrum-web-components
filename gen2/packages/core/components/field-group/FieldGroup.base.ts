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
import {
  FieldDescriptionMixin,
  LabellingMixin,
  SizedMixin,
} from '@adobe/spectrum-wc-core/mixins/index.js';
import { validateEnum, warnIf } from '@adobe/spectrum-wc-core/utils/index.js';

import {
  FIELD_GROUP_ORIENTATIONS,
  FIELD_GROUP_VALID_SIZES,
  type FieldGroupOrientation,
  type FieldGroupSize,
} from './FieldGroup.types.js';

const DOCS_URL =
  'https://spectrum-web-components.adobe.com/?path=/docs/components-field-group--docs';

/**
 * Lays out a set of fields as one named group with optional group-level
 * description or error text. Rendering lives in `swc-field-group`.
 *
 * @attribute {FieldGroupSize} size - Size of the group's gaps and text.
 *
 * @slot - The fields to group.
 * @slot description - Group-level guidance text.
 * @slot error-text - Error text shown while `invalid` is set; replaces `description`.
 */
export abstract class FieldGroupBase extends SizedMixin(
  FieldDescriptionMixin(LabellingMixin(SpectrumElement)),
  {
    validSizes: FIELD_GROUP_VALID_SIZES,
    defaultSize: 'm',
  }
) {
  /** @internal */
  public static readonly ORIENTATIONS: readonly FieldGroupOrientation[] =
    FIELD_GROUP_ORIENTATIONS;

  /**
   * Size of the group's gaps and text. Defaults to `m`. It does not change
   * the size of the slotted fields.
   */
  declare public size: FieldGroupSize;

  /**
   * Direction the fields are laid out in: stacked in a column (`vertical`) or
   * side by side in a wrapping row (`horizontal`).
   */
  @property({ type: String, reflect: true })
  public orientation: FieldGroupOrientation = 'vertical';

  /**
   * Marks the group as invalid. Shows an error icon and the `error-text` slot
   * in place of `description`. Provide `error-text` so the state reaches
   * assistive technology.
   */
  @property({ type: Boolean, reflect: true })
  public invalid = false;

  protected override update(changedProperties: PropertyValues): void {
    validateEnum(this, {
      prop: 'orientation',
      value: this.orientation,
      valid: (this.constructor as typeof FieldGroupBase).ORIENTATIONS,
      url: DOCS_URL,
    });
    super.update(changedProperties);
  }

  protected override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    // Assistive technology only gets the invalid state through the error text.
    warnIf(
      this,
      this.invalid && !this.hasErrorTextSlotContent,
      `<${this.localName}> is invalid but has no "error-text" content, so assistive technology receives no error message.`,
      DOCS_URL,
      {
        type: 'accessibility',
        issues: ['add content to the "error-text" slot.'],
      }
    );
  }
}
