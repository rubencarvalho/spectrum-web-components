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

import fs from 'node:fs';

const COPYRIGHT_YEAR_PATTERN = /Copyright (\d{4}) Adobe/;

/**
 * Picks the copyright year for a generated stylesheet. An existing file keeps
 * the year it was first written in, so regenerating in a later year leaves an
 * otherwise unchanged file untouched.
 *
 * @param {string | undefined} outputPath - Path of the file about to be written.
 * @returns {number} The year to put in the file header.
 */
export function resolveCopyrightYear(outputPath) {
  const existing =
    outputPath && fs.existsSync(outputPath)
      ? fs.readFileSync(outputPath, 'utf8')
      : '';
  const match = existing.match(COPYRIGHT_YEAR_PATTERN);
  return match ? Number(match[1]) : new Date().getFullYear();
}
