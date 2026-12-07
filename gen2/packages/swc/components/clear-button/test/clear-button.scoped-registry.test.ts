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

import { html } from 'lit';
import { expect } from '@storybook/test';
import type { Meta, StoryObj as Story } from '@storybook/web-components';

import { ClearButton } from '@adobe/spectrum-wc/components/clear-button';
import { UiIcon } from '@adobe/spectrum-wc/components/ui-icons';
import { supportsScopedRegistries } from '@adobe/spectrum-wc-core/element/index.js';

export default {
  title: 'Clear button/Scoped registry tests',
  tags: ['!autodocs', 'dev'],
  render: () => html`
    <div></div>
  `,
} as Meta;

// Scoped stories return early in browsers without scoped registries, such as
// Firefox. Playwright's bundled Chromium supports them.
const scoped = supportsScopedRegistries();

// This file imports class modules only. Nothing here may define globally.
export const ClassImportTest: Story = {
  play: async ({ step }) => {
    await step('importing the class does not define elements', () => {
      expect(customElements.get('swc-clear-button')).toBeUndefined();
      expect(customElements.get('swc-ui-icon')).toBeUndefined();
    });

    await step('the class declares its tag and internal elements', () => {
      expect(ClearButton.tagName).toBe('swc-clear-button');
      expect(ClearButton.dependencies).toContain(UiIcon);
    });
  },
};

export const ScopedRegistryTest: Story = {
  play: async ({ step }) => {
    if (!scoped) {
      return;
    }
    const registry = new CustomElementRegistry();

    await step('define(registry) adds Clear Button and its UI icon', () => {
      ClearButton.define(registry);
      expect(registry.get('swc-clear-button')).toBe(ClearButton);
      expect(registry.get('swc-ui-icon')).toBe(UiIcon);
      expect(customElements.get('swc-clear-button')).toBeUndefined();
      expect(customElements.get('swc-ui-icon')).toBeUndefined();
    });

    await step(
      'the internal UI icon comes from the host registry',
      async () => {
        const host = document.createElement('div');
        document.body.append(host);
        const root = host.attachShadow({
          mode: 'open',
          customElementRegistry: registry,
        });
        root.innerHTML =
          '<swc-clear-button accessible-label="Clear"></swc-clear-button>';
        const clearButton = root.querySelector(
          'swc-clear-button'
        ) as ClearButton;
        await clearButton.updateComplete;
        const icon = clearButton.shadowRoot?.querySelector('swc-ui-icon');

        expect(clearButton).toBeInstanceOf(ClearButton);
        expect(icon).toBeInstanceOf(UiIcon);
        expect(icon?.customElementRegistry).toBe(registry);
        host.remove();
      }
    );
  },
};
