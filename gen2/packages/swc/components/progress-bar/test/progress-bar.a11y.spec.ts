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
 * Accessibility tests for Progress bar component
 *
 * ARIA snapshot tests validate the accessibility tree structure. The WAI-ARIA
 * `progressbar` role lives on the shadow `.swc-LinearProgress` wrapper; the
 * host carries no ARIA role. aXe WCAG compliance and color contrast validation
 * are run via test-storybook (see .storybook/test-runner.ts). Both are
 * included in the `test:a11y` command.
 */

test.describe('Progress bar - ARIA Snapshots', () => {
  test('exposes the progressbar role with the slotted label as its name', async ({
    page,
  }) => {
    const root = await gotoStory(
      page,
      'components-progress-bar--overview',
      'swc-progress-bar'
    );
    await expect(root).toMatchAriaSnapshot(`
      - progressbar "Uploading file"
    `);
  });

  test('names each progress bar across the anatomy variations', async ({
    page,
  }) => {
    const root = await gotoStory(
      page,
      'components-progress-bar--anatomy',
      'swc-progress-bar'
    );
    await expect(root).toMatchAriaSnapshot(`
      - progressbar "Label only"
      - progressbar "Label and description"
      - progressbar "Screen-reader-only label"
      - progressbar "Custom value text"
    `);
  });

  test('names each progress bar across sizes', async ({ page }) => {
    const root = await gotoStory(
      page,
      'components-progress-bar--sizes',
      'swc-progress-bar'
    );
    await expect(root).toMatchAriaSnapshot(`
      - progressbar "Small"
      - progressbar "Medium"
      - progressbar "Large"
      - progressbar "Extra-large"
    `);
  });

  test('names each progress bar across label positions', async ({ page }) => {
    const root = await gotoStory(
      page,
      'components-progress-bar--label-position',
      'swc-progress-bar'
    );
    await expect(root).toMatchAriaSnapshot(`
      - progressbar "Top label"
      - progressbar "Side label"
    `);
  });

  test('exposes a progress bar for each value across the range', async ({
    page,
  }) => {
    const root = await gotoStory(
      page,
      'components-progress-bar--values',
      'swc-progress-bar'
    );
    await expect(root).toMatchAriaSnapshot(`
      - progressbar "0 %"
      - progressbar "25 %"
      - progressbar "50 %"
      - progressbar "75 %"
      - progressbar "100 %"
    `);
  });

  test('reports the current value to assistive technology', async ({
    page,
  }) => {
    const root = await gotoStory(
      page,
      'components-progress-bar--overview',
      'swc-progress-bar'
    );
    const progressbar = root.getByRole('progressbar');
    await expect(progressbar).toHaveAttribute('aria-valuenow', '75');
    await expect(progressbar).toHaveAttribute('aria-valuemin', '0');
    await expect(progressbar).toHaveAttribute('aria-valuemax', '100');
  });

  test('exposes no value while indeterminate', async ({ page }) => {
    const root = await gotoStory(
      page,
      'components-progress-bar--indeterminate',
      'swc-progress-bar'
    );
    const progressbar = root.getByRole('progressbar', {
      name: 'Loading content',
    });
    await expect(progressbar).toBeVisible();
    await expect(progressbar).not.toHaveAttribute('aria-valuenow');
    await expect(progressbar).not.toHaveAttribute('aria-valuetext');
  });

  test('exposes a progress bar with a custom numeric range', async ({
    page,
  }) => {
    const root = await gotoStory(
      page,
      'components-progress-bar--custom-range',
      'swc-progress-bar'
    );
    const progressbar = root.getByRole('progressbar', {
      name: 'Steps completed',
    });
    await expect(progressbar).toHaveAttribute('aria-valuemax', '10');
    await expect(progressbar).toHaveAttribute('aria-valuenow', '3');
    await expect(progressbar).toHaveAttribute('aria-valuetext', '3 of 10');
  });

  test('should not be keyboard focusable', async ({ page }) => {
    const root = await gotoStory(
      page,
      'components-progress-bar--overview',
      'swc-progress-bar'
    );
    const progressBar = root.locator('swc-progress-bar');
    await expect(progressBar).not.toBeFocused();
    await page.keyboard.press('Tab');
    await expect(progressBar).not.toBeFocused();
  });
});
