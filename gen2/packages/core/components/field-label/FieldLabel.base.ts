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
  componentDocsHref,
  validateEnum,
} from '@adobe/spectrum-wc-core/utils/index.js';

import {
  FIELD_LABEL_SIDE_ALIGNED,
  FIELD_LABEL_VALID_SIZES,
  type FieldLabelSideAligned,
  type FieldLabelSize,
} from './FieldLabel.types.js';

let idCounter = 0;

/**
 * Adds `id` to a space-separated token list, keeping the tokens already there.
 */
const addToken = (list: string | null | undefined, id: string): string => {
  const tokens = (list ?? '').split(/\s+/).filter(Boolean);
  return (tokens.includes(id) ? tokens : [...tokens, id]).join(' ');
};

/**
 * Removes `id` from a space-separated token list.
 */
const removeToken = (list: string | null | undefined, id: string): string =>
  (list ?? '')
    .split(/\s+/)
    .filter((token) => token && token !== id)
    .join(' ');

/**
 * A control that exposes `accessibleLabelledby`, such as a gen2 form field,
 * which resolves the ids against its own tree root and names its inner control.
 */
interface AccessibleLabelledbyTarget extends HTMLElement {
  accessibleLabelledby?: string;
}

/**
 * A field label is the visible text label for a form control. It names the
 * control that `for` points at and forwards a click on the label as focus.
 *
 * @attribute {ElementSize} size - The size of the label.
 *
 * @slot - Text of the label.
 */
export abstract class FieldLabelBase extends SizedMixin(SpectrumElement, {
  validSizes: FIELD_LABEL_VALID_SIZES,
  defaultSize: 'm',
}) {
  /**
   * The size of the label.
   *
   * @default m
   */
  declare public size: FieldLabelSize;

  // ──────────────────
  //     SHARED API
  // ──────────────────

  /**
   * Whether the control the label belongs to is required. Adds a required
   * indicator to the label.
   */
  @property({ type: Boolean, reflect: true })
  public required: boolean = false;

  /**
   * Whether the control the label belongs to is disabled. Dims the label and
   * stops a click on it from moving focus.
   */
  @property({ type: Boolean, reflect: true })
  public disabled: boolean = false;

  /**
   * Places the label beside the control instead of above it. `start` aligns the
   * text to the start edge and `end` to the end edge.
   */
  @property({ type: String, reflect: true, attribute: 'side-aligned' })
  public sideAligned?: FieldLabelSideAligned;

  /**
   * The `id` of the control to label. The control must be in the same document
   * or shadow root as the label.
   */
  @property({ type: String })
  public for?: string;

  // ──────────────────────
  //     IMPLEMENTATION
  // ──────────────────────

  private _target: HTMLElement | null = null;
  private _namedId: string | null = null;
  private _observer: MutationObserver | null = null;

  public override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('click', this._handleClick);
    // `updated()` covers the first connection; a later move needs a fresh sync.
    if (this.hasUpdated) {
      this._syncAssociation();
    }
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('click', this._handleClick);
    this._observer?.disconnect();
    this._observer = null;
    this._unnameTarget();
  }

  protected override update(changes: PropertyValues): void {
    if (this.sideAligned) {
      validateEnum(this, {
        prop: 'side-aligned',
        value: this.sideAligned,
        valid: FIELD_LABEL_SIDE_ALIGNED,
        url: componentDocsHref(this.localName),
      });
    }
    super.update(changes);
  }

  protected override updated(changes: PropertyValues): void {
    super.updated(changes);
    if (changes.has('for')) {
      this._syncAssociation();
    }
  }

  private _resolveTarget(): HTMLElement | null {
    if (!this.for) {
      return null;
    }
    // Same-root resolution: a Document or ShadowRoot, never across a boundary.
    const root = this.getRootNode() as Document | ShadowRoot;
    return root.getElementById?.(this.for) ?? null;
  }

  /**
   * Resolves the target again and observes the tree root while `for` is set, so
   * a control that is added, removed, or given a new `id` later is still found.
   */
  private _syncAssociation(): void {
    this._observer?.disconnect();
    this._observer = null;
    if (this.for && this.isConnected) {
      this._observer = new MutationObserver(() => this._syncTarget());
      this._observer.observe(this.getRootNode(), {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['id'],
      });
    }
    this._syncTarget();
  }

  private _syncTarget(): void {
    const target = this._resolveTarget();
    if (target && !this.id) {
      this.id = `swc-field-label-${++idCounter}`;
    }
    if (target === this._target && this._namedId === (target && this.id)) {
      return;
    }
    this._unnameTarget();
    if (target) {
      this._nameTarget(target);
    }
  }

  private _nameTarget(target: HTMLElement): void {
    const labelId = this.id;
    const field = target as AccessibleLabelledbyTarget;
    if ('accessibleLabelledby' in field) {
      field.accessibleLabelledby = addToken(
        field.accessibleLabelledby,
        labelId
      );
    } else {
      target.setAttribute(
        'aria-labelledby',
        addToken(target.getAttribute('aria-labelledby'), labelId)
      );
    }
    this._target = target;
    this._namedId = labelId;
  }

  private _unnameTarget(): void {
    const target = this._target;
    const labelId = this._namedId;
    this._target = null;
    this._namedId = null;
    if (!target || !labelId) {
      return;
    }
    const field = target as AccessibleLabelledbyTarget;
    if ('accessibleLabelledby' in field) {
      field.accessibleLabelledby =
        removeToken(field.accessibleLabelledby, labelId) || undefined;
      return;
    }
    const next = removeToken(target.getAttribute('aria-labelledby'), labelId);
    if (next) {
      target.setAttribute('aria-labelledby', next);
    } else {
      target.removeAttribute('aria-labelledby');
    }
  }

  private readonly _handleClick = (event: MouseEvent): void => {
    if (this.disabled || event.defaultPrevented) {
      return;
    }
    this._resolveTarget()?.focus();
  };
}
