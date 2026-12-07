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

test.describe('Field group - ARIA snapshots', () => {
  test('group exposes its role, name, and items', async ({ page }) => {
    const root = await gotoStory(
      page,
      'components-field-group--overview',
      'swc-field-group'
    );
    const group = root.getByRole('group', { name: 'Notifications' });

    await expect(group).toMatchAriaSnapshot(`
      - group "Notifications":
        - checkbox "Email"
        - checkbox "Text message"
        - checkbox "Push notification"
    `);
  });

  // Read the Chromium accessibility tree: Playwright's name computation
  // ignores element-reflected `aria-labelledby`.
  test('accessible-labelledby and accessible-label name the group', async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== 'chromium',
      'Reads the Chromium accessibility tree'
    );
    await gotoStory(
      page,
      'components-field-group--labelling',
      'swc-field-group'
    );
    const client = await page.context().newCDPSession(page);
    await client.send('Accessibility.enable');
    const { nodes } = await client.send('Accessibility.getFullAXTree');
    const names = nodes
      .filter((node) => node.role?.value === 'group')
      .map((node) => node.name?.value);
    expect(names.sort()).toEqual([
      'accessible-label attribute',
      'accessible-labelledby attribute',
    ]);
  });

  // Playwright's own description computation only reads `aria-describedby` id
  // attributes, so it can't see element-reflected references. Read the
  // browser's accessibility tree instead.
  test('error text is the accessible description when invalid', async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== 'chromium',
      'Reads the Chromium accessibility tree'
    );
    await gotoStory(page, 'components-field-group--invalid', 'swc-field-group');
    const client = await page.context().newCDPSession(page);
    await client.send('Accessibility.enable');
    const { nodes } = await client.send('Accessibility.getFullAXTree');
    const group = nodes.find((node) => node.role?.value === 'group');
    expect(group?.description?.value).toBe(
      'Select at least one way to be notified.'
    );
  });

  test('invalid shows an error icon, not only color', async ({ page }) => {
    const root = await gotoStory(
      page,
      'components-field-group--invalid',
      'swc-field-group'
    );
    const group = root.locator('swc-field-group');
    await expect(group.locator('swc-icon')).toBeVisible();
    await expect(group.getByRole('group')).not.toHaveAttribute(
      'aria-invalid',
      /.*/
    );
  });
});
