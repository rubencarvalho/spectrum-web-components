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
 * Accessibility tests for Clear Button component.
 *
 * ARIA snapshot tests validate the accessibility tree structure.
 * aXe WCAG compliance and color contrast validation are run via
 * test-storybook (see .storybook/test-runner.ts). Both are included
 * in the `test:a11y` command.
 */

test.describe('Clear Button - ARIA Snapshots', () => {
  test('should expose a named button in the overview story', async ({
    page,
  }) => {
    const root = await gotoStory(
      page,
      'components-clear-button--overview',
      'swc-clear-button'
    );
    await expect(root).toMatchAriaSnapshot(`
      - button "Clear"
    `);
  });

  test('should handle anatomy story', async ({ page }) => {
    const root = await gotoStory(
      page,
      'components-clear-button--anatomy',
      'swc-clear-button'
    );
    await expect(root).toMatchAriaSnapshot(`
      - button "Clear"
    `);
  });

  test('should handle different sizes', async ({ page }) => {
    const root = await gotoStory(
      page,
      'components-clear-button--sizes',
      'swc-clear-button'
    );
    await expect(root).toMatchAriaSnapshot(`
      - button "Clear (s)"
      - button "Clear (m)"
      - button "Clear (l)"
      - button "Clear (xl)"
    `);
  });

  test('should handle static colors', async ({ page }) => {
    const root = await gotoStory(
      page,
      'components-clear-button--static-colors',
      'swc-clear-button'
    );
    await expect(root).toMatchAriaSnapshot(`
      - button "Clear (white)"
    `);
  });

  test('should handle default and disabled states', async ({ page }) => {
    const root = await gotoStory(
      page,
      'components-clear-button--states',
      'swc-clear-button'
    );
    await expect(root).toMatchAriaSnapshot(`
      - button "Clear"
      - button "Clear" [disabled]
    `);
  });

  test('should handle accessibility story naming patterns', async ({
    page,
  }) => {
    const root = await gotoStory(
      page,
      'components-clear-button--accessibility',
      'swc-clear-button'
    );
    await expect(root).toMatchAriaSnapshot(`
      - button "Clear"
      - button "Clear search"
      - button "Clear" [disabled]
    `);
  });
});

test.describe('Clear Button - Keyboard', () => {
  test('should route tab focus to the internal button via delegatesFocus', async ({
    page,
  }) => {
    const root = await gotoStory(
      page,
      'components-clear-button--overview',
      'swc-clear-button'
    );

    await page.keyboard.press('Tab');

    const focusedTag = await root
      .locator('swc-clear-button')
      .first()
      .evaluate((element) => {
        const shadowRoot = element.shadowRoot;
        return shadowRoot?.activeElement?.tagName.toLowerCase();
      });

    expect(focusedTag, 'delegated focus lands on the inner native button').toBe(
      'button'
    );
  });

  test('should activate with Enter and Space', async ({ page }) => {
    const root = await gotoStory(
      page,
      'components-clear-button--overview',
      'swc-clear-button'
    );

    const clearButton = root.locator('swc-clear-button').first();
    await clearButton.evaluate((element) => {
      (window as unknown as { clicks: number }).clicks = 0;
      element.addEventListener('click', () => {
        (window as unknown as { clicks: number }).clicks += 1;
      });
    });

    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');

    const clicks = await page.evaluate(
      () => (window as unknown as { clicks: number }).clicks
    );
    expect(clicks, 'Enter and Space each activate the button').toBe(2);
  });

  test('should skip disabled clear button when tabbing through states', async ({
    page,
  }) => {
    const root = await gotoStory(
      page,
      'components-clear-button--states',
      'swc-clear-button'
    );

    await page.keyboard.press('Tab');

    const firstButtonFocused = await root
      .locator('swc-clear-button')
      .nth(0)
      .evaluate((element) => {
        const shadowRoot = element.shadowRoot;
        const button = shadowRoot?.querySelector('button');
        return shadowRoot?.activeElement === button && !button?.disabled;
      });

    expect(
      firstButtonFocused,
      'first enabled clear button receives focus'
    ).toBe(true);

    await page.keyboard.press('Tab');

    const disabledButtonFocused = await root
      .locator('swc-clear-button')
      .nth(1)
      .evaluate((element) => {
        const shadowRoot = element.shadowRoot;
        const button = shadowRoot?.querySelector('button');
        return shadowRoot?.activeElement === button;
      });

    expect(
      disabledButtonFocused,
      'disabled clear button is not focused after tab'
    ).toBe(false);
  });
});
