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

import { expect, test } from '@playwright/test';
import { gotoStory } from '@swc-test-helpers/playwright';

/**
 * Accessibility tests for Help text component
 *
 * ARIA snapshot tests validate the accessibility tree structure.
 * aXe WCAG compliance and color contrast validation are run via
 * test-storybook (see .storybook/test-runner.ts).
 */

test.describe('Help text - ARIA Snapshots', () => {
  test('should expose the text without a role', async ({ page }) => {
    const root = await gotoStory(
      page,
      'components-help-text--overview',
      'swc-help-text'
    );
    await expect(root).toMatchAriaSnapshot(`
      - text: Use your legal name.
    `);
  });

  test('should keep the negative message as text and hide the icon', async ({
    page,
  }) => {
    const root = await gotoStory(
      page,
      'components-help-text--anatomy',
      'swc-help-text'
    );
    await expect(root).toMatchAriaSnapshot(`
      - text: Enter a name to continue.
    `);
    await expect(root.locator('swc-icon')).toHaveAttribute(
      'aria-hidden',
      'true'
    );
  });
});

test.describe('Help text - Field description', () => {
  test('should describe the field through accessible-describedby', async ({
    page,
  }) => {
    const root = await gotoStory(
      page,
      'components-help-text--accessibility',
      'swc-text-field'
    );
    const describedBy = await root
      .locator('swc-text-field')
      .locator('input')
      .evaluate((input) =>
        (input as HTMLInputElement).ariaDescribedByElements?.map(
          (element) => element.id
        )
      );
    expect(describedBy).toEqual(['accessibility-name-help']);
  });
});
