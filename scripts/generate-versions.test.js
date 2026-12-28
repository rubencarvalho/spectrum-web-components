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

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { resolveCopyrightYear } from './copyright-year.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT_PATH = path.join(__dirname, 'generate-versions.js');

describe('resolveCopyrightYear', () => {
  it('keeps the year an existing file already carries', () => {
    const existing =
      '/**\n * Copyright 2021 Adobe. All rights reserved.\n */\n';
    assert.equal(resolveCopyrightYear(existing, 2030), 2021);
  });

  it('uses the fallback year when there is no existing file', () => {
    assert.equal(resolveCopyrightYear(undefined, 2030), 2030);
  });

  it('uses the fallback year when the existing file has no copyright line', () => {
    assert.equal(
      resolveCopyrightYear('export const version = "1";\n', 2030),
      2030
    );
  });
});

describe('generate-versions.js --check', () => {
  it('passes after the calendar year rolls over', () => {
    // The committed version files carry the year they were generated in. A
    // check that runs in a later year must not report them as out of date.
    const preloadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gen-versions-'));
    const preloadPath = path.join(preloadDir, 'future-year.cjs');
    fs.writeFileSync(preloadPath, 'Date.prototype.getFullYear = () => 2999;\n');

    try {
      const result = spawnSync(
        process.execPath,
        ['--require', preloadPath, SCRIPT_PATH, '--check'],
        { encoding: 'utf8' }
      );

      assert.equal(
        result.status,
        0,
        `expected --check to pass, got:\n${result.stdout}${result.stderr}`
      );
    } finally {
      fs.rmSync(preloadDir, { recursive: true, force: true });
    }
  });
});
