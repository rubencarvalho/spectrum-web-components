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

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { resolveCopyrightYear } from '../src/copyright-year.js';
import { generateCSS } from '../src/tokens.js';
import {
  generateTypographyCssFile,
  generateTypographyCssString,
} from '../src/typography.js';

const STAMPED_2020 =
  '/**\n * Copyright 2020 Adobe. All rights reserved.\n */\n';

describe('copyright year of generated stylesheets', () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'swc-tokens-year-'));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('resolves to the year an existing file carries', () => {
    const file = join(dir, 'tokens.css');
    writeFileSync(file, STAMPED_2020);

    expect(resolveCopyrightYear(file)).toBe(2020);
  });

  it('resolves to the current year for a file that does not exist', () => {
    expect(resolveCopyrightYear(join(dir, 'missing.css'))).toBe(
      new Date().getFullYear()
    );
  });

  it('stamps the tokens stylesheet with the requested year', async () => {
    const css = await generateCSS('swc', false, { copyrightYear: 2020 });

    expect(css).toContain('Copyright 2020 Adobe.');
  });

  it('stamps the typography stylesheet with the requested year', async () => {
    const css = await generateTypographyCssString({ copyrightYear: 2020 });

    expect(css).toContain('Copyright 2020 Adobe.');
  });

  it('keeps the year of an existing typography file when rewriting it', async () => {
    const outFile = join(dir, 'typography.css');
    writeFileSync(outFile, STAMPED_2020);

    await generateTypographyCssFile({ outFile });

    expect(readFileSync(outFile, 'utf8')).toContain('Copyright 2020 Adobe.');
  });
});
