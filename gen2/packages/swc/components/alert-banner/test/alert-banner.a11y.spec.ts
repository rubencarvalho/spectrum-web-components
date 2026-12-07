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
 * Accessibility tests for Alert banner component
 *
 * ARIA snapshot tests validate the accessibility tree structure.
 * aXe WCAG compliance and color contrast validation are run via
 * test-storybook (see .storybook/test-runner.ts).
 */

test.describe('Alert banner - ARIA Snapshots', () => {
  test('should expose the message in an alert', async ({ page }) => {
    const root = await gotoStory(
      page,
      'components-alert-banner--overview',
      'swc-alert-banner'
    );
    await expect(root).toMatchAriaSnapshot(`
      - alert: Your trial ends in 3 days.
    `);
  });

  test('should expose the action and close buttons', async ({ page }) => {
    const root = await gotoStory(
      page,
      'components-alert-banner--accessibility',
      'swc-alert-banner'
    );
    await expect(root).toMatchAriaSnapshot(`
      - alert:
        - text: Your session expired. Sign in again to continue.
        - button "Sign in"
      - button "Close"
    `);
  });
});

test.describe('Alert banner - Keyboard', () => {
  test('should tab to the action then close button and dismiss with Enter', async ({
    page,
  }) => {
    const root = await gotoStory(
      page,
      'components-alert-banner--accessibility',
      'swc-alert-banner'
    );
    await page.keyboard.press('Tab');
    await expect(root.getByRole('button', { name: 'Sign in' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(root.getByRole('button', { name: 'Close' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('swc-alert-banner')).not.toBeVisible();
  });

  test('should dismiss with Escape', async ({ page }) => {
    await gotoStory(
      page,
      'components-alert-banner--accessibility',
      'swc-alert-banner'
    );
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await expect(page.locator('swc-alert-banner')).not.toBeVisible();
  });
});
