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

const COPYRIGHT_YEAR_PATTERN = /Copyright (\d{4}) Adobe/;

/**
 * Picks the copyright year for a generated file.
 *
 * A generated file keeps the year it was first written in. Stamping the
 * current year on every run would make an unchanged file look out of date
 * each January.
 *
 * @param {string | undefined} existingContent - Current content of the output file, if it exists.
 * @param {number} fallbackYear - Year to use for a file that does not exist yet.
 * @returns {number} The year to put in the copyright header.
 */
export function resolveCopyrightYear(existingContent, fallbackYear) {
  const match = existingContent?.match(COPYRIGHT_YEAR_PATTERN);
  return match ? Number(match[1]) : fallbackYear;
}
