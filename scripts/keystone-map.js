#!/usr/bin/env node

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
 * Read-only analyzer that maps shared gen2 core primitives against pending
 * `B-NN` component migrations in `docs/BACKLOG.md` and component planning docs
 * under `CONTRIBUTOR-DOCS/03_project-planning/03_components/`.
 *
 * Usage:
 *   node scripts/keystone-map.js [--out keystone-map.json] [--no-write] [--stdout-json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO_ROOT = path.resolve(__dirname, '..');
const DEFAULT_KEYWORDS_PATH = path.join(__dirname, 'keystone-keywords.json');

const CORE_DIRS = ['controllers', 'mixins', 'utils'];
const COMPONENT_DOC_NAMES = [
  'component-accessibility-specification.md',
  'migration-plan.md',
];

/**
 * Markdown section headings whose prose describes OTHER components, what a
 * component is NOT, historical 1st-gen Jira issues, or explicitly out-of-scope
 * items. Excluding these avoids false-positive primitive matches.
 */
const EXCLUDED_HEADING_PATTERNS = [
  /^when to use something else$/i,
  /^what it is not$/i,
  /^related 1st-gen accessibility/i,
  /^migration scope\b/i,
];

/**
 * Prefix patterns right before a keyword (within the same clause) that negate
 * usage of the primitive (for example "does not use FocusgroupNavigationController"
 * or "rather than a host-authoritative SelectionController").
 */
const NEGATION_PREFIX_PATTERN =
  /(?:^|[\s([;:,])(?:not|no|never|without|avoid|avoids|remove|removes|removed|not used:?|does not use|do not use|doesn't use|don't use|has no|have no|not a|rather than|instead of)\s+(?:(?:a|an|the|shared|host-authoritative|hand-rolled)\s+)*$/i;

/**
 * Suffix patterns after a keyword (within the same clause) that negate usage of
 * the primitive (for example "FocusgroupNavigationController (...) does not apply here"
 * or "FocusgroupNavigationController deliberately not used").
 */
const NEGATION_SUFFIX_PATTERN =
  /^[^.;|]*(?:\bdoes not apply\b|\bdo not apply\b|\bdeliberately not used\b|\bis not used\b|\bare not used\b|\bnot a dependency\b|\bis out of scope\b|\bare out of scope\b)/i;

/**
 * Locale-independent ASCII string comparator for deterministic sorting.
 *
 * @param {string} left - First string.
 * @param {string} right - Second string.
 * @returns {number} -1, 0, or 1.
 */
export function compareAscii(left, right) {
  if (left < right) {
    return -1;
  }
  if (left > right) {
    return 1;
  }
  return 0;
}

/**
 * Convert a filesystem path to POSIX forward slashes relative to `baseDir`.
 *
 * @param {string} baseDir - Base directory.
 * @param {string} targetPath - Target path.
 * @returns {string} POSIX relative path.
 */
function toPosixRelative(baseDir, targetPath) {
  return path.relative(baseDir, targetPath).split(path.sep).join('/');
}

/**
 * Escape a literal string for use inside a RegExp.
 *
 * @param {string} literal - Literal text.
 * @returns {string} Escaped regex source.
 */
function escapeRegExp(literal) {
  return literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Recursively sort all object keys in ASCII order for deterministic JSON output.
 *
 * @param {unknown} value - JSON-serializable value.
 * @returns {unknown} Value with sorted object keys.
 */
export function sortKeysDeep(value) {
  if (Array.isArray(value)) {
    return value.map((item) => sortKeysDeep(item));
  }
  if (value !== null && typeof value === 'object') {
    const sorted = {};
    for (const key of Object.keys(value).sort(compareAscii)) {
      sorted[key] = sortKeysDeep(value[key]);
    }
    return sorted;
  }
  return value;
}

/**
 * Parse `docs/BACKLOG.md` for `B-NN` component migration entries.
 *
 * Only items matching `### B-NN Migrate \`<component>\` to gen2` are treated
 * as component migration consumers; tooling/meta items (for example B-36) are
 * skipped so their problem statements do not pollute component matches.
 *
 * @param {string} markdown - Contents of `docs/BACKLOG.md`.
 * @returns {Array<{id: string, number: number, component: string, wave: number, waveLabel: string, priority: string, text: string}>} Sorted backlog items.
 */
export function parseBacklog(markdown) {
  const lines = markdown.split(/\r?\n/);
  const items = [];
  let currentWave = null;
  let currentWaveLabel = null;
  let currentPriority = null;
  let activeItem = null;

  const flushActive = () => {
    if (activeItem) {
      activeItem.text = activeItem.lines.join('\n').trim();
      delete activeItem.lines;
      items.push(activeItem);
      activeItem = null;
    }
  };

  for (const line of lines) {
    const waveMatch = line.match(/^##\s+(P\d+):\s+Wave\s+(\d+)\b(.*)$/i);
    if (waveMatch) {
      flushActive();
      currentPriority = waveMatch[1].toUpperCase();
      currentWave = Number(waveMatch[2]);
      currentWaveLabel = `Wave ${currentWave}`;
      continue;
    }

    const headingMatch = line.match(/^###\s+(B-(\d+))\s+(.+)$/);
    if (headingMatch) {
      flushActive();
      const id = headingMatch[1];
      const number = Number(headingMatch[2]);
      const title = headingMatch[3];
      const migrateMatch = title.match(/^Migrate\s+`([^`]+)`\s+to\s+gen2\b/i);
      if (migrateMatch && currentWave !== null) {
        activeItem = {
          component: migrateMatch[1].trim(),
          id,
          lines: [title],
          number,
          priority: currentPriority,
          wave: currentWave,
          waveLabel: currentWaveLabel,
        };
      }
      continue;
    }

    if (/^##\s+/.test(line)) {
      flushActive();
      currentWave = null;
      currentWaveLabel = null;
      currentPriority = null;
      continue;
    }

    if (activeItem) {
      activeItem.lines.push(line);
    }
  }

  flushActive();
  items.sort((left, right) => left.number - right.number);
  return items;
}

/**
 * Remove contrastive or historical markdown sections so references to other
 * components or out-of-scope features do not trigger false matches.
 *
 * @param {string} markdown - Raw markdown document.
 * @returns {string} Filtered markdown text.
 */
export function stripExcludedSections(markdown) {
  const lines = markdown.split(/\r?\n/);
  const kept = [];
  let skipUntilLevel = null;

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,6})\s+(.+?)\s*$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2].replace(/[`*_]/g, '').trim();

      if (skipUntilLevel !== null && level <= skipUntilLevel) {
        skipUntilLevel = null;
      }

      if (
        skipUntilLevel === null &&
        EXCLUDED_HEADING_PATTERNS.some((pattern) => pattern.test(headingText))
      ) {
        skipUntilLevel = level;
        continue;
      }
    }

    if (skipUntilLevel === null) {
      kept.push(line);
    }
  }

  return kept.join('\n');
}

/**
 * Strip lightweight inline markdown emphasis while preserving backticks and
 * quotes needed for exact token/attribute keywords.
 *
 * @param {string} text - Raw clause text.
 * @returns {string} Normalized text.
 */
function normalizeForNegationCheck(text) {
  return text.replace(/[*_`]/g, '');
}

/**
 * Determine whether a keyword occurrence at `[startIndex, endIndex)` inside a
 * line is negated by its immediate clause context.
 *
 * @param {string} line - Full line of text.
 * @param {number} startIndex - Match start offset.
 * @param {number} endIndex - Match end offset.
 * @returns {boolean} True when the match is negated.
 */
function isNegatedOccurrence(line, startIndex, endIndex) {
  const rawBefore = line.slice(0, startIndex);
  const clauseStart = Math.max(
    rawBefore.lastIndexOf('. '),
    rawBefore.lastIndexOf('; '),
    rawBefore.lastIndexOf('|')
  );
  const clauseBefore = normalizeForNegationCheck(
    clauseStart === -1 ? rawBefore : rawBefore.slice(clauseStart + 1)
  );

  if (NEGATION_PREFIX_PATTERN.test(clauseBefore)) {
    return true;
  }

  // Handle list-style negations such as "Not used: A, B, C", "has no X, Y, or Z",
  // or "instead of a hand-rolled focus-trap".
  if (
    /\b(?:not used|does not use|do not use|doesn't use|don't use|has no|have no|rather than|instead of)\b/i.test(
      clauseBefore
    ) &&
    !/\b(?:but|however|whereas)\b/i.test(clauseBefore)
  ) {
    return true;
  }

  const rawAfter = line.slice(endIndex);
  const clauseAfter = normalizeForNegationCheck(rawAfter);
  if (NEGATION_SUFFIX_PATTERN.test(clauseAfter)) {
    return true;
  }

  return false;
}

/**
 * Build a case-insensitive boundary-aware RegExp for a keyword.
 *
 * @param {string} keyword - Keyword string.
 * @returns {RegExp} Compiled global regex.
 */
function buildKeywordRegex(keyword) {
  const startsWord = /^[a-z0-9]/i.test(keyword);
  const endsWord = /[a-z0-9]$/i.test(keyword);
  const prefix = startsWord ? '(?<![a-z0-9_-])' : '';
  const suffix = endsWord ? '(?![a-z0-9_-])' : '';
  return new RegExp(`${prefix}${escapeRegExp(keyword)}${suffix}`, 'gi');
}

/**
 * Strip markdown link URL targets `[label](target)` -> `label` so anchor slugs
 * or external URLs do not produce spurious keyword matches.
 *
 * @param {string} line - Raw line of markdown.
 * @returns {string} Line with link targets stripped.
 */
function stripMarkdownLinkTargets(line) {
  return line.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}

/**
 * Find all non-negated keywords from `keywords` that appear in `text`.
 *
 * @param {string} text - Text to search.
 * @param {string[]} keywords - Candidate keywords.
 * @returns {string[]} Sorted unique matched keywords.
 */
export function findMatchingKeywords(text, keywords) {
  const lines = text.split(/\r?\n/).map(stripMarkdownLinkTargets);
  const matched = new Set();

  for (const keyword of keywords) {
    const regex = buildKeywordRegex(keyword);
    let found = false;

    for (const line of lines) {
      regex.lastIndex = 0;
      let match = regex.exec(line);
      while (match !== null) {
        const startIndex = match.index;
        const endIndex = startIndex + match[0].length;
        if (!isNegatedOccurrence(line, startIndex, endIndex)) {
          found = true;
          break;
        }
        match = regex.exec(line);
      }
      if (found) {
        break;
      }
    }

    if (found) {
      matched.add(keyword);
    }
  }

  return Array.from(matched).sort(compareAscii);
}

/**
 * Scan `gen2/packages/core/{controllers,mixins,utils}` for existing primitives.
 *
 * @param {string} coreDir - Path to `gen2/packages/core`.
 * @param {string} [repoRoot] - Repository root for repo-relative POSIX paths.
 * @returns {Array<{category: string, name: string, path: string}>} Sorted core entries.
 */
export function scanCorePrimitives(coreDir, repoRoot = DEFAULT_REPO_ROOT) {
  const entries = [];

  for (const category of CORE_DIRS) {
    const dirPath = path.join(coreDir, category);
    if (!fs.existsSync(dirPath)) {
      continue;
    }

    const dirEntries = fs
      .readdirSync(dirPath, { withFileTypes: true })
      .sort((left, right) => compareAscii(left.name, right.name));

    for (const entry of dirEntries) {
      if (entry.name.startsWith('.')) {
        continue;
      }
      if (
        entry.name === 'index.ts' ||
        entry.name === 'test' ||
        entry.name === 'stories'
      ) {
        continue;
      }

      if (entry.isDirectory()) {
        entries.push({
          category,
          name: entry.name.toLowerCase(),
          path: toPosixRelative(repoRoot, path.join(dirPath, entry.name)),
        });
      } else if (
        entry.isFile() &&
        entry.name.endsWith('.ts') &&
        !entry.name.endsWith('.d.ts') &&
        !entry.name.endsWith('.test.ts') &&
        !entry.name.endsWith('.stories.ts')
      ) {
        entries.push({
          category,
          name: entry.name.replace(/\.ts$/, '').toLowerCase(),
          path: toPosixRelative(repoRoot, path.join(dirPath, entry.name)),
        });
      }
    }
  }

  entries.sort(
    (left, right) =>
      compareAscii(left.category, right.category) ||
      compareAscii(left.name, right.name)
  );
  return entries;
}

/**
 * Read every `migration-plan.md` and `component-accessibility-specification.md`
 * under `CONTRIBUTOR-DOCS/03_project-planning/03_components/`.
 *
 * @param {string} componentsDocsDir - Components planning directory.
 * @param {string} [repoRoot] - Repository root for repo-relative POSIX paths.
 * @returns {Map<string, Array<{file: string, content: string}>>} Map of component slug to docs.
 */
export function readComponentDocs(
  componentsDocsDir,
  repoRoot = DEFAULT_REPO_ROOT
) {
  const docsByComponent = new Map();
  if (!fs.existsSync(componentsDocsDir)) {
    return docsByComponent;
  }

  const subdirs = fs
    .readdirSync(componentsDocsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .sort((left, right) => compareAscii(left.name, right.name));

  for (const subdir of subdirs) {
    const componentSlug = subdir.name;
    const docs = [];

    for (const docName of COMPONENT_DOC_NAMES) {
      const fullPath = path.join(componentsDocsDir, componentSlug, docName);
      if (fs.existsSync(fullPath)) {
        docs.push({
          content: fs.readFileSync(fullPath, 'utf8'),
          file: toPosixRelative(repoRoot, fullPath),
        });
      }
    }

    if (docs.length > 0) {
      docsByComponent.set(componentSlug, docs);
    }
  }

  return docsByComponent;
}

/**
 * Resolve whether a primitive definition matches any discovered core entry.
 *
 * @param {{coreMatch?: {dirs?: string[], names?: string[]}}} primitiveDef - Primitive config.
 * @param {Array<{category: string, name: string, path: string}>} corePrimitives - Scanned core entries.
 * @returns {{existsInCore: boolean, corePath: string | null}} Match result.
 */
function matchCorePrimitive(primitiveDef, corePrimitives) {
  const dirs = new Set(primitiveDef.coreMatch?.dirs ?? CORE_DIRS);
  const candidateNames = new Set(
    (primitiveDef.coreMatch?.names ?? []).map((name) => name.toLowerCase())
  );

  for (const entry of corePrimitives) {
    if (dirs.has(entry.category) && candidateNames.has(entry.name)) {
      return {
        corePath: entry.path,
        existsInCore: true,
      };
    }
  }

  return {
    corePath: null,
    existsInCore: false,
  };
}

/**
 * Build the deterministic keystone map report from parsed inputs.
 *
 * @param {object} params - Analysis inputs.
 * @param {Array<{id: string, number: number, component: string, wave: number, waveLabel: string, priority: string, text: string}>} params.backlogItems - Parsed B-NN items.
 * @param {Map<string, Array<{file: string, content: string}>>} params.componentDocs - Component docs by slug.
 * @param {Array<{category: string, name: string, path: string}>} params.corePrimitives - Scanned core entries.
 * @param {{primitives: Array<{name: string, description: string, keywords: string[], coreMatch?: {dirs?: string[], names?: string[]}}>}} params.keywordTable - Checked-in keyword table.
 * @returns {object} Deterministic keystone map object.
 */
export function buildKeystoneMap({
  backlogItems,
  componentDocs,
  corePrimitives,
  keywordTable,
}) {
  const sortedPrimitives = [...keywordTable.primitives].sort((left, right) =>
    compareAscii(left.name, right.name)
  );

  const rows = sortedPrimitives.map((primitiveDef) => {
    const { existsInCore, corePath } = matchCorePrimitive(
      primitiveDef,
      corePrimitives
    );
    const consumers = [];

    for (const item of backlogItems) {
      const matchedKeywords = new Set();
      const sources = [];

      const backlogMatches = findMatchingKeywords(
        item.text,
        primitiveDef.keywords
      );
      if (backlogMatches.length > 0) {
        sources.push('docs/BACKLOG.md');
        for (const keyword of backlogMatches) {
          matchedKeywords.add(keyword);
        }
      }

      const docs = componentDocs.get(item.component) ?? [];
      for (const doc of docs) {
        const filteredContent = stripExcludedSections(doc.content);
        const docMatches = findMatchingKeywords(
          filteredContent,
          primitiveDef.keywords
        );
        if (docMatches.length > 0) {
          sources.push(doc.file);
          for (const keyword of docMatches) {
            matchedKeywords.add(keyword);
          }
        }
      }

      if (matchedKeywords.size > 0) {
        consumers.push({
          component: item.component,
          id: item.id,
          matchedKeywords: Array.from(matchedKeywords).sort(compareAscii),
          sources: sources.sort(compareAscii),
          wave: item.wave,
          waveLabel: item.waveLabel,
        });
      }
    }

    consumers.sort((left, right) => {
      const leftNum = Number(left.id.replace('B-', ''));
      const rightNum = Number(right.id.replace('B-', ''));
      return leftNum - rightNum;
    });

    const firstWave =
      consumers.length > 0
        ? Math.min(...consumers.map((consumer) => consumer.wave))
        : null;

    return {
      consumers,
      corePath,
      description: primitiveDef.description,
      existsInCore,
      firstWave,
      firstWaveLabel: firstWave !== null ? `Wave ${firstWave}` : null,
      primitive: primitiveDef.name,
      recommendedKeystoneOrder: null,
    };
  });

  // Assign keystone order to missing primitives that have at least one consumer:
  // multi-consumer primitives first (>= 2), then earliest wave, then most
  // consumers, then primitive name in ASCII order.
  const missingWithConsumers = rows
    .filter((row) => !row.existsInCore && row.consumers.length > 0)
    .sort((left, right) => {
      const leftMulti = left.consumers.length >= 2 ? 0 : 1;
      const rightMulti = right.consumers.length >= 2 ? 0 : 1;
      if (leftMulti !== rightMulti) {
        return leftMulti - rightMulti;
      }
      if (left.firstWave !== right.firstWave) {
        return left.firstWave - right.firstWave;
      }
      if (left.consumers.length !== right.consumers.length) {
        return right.consumers.length - left.consumers.length;
      }
      return compareAscii(left.primitive, right.primitive);
    });

  missingWithConsumers.forEach((row, index) => {
    row.recommendedKeystoneOrder = index + 1;
  });

  // Final deterministic table order:
  // 1. Missing primitives with a recommended keystone order (1, 2, 3, ...)
  // 2. Missing primitives with no consumers (ASCII order)
  // 3. Existing core primitives with consumers (earliest wave, most consumers, ASCII)
  // 4. Existing core primitives with no consumers (ASCII order)
  rows.sort((left, right) => {
    const leftGroup = left.existsInCore
      ? left.consumers.length > 0
        ? 2
        : 3
      : left.recommendedKeystoneOrder !== null
        ? 0
        : 1;
    const rightGroup = right.existsInCore
      ? right.consumers.length > 0
        ? 2
        : 3
      : right.recommendedKeystoneOrder !== null
        ? 0
        : 1;

    if (leftGroup !== rightGroup) {
      return leftGroup - rightGroup;
    }
    if (leftGroup === 0) {
      return left.recommendedKeystoneOrder - right.recommendedKeystoneOrder;
    }
    if (leftGroup === 2) {
      if (left.firstWave !== right.firstWave) {
        return left.firstWave - right.firstWave;
      }
      if (left.consumers.length !== right.consumers.length) {
        return right.consumers.length - left.consumers.length;
      }
    }
    return compareAscii(left.primitive, right.primitive);
  });

  let componentDocsScanned = 0;
  for (const docs of componentDocs.values()) {
    componentDocsScanned += docs.length;
  }

  return sortKeysDeep({
    corePrimitivesScanned: corePrimitives.length,
    primitives: rows,
    summary: {
      backlogItemsScanned: backlogItems.length,
      componentDocsScanned,
      existingInCore: rows.filter((row) => row.existsInCore).length,
      missingFromCore: rows.filter((row) => !row.existsInCore).length,
      totalPrimitives: rows.length,
    },
  });
}

/**
 * Format the keystone map report as a deterministic Markdown table.
 *
 * @param {object} report - Output from `buildKeystoneMap`.
 * @returns {string} Markdown table string ending with a newline.
 */
export function formatMarkdownTable(report) {
  const header = [
    '| Primitive | Consumers (B-NN) | First wave | Exists in core | Recommended keystone order |',
    '| --- | --- | --- | --- | --- |',
  ];

  const body = report.primitives.map((row) => {
    const consumersText =
      row.consumers.length > 0
        ? row.consumers
            .map((consumer) => `${consumer.id} (\`${consumer.component}\`)`)
            .join(', ')
        : '—';
    const firstWaveText = row.firstWaveLabel ?? '—';
    const coreText = row.existsInCore ? `yes (\`${row.corePath}\`)` : 'no';
    const orderText =
      row.recommendedKeystoneOrder !== null
        ? String(row.recommendedKeystoneOrder)
        : '—';

    return `| \`${row.primitive}\` | ${consumersText} | ${firstWaveText} | ${coreText} | ${orderText} |`;
  });

  return `${[...header, ...body].join('\n')}\n`;
}

/**
 * Serialize a JSON value deterministically with Prettier-compatible 80-column
 * wrapping for short primitive arrays.
 *
 * @param {unknown} value - Sorted JSON-serializable value.
 * @param {number} [depth] - Nesting depth (2 spaces per level).
 * @param {number} [prefixLength] - Leading characters already on the line.
 * @returns {string} Formatted JSON string.
 */
function formatDeterministicJson(value, depth = 0, prefixLength = 0) {
  const indent = '  '.repeat(depth);
  const childIndent = '  '.repeat(depth + 1);

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return '[]';
    }
    const isPrimitiveArray = value.every(
      (item) => item === null || typeof item !== 'object'
    );
    if (isPrimitiveArray) {
      const inline = `[${value.map((item) => JSON.stringify(item)).join(', ')}]`;
      if (indent.length + prefixLength + inline.length + 1 <= 80) {
        return inline;
      }
    }
    const items = value.map(
      (item) => `${childIndent}${formatDeterministicJson(item, depth + 1, 0)}`
    );
    return `[\n${items.join(',\n')}\n${indent}]`;
  }

  if (value !== null && typeof value === 'object') {
    const keys = Object.keys(value);
    if (keys.length === 0) {
      return '{}';
    }
    const entries = keys.map((key) => {
      const keyPrefix = `${JSON.stringify(key)}: `;
      const formattedValue = formatDeterministicJson(
        value[key],
        depth + 1,
        keyPrefix.length
      );
      return `${childIndent}${keyPrefix}${formattedValue}`;
    });
    return `{\n${entries.join(',\n')}\n${indent}}`;
  }

  return JSON.stringify(value);
}

/**
 * Run the full keystone analysis against repository paths.
 *
 * @param {object} [options] - Configuration overrides.
 * @param {string} [options.repoRoot] - Repository root directory.
 * @param {string} [options.backlogPath] - Path to `docs/BACKLOG.md`.
 * @param {string} [options.componentsDocsDir] - Path to `CONTRIBUTOR-DOCS/03_project-planning/03_components`.
 * @param {string} [options.coreDir] - Path to `gen2/packages/core`.
 * @param {string} [options.keywordsPath] - Path to `keystone-keywords.json`.
 * @param {string} [options.outputPath] - Path to write `keystone-map.json`.
 * @param {boolean} [options.write] - Whether to write `keystone-map.json` to disk.
 * @returns {{report: object, json: string, markdown: string}} Generated outputs.
 */
export function generateKeystoneMap(options = {}) {
  const repoRoot = options.repoRoot ?? DEFAULT_REPO_ROOT;
  const backlogPath =
    options.backlogPath ?? path.join(repoRoot, 'docs/BACKLOG.md');
  const componentsDocsDir =
    options.componentsDocsDir ??
    path.join(repoRoot, 'CONTRIBUTOR-DOCS/03_project-planning/03_components');
  const coreDir = options.coreDir ?? path.join(repoRoot, 'gen2/packages/core');
  const keywordsPath = options.keywordsPath ?? DEFAULT_KEYWORDS_PATH;
  const outputPath =
    options.outputPath ?? path.join(repoRoot, 'keystone-map.json');
  const shouldWrite = options.write ?? true;

  const backlogMarkdown = fs.readFileSync(backlogPath, 'utf8');
  const keywordTable = JSON.parse(fs.readFileSync(keywordsPath, 'utf8'));
  const backlogItems = parseBacklog(backlogMarkdown);
  const componentDocs = readComponentDocs(componentsDocsDir, repoRoot);
  const corePrimitives = scanCorePrimitives(coreDir, repoRoot);

  const report = buildKeystoneMap({
    backlogItems,
    componentDocs,
    corePrimitives,
    keywordTable,
  });

  const json = `${formatDeterministicJson(report)}\n`;
  const markdown = formatMarkdownTable(report);

  if (shouldWrite) {
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, json, 'utf8');
  }

  return { json, markdown, report };
}

/**
 * Parse CLI arguments for standalone execution.
 *
 * @param {string[]} argv - Process argv slice.
 * @returns {{out?: string, write: boolean, stdoutJson: boolean}} Parsed options.
 */
function parseCliArgs(argv) {
  const parsed = {
    stdoutJson: false,
    write: true,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--no-write') {
      parsed.write = false;
    } else if (arg === '--stdout-json') {
      parsed.stdoutJson = true;
    } else if (arg === '--out' && argv[index + 1]) {
      parsed.out = path.resolve(argv[index + 1]);
      index += 1;
    }
  }

  return parsed;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename)
) {
  const cli = parseCliArgs(process.argv.slice(2));
  const { json, markdown } = generateKeystoneMap({
    outputPath: cli.out,
    write: cli.write,
  });
  process.stdout.write(cli.stdoutJson ? json : markdown);
}
