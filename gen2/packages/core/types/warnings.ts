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

/**
 * Types for the dev-mode warning system (`window.__swc.warn`).
 *
 * These are real module exports, not ambient globals, because the published
 * declarations name them: a declaration that relied on `global.d.ts` would
 * not resolve for a consumer, since that file is not part of the package.
 */

/** The local name of the element a warning is attributed to. */
export type ElementLocalName = string;

export type WarningType = 'default' | 'accessibility' | 'api';

export type WarningLevel =
  | 'default'
  | 'low'
  | 'medium'
  | 'high'
  | 'deprecation';

export type SWCWarningOptions = {
  type?: WarningType;
  level?: WarningLevel;
  issues?: string[];
};

export type BrandedSWCWarningID =
  `${ElementLocalName}:${WarningType}:${WarningLevel}:${string}`;
