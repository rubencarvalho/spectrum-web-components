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

// The warning types are exported from `types/warnings.ts`. They are not
// declared as globals here, so source files have to import them and the
// published declarations resolve for consumers, who do not get this file.

/**
 * ARIA element-reflection properties (IDRef-free associations). Not yet in the
 * TypeScript DOM lib.
 */
interface ARIAMixin {
  ariaDescribedByElements: readonly Element[] | null;
  ariaLabelledByElements: readonly Element[] | null;
}

interface Window {
  __swc: {
    DEBUG: boolean;
    /**
     * Dispatch a Dev Mode warning into the console.
     *
     * @param id {string:string:string} - the id of the warning, a `:` joined string of the component directory, the warning type, and the warning level
     * @param warning {string} - the primary message to delivery to the developer
     * @param url {string} - a URL at which more infromation, or the standard documentation, can be found
     * @param issues {string[]} - an optional array of issues to format into the message
     */
    warn(
      element: HTMLElement | undefined,
      message: string,
      url: string,
      options?: import('./types/warnings.js').SWCWarningOptions
    ): void;
    issuedWarnings: Set<import('./types/warnings.js').BrandedSWCWarningID>;
    ignoreWarningTypes: Record<
      import('./types/warnings.js').WarningType,
      boolean
    >;
    ignoreWarningLevels: Record<
      import('./types/warnings.js').WarningLevel,
      boolean
    >;
    ignoreWarningLocalNames: Record<
      import('./types/warnings.js').ElementLocalName,
      boolean
    >;
    verbose?: boolean;
  };
}
