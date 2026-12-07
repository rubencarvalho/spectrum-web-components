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
 * Accessibility tests for the Field label component
 *
 * ARIA snapshot tests validate the accessibility tree structure.
 * aXe WCAG compliance and color contrast validation are run via
 * test-storybook (see .storybook/test-runner.ts).
 */

// The accessible name is exact: no joiner or asterisk leaks into it.
const REQUIRED_NAME = 'Full name (required)';

test.describe('Field label - ARIA Snapshots', () => {
  test('a native control takes its name from the label', async ({ page }) => {
    await gotoStory(
      page,
      'components-field-label--accessibility',
      'swc-field-label'
    );

    await expect(page.getByRole('textbox', { name: /Full name/ })).toHaveCount(
      1
    );
  });

  test('a required label states the requirement in text', async ({ page }) => {
    await gotoStory(
      page,
      'components-field-label--accessibility',
      'swc-field-label'
    );

    await expect(page.getByRole('textbox')).toHaveAccessibleName(REQUIRED_NAME);
  });

  test('a label without `required` adds no extra text', async ({ page }) => {
    await gotoStory(
      page,
      'components-field-label--overview',
      'swc-field-label'
    );

    await expect(page.getByRole('textbox')).toHaveAccessibleName(
      'Email address'
    );
  });

  test('a field component takes its name from the label', async ({
    page,
    browserName,
  }) => {
    // Playwright's name computation does not read `ariaLabelledByElements`,
    // so ask Chromium for the real accessibility tree.
    test.skip(browserName !== 'chromium', 'needs the Chromium CDP session');
    await gotoStory(
      page,
      'components-field-label--for-field-component',
      'swc-text-field'
    );
    const session = await page.context().newCDPSession(page);

    await expect
      .poll(async () => {
        const { nodes } = await session.send('Accessibility.getFullAXTree');
        return nodes.find((node) => node.role?.value === 'textbox')?.name
          ?.value;
      })
      .toBe(REQUIRED_NAME);
  });

  test('a label in the field label slot names the field', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'needs the Chromium CDP session');
    await gotoStory(
      page,
      'components-field-label--in-field-label-slot',
      'swc-text-field'
    );
    const session = await page.context().newCDPSession(page);

    await expect
      .poll(async () => {
        const { nodes } = await session.send('Accessibility.getFullAXTree');
        return nodes.find((node) => node.role?.value === 'textbox')?.name
          ?.value;
      })
      .toBe(REQUIRED_NAME);
  });

  test('the decorative asterisk is not exposed', async ({ page }) => {
    await gotoStory(
      page,
      'components-field-label--required',
      'swc-field-label'
    );

    await expect(page.locator('swc-field-label').first()).toMatchAriaSnapshot(
      '- text: Small (required)'
    );
  });
});

test.describe('Field label - keyboard', () => {
  test('clicking the label moves focus to the control', async ({ page }) => {
    await gotoStory(
      page,
      'components-field-label--for-native-control',
      'swc-field-label'
    );

    await page.locator('swc-field-label').click();

    await expect(page.getByRole('textbox')).toBeFocused();
  });

  test('the label is not a tab stop', async ({ page }) => {
    await gotoStory(
      page,
      'components-field-label--for-native-control',
      'swc-field-label'
    );

    await page.keyboard.press('Tab');

    await expect(page.getByRole('textbox')).toBeFocused();
  });

  test('a disabled label does not move focus', async ({ page }) => {
    await gotoStory(
      page,
      'components-field-label--disabled',
      'swc-field-label'
    );
    // Enable the control so only the disabled label can stop the focus move.
    await page.evaluate(() => {
      document.querySelector('#disabled-input')!.removeAttribute('disabled');
    });

    await page.locator('swc-field-label').first().click();
    // Focus moves after the click event, so wait before the negative check.
    await page.waitForTimeout(100);

    await expect(page.locator('#disabled-input')).not.toBeFocused();
  });
});
