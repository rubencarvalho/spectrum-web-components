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
  getActiveElement,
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

const hasToken = (list: string | null | undefined, id: string): boolean =>
  (list ?? '').split(/\s+/).includes(id);

/**
 * Elements whose own click already has a meaning, so a click on one inside the
 * label must not move focus away from it.
 */
const INTERACTIVE_SELECTOR =
  'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]:not([contenteditable="false"])';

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

type UpdatableElement = { requestUpdate(): void };

/** A control that holds element references instead of an id list. */
interface ElementReferenceTarget extends HTMLElement {
  ariaLabelledByElements: readonly Element[] | null;
}

type NamingChannel = 'property' | 'elements' | 'attribute';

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
  private _namedChannel: NamingChannel | null = null;
  // True only when this label inserted its id, so cleanup never strips an id
  // that the consumer wrote into the list.
  private _addedToken = false;
  private _observer: MutationObserver | null = null;
  private _awaitedDefinition: string | null = null;
  private _cancelDefinitionWait: (() => void) | null = null;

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
    this._cancelDefinitionWait?.();
    this._cancelDefinitionWait = null;
    this._awaitedDefinition = null;
    this._unnameTarget();
  }

  protected override update(changes: PropertyValues): void {
    if (this.sideAligned !== undefined && this.sideAligned !== null) {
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
      this._ensureId();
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

  private _ensureId(): void {
    if (this.id) {
      return;
    }
    const root = this.getRootNode() as Document | ShadowRoot;
    let candidate: string;
    do {
      candidate = `swc-field-label-${++idCounter}`;
    } while (root.getElementById?.(candidate));
    this.id = candidate;
  }

  private _syncTarget(): void {
    // A label that is out of the document must not name anything.
    const target = this.isConnected ? this._resolveTarget() : null;
    if (target && !this.id) {
      // Removing the id of a labelled control's label must not unname it.
      this._ensureId();
    }
    const name = target?.localName ?? '';
    if (
      target &&
      name.includes('-') &&
      !customElements.get(name) &&
      this._awaitedDefinition !== name
    ) {
      // Which naming channel applies depends on the upgraded class. The wait
      // is cancelled on disconnect, so a label that leaves the page can be
      // freed even if the tag is never defined.
      this._awaitedDefinition = name;
      const holder: { label: FieldLabelBase | null } = { label: this };
      this._cancelDefinitionWait = (): void => {
        holder.label = null;
      };
      void customElements.whenDefined(name).then(() => {
        const label = holder.label;
        if (label) {
          label._awaitedDefinition = null;
          label._cancelDefinitionWait = null;
          label._syncTarget();
        }
      });
    }
    const channel = this._channelFor(target);
    if (
      target === this._target &&
      this._namedId === (target && this.id) &&
      this._namedChannel === channel
    ) {
      return;
    }
    this._unnameTarget();
    if (target && channel) {
      this._nameTarget(target, channel);
    }
  }

  /**
   * Picks how to name a target. A gen2 field takes `accessibleLabelledby`. A
   * control that holds element references (`ariaLabelledByElements`, with no
   * `aria-labelledby` attribute) keeps them, because writing the attribute
   * would clear them. Any other control takes the `aria-labelledby` attribute.
   */
  private _channelFor(target: HTMLElement | null): NamingChannel | null {
    if (!target) {
      return null;
    }
    if ('accessibleLabelledby' in target) {
      return 'property';
    }
    const references = (target as ElementReferenceTarget)
      .ariaLabelledByElements;
    if (references?.length && !target.getAttribute('aria-labelledby')) {
      return 'elements';
    }
    return 'attribute';
  }

  private _nameTarget(target: HTMLElement, channel: NamingChannel): void {
    const labelId = this.id;
    const field = target as AccessibleLabelledbyTarget;
    if (channel === 'property') {
      const current = field.accessibleLabelledby;
      this._addedToken = !hasToken(current, labelId);
      field.accessibleLabelledby = addToken(current, labelId);
      // The id may already be listed while the label was not in the tree yet.
      // An unchanged value does not re-render the field, so ask it to resolve.
      (field as Partial<UpdatableElement>).requestUpdate?.();
    } else if (channel === 'elements') {
      const references = (target as ElementReferenceTarget)
        .ariaLabelledByElements as readonly Element[];
      this._addedToken = !references.includes(this);
      if (this._addedToken) {
        (target as ElementReferenceTarget).ariaLabelledByElements = [
          ...references,
          this,
        ];
      }
    } else {
      const current = target.getAttribute('aria-labelledby');
      this._addedToken = !hasToken(current, labelId);
      target.setAttribute('aria-labelledby', addToken(current, labelId));
    }
    this._target = target;
    this._namedId = labelId;
    this._namedChannel = channel;
  }

  private _unnameTarget(): void {
    const target = this._target;
    const labelId = this._namedId;
    const channel = this._namedChannel;
    const added = this._addedToken;
    this._target = null;
    this._namedId = null;
    this._namedChannel = null;
    this._addedToken = false;
    if (!target || !labelId || !added) {
      return;
    }
    const field = target as AccessibleLabelledbyTarget;
    if (channel === 'property') {
      field.accessibleLabelledby =
        removeToken(field.accessibleLabelledby, labelId) || undefined;
      return;
    }
    if (channel === 'elements') {
      const remaining = (
        (target as ElementReferenceTarget).ariaLabelledByElements ?? []
      ).filter((element) => element !== this);
      (target as ElementReferenceTarget).ariaLabelledByElements =
        remaining.length ? remaining : null;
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
    // Focus waits until the event has finished, so a listener on an ancestor
    // can still cancel it with `preventDefault()`, as it can for a native label.
    // Only nodes before the label in the composed path are inside it. This
    // includes nodes in the shadow roots of slotted elements.
    const path = event.composedPath();
    const clickedInteractive = path
      .slice(0, path.indexOf(this))
      .some(
        (node) => node instanceof Element && node.matches(INTERACTIVE_SELECTOR)
      );
    const activeBefore = getActiveElement(this.ownerDocument);
    // The target is fixed at click time, so a listener that retargets or
    // enables the label cannot redirect or allow this click.
    const target = this.disabled ? null : this._resolveTarget();
    if (!target) {
      return;
    }
    setTimeout(() => {
      if (
        !this.isConnected ||
        this.disabled ||
        event.defaultPrevented ||
        clickedInteractive ||
        this._resolveTarget() !== target ||
        // A listener that moved focus on its own has the final say.
        getActiveElement(this.ownerDocument) !== activeBefore
      ) {
        return;
      }
      target.focus();
    });
  };
}
