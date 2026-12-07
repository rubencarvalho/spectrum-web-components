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
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  buildKeystoneMap,
  compareAscii,
  findMatchingKeywords,
  formatMarkdownTable,
  generateKeystoneMap,
  parseBacklog,
  scanCorePrimitives,
  sortKeysDeep,
  stripExcludedSections,
} from './keystone-map.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const KEYWORDS_PATH = path.join(__dirname, 'keystone-keywords.json');

describe('keystone-keywords.json', () => {
  const keywordTable = JSON.parse(fs.readFileSync(KEYWORDS_PATH, 'utf8'));

  it('defines required core primitives with valid schema and sorted entries', () => {
    assert.ok(Array.isArray(keywordTable.primitives));
    const names = keywordTable.primitives.map((entry) => entry.name);

    const requiredPrimitives = [
      'aria-activedescendant',
      'focus-trap',
      'roving-tabindex',
      'selection',
      'typeahead',
    ];
    for (const required of requiredPrimitives) {
      assert.ok(
        names.includes(required),
        `Expected keyword table to include "${required}"`
      );
    }

    assert.deepEqual(
      names,
      [...names].sort(compareAscii),
      'Primitives must be sorted in ASCII order'
    );
    assert.equal(
      new Set(names).size,
      names.length,
      'Primitive names must be unique'
    );

    for (const entry of keywordTable.primitives) {
      assert.equal(typeof entry.description, 'string');
      assert.ok(entry.description.length > 0);
      assert.ok(Array.isArray(entry.keywords) && entry.keywords.length > 0);
      assert.deepEqual(
        entry.keywords,
        [...entry.keywords].sort(compareAscii),
        `Keywords for "${entry.name}" must be sorted in ASCII order`
      );
      assert.ok(
        entry.coreMatch &&
          Array.isArray(entry.coreMatch.dirs) &&
          Array.isArray(entry.coreMatch.names) &&
          entry.coreMatch.names.length > 0,
        `coreMatch must declare dirs and names for "${entry.name}"`
      );
    }
  });
});

describe('parseBacklog', () => {
  it('parses wave headers and component migration items while skipping meta items', () => {
    const sample = [
      '# Backlog',
      '## P1: Wave 1 — Foundation',
      '### B-06 Migrate `checkbox` to gen2 · @s2-builder · ready',
      '- Form control with `FieldAssociationController`.',
      '## P2: Wave 2 — Mid-complexity',
      '### B-36 Keystone broker (map missing core primitives) · @chief-of-staff',
      '- Mentions focus trap, typeahead, aria-activedescendant, roving tabindex, selection.',
      '### B-18 Migrate `toast` to gen2 · @s2-builder · ready',
      '- Uses `PageScrollLockController`.',
      '## P3: Wave 3 — Overlays',
      '### B-22 Migrate `modal` to gen2 · @s2-builder · blocked',
      '- Backdrop + focus containment.',
      '## Done / Completed',
      '### B-99 Migrate `ignored` to gen2 · @s2-builder',
      '- Outside any Wave section.',
    ].join('\n');

    const items = parseBacklog(sample);
    assert.deepEqual(
      items.map((item) => ({
        component: item.component,
        id: item.id,
        priority: item.priority,
        wave: item.wave,
      })),
      [
        { component: 'checkbox', id: 'B-06', priority: 'P1', wave: 1 },
        { component: 'toast', id: 'B-18', priority: 'P2', wave: 2 },
        { component: 'modal', id: 'B-22', priority: 'P3', wave: 3 },
      ]
    );
    assert.match(items[0].text, /FieldAssociationController/);
    assert.match(items[2].text, /focus containment/);
  });
});

describe('stripExcludedSections and findMatchingKeywords', () => {
  it('strips contrastive, out-of-scope, and Jira history sections', () => {
    const doc = [
      '# Action menu',
      '## Keyboard',
      'Supports printable character navigation and roving tabindex.',
      '### When to use something else',
      'Use `role="dialog"` for modal dialogs with a focus trap.',
      '### What it is not',
      'Not an `aria-activedescendant` widget.',
      '## Related 1st-gen accessibility (Jira)',
      '| SWC-1 | Remove aria-activedescendant from menu |',
      '## Migration scope (current)',
      'Multi-select selection-mode is deferred.',
      '## Summary',
      'Uses `PlacementController`.',
    ].join('\n');

    const stripped = stripExcludedSections(doc);
    assert.match(stripped, /printable character navigation/);
    assert.match(stripped, /PlacementController/);
    assert.doesNotMatch(stripped, /focus trap/);
    assert.doesNotMatch(stripped, /aria-activedescendant/);
    assert.doesNotMatch(stripped, /selection-mode/);
  });

  it('ignores negated keyword occurrences and markdown link anchors', () => {
    const prose = [
      'Uses `LiveSelectionController`, rather than a host-authoritative `SelectionController`.',
      'It does **not** use `FocusgroupNavigationController` (no roving tabindex).',
      '`FocusgroupNavigationController` (the shared roving-tabindex controller) does not apply here.',
      'Expanded list uses Tab only (`FocusgroupNavigationController` deliberately not used).',
      'See [Printable character navigation](#printable-character-navigation-optional-not-typeahead).',
      'Focus trap is required when modal is open.',
    ].join('\n');

    assert.deepEqual(findMatchingKeywords(prose, ['selectioncontroller']), []);
    assert.deepEqual(
      findMatchingKeywords(prose, [
        'focusgroupnavigationcontroller',
        'roving tabindex',
        'roving-tabindex',
      ]),
      []
    );
    assert.deepEqual(
      findMatchingKeywords(prose, [
        'typeahead',
        'printable character navigation',
      ]),
      ['printable character navigation']
    );
    assert.deepEqual(findMatchingKeywords(prose, ['focus trap']), [
      'focus trap',
    ]);
  });
});

describe('scanCorePrimitives', () => {
  it('scans controllers, mixins, and utils into deterministic repo-relative entries', () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'keystone-core-'));
    try {
      const coreDir = path.join(tmpRoot, 'gen2/packages/core');
      fs.mkdirSync(
        path.join(coreDir, 'controllers/focusgroup-navigation-controller'),
        {
          recursive: true,
        }
      );
      fs.mkdirSync(path.join(coreDir, 'mixins'), { recursive: true });
      fs.mkdirSync(path.join(coreDir, 'utils'), { recursive: true });
      fs.writeFileSync(path.join(coreDir, 'mixins/labelling-mixin.ts'), '');
      fs.writeFileSync(path.join(coreDir, 'mixins/index.ts'), '');
      fs.writeFileSync(path.join(coreDir, 'utils/dismissible-stack.ts'), '');
      fs.writeFileSync(
        path.join(coreDir, 'utils/dismissible-stack.test.ts'),
        ''
      );

      const scanned = scanCorePrimitives(coreDir, tmpRoot);
      assert.deepEqual(scanned, [
        {
          category: 'controllers',
          name: 'focusgroup-navigation-controller',
          path: 'gen2/packages/core/controllers/focusgroup-navigation-controller',
        },
        {
          category: 'mixins',
          name: 'labelling-mixin',
          path: 'gen2/packages/core/mixins/labelling-mixin.ts',
        },
        {
          category: 'utils',
          name: 'dismissible-stack',
          path: 'gen2/packages/core/utils/dismissible-stack.ts',
        },
      ]);
    } finally {
      fs.rmSync(tmpRoot, { force: true, recursive: true });
    }
  });
});

describe('buildKeystoneMap and formatMarkdownTable', () => {
  it('orders missing multi-consumer primitives ahead of single-consumer and existing ones', () => {
    const backlogItems = [
      {
        component: 'modal',
        id: 'B-22',
        number: 22,
        priority: 'P3',
        text: 'Focus containment',
        wave: 3,
        waveLabel: 'Wave 3',
      },
      {
        component: 'dialog',
        id: 'B-24',
        number: 24,
        priority: 'P3',
        text: 'Focus containment',
        wave: 3,
        waveLabel: 'Wave 3',
      },
      {
        component: 'combobox',
        id: 'B-30',
        number: 30,
        priority: 'P4',
        text: 'aria-activedescendant and focusgroup-navigation-controller',
        wave: 4,
        waveLabel: 'Wave 4',
      },
    ];
    const keywordTable = {
      primitives: [
        {
          coreMatch: { dirs: ['controllers'], names: ['active-descendant'] },
          description: 'Active descendant',
          keywords: ['aria-activedescendant'],
          name: 'aria-activedescendant',
        },
        {
          coreMatch: { dirs: ['controllers'], names: ['focus-trap'] },
          description: 'Focus trap',
          keywords: ['focus containment'],
          name: 'focus-trap',
        },
        {
          coreMatch: {
            dirs: ['controllers'],
            names: ['focusgroup-navigation-controller'],
          },
          description: 'Roving tabindex',
          keywords: ['focusgroup-navigation-controller'],
          name: 'roving-tabindex',
        },
      ],
    };
    const corePrimitives = [
      {
        category: 'controllers',
        name: 'focusgroup-navigation-controller',
        path: 'gen2/packages/core/controllers/focusgroup-navigation-controller',
      },
    ];

    const report = buildKeystoneMap({
      backlogItems,
      componentDocs: new Map(),
      corePrimitives,
      keywordTable,
    });

    assert.deepEqual(
      report.primitives.map((row) => ({
        existsInCore: row.existsInCore,
        order: row.recommendedKeystoneOrder,
        primitive: row.primitive,
      })),
      [
        { existsInCore: false, order: 1, primitive: 'focus-trap' },
        { existsInCore: false, order: 2, primitive: 'aria-activedescendant' },
        { existsInCore: true, order: null, primitive: 'roving-tabindex' },
      ]
    );

    const markdown = formatMarkdownTable(report);
    assert.match(
      markdown,
      /\| Primitive \| Consumers \(B-NN\) \| First wave \| Exists in core \| Recommended keystone order \|/
    );
    assert.match(
      markdown,
      /\| `focus-trap` \| B-22 \(`modal`\), B-24 \(`dialog`\) \| Wave 3 \| no \| 1 \|/
    );
    assert.match(
      markdown,
      /\| `roving-tabindex` \| B-30 \(`combobox`\) \| Wave 4 \| yes \(`gen2\/packages\/core\/controllers\/focusgroup-navigation-controller`\) \| — \|/
    );
  });

  it('sorts object keys recursively via sortKeysDeep', () => {
    const input = { z: 1, a: { c: 3, b: 2 } };
    assert.deepEqual(Object.keys(sortKeysDeep(input)), ['a', 'z']);
    assert.deepEqual(Object.keys(sortKeysDeep(input).a), ['b', 'c']);
  });
});

describe('repository integration and acceptance criteria', () => {
  it('detects Wave 3 focus-trap consumers, typeahead consumers, and produces byte-identical runs', () => {
    const runOne = generateKeystoneMap({ repoRoot: REPO_ROOT, write: false });
    const runTwo = generateKeystoneMap({ repoRoot: REPO_ROOT, write: false });

    assert.equal(
      runOne.json,
      runTwo.json,
      'JSON output must be byte-identical'
    );
    assert.equal(
      runOne.markdown,
      runTwo.markdown,
      'Markdown output must be byte-identical'
    );

    const byName = new Map(
      runOne.report.primitives.map((row) => [row.primitive, row])
    );

    const focusTrap = byName.get('focus-trap');
    assert.ok(focusTrap, 'focus-trap primitive must be present');
    assert.equal(focusTrap.existsInCore, false);
    const wave3FocusTrap = focusTrap.consumers.filter(
      (consumer) => consumer.wave === 3
    );
    assert.ok(
      wave3FocusTrap.length >= 4,
      `Expected >= 4 Wave 3 focus-trap consumers, got ${wave3FocusTrap.length}`
    );

    const typeahead = byName.get('typeahead');
    assert.ok(typeahead, 'typeahead primitive must be present');
    assert.equal(typeahead.existsInCore, false);
    const typeaheadComponents = typeahead.consumers.map(
      (consumer) => consumer.component
    );
    for (const expected of ['action-menu', 'combobox', 'picker']) {
      assert.ok(
        typeaheadComponents.includes(expected),
        `Expected typeahead consumers to include "${expected}", got ${typeaheadComponents.join(', ')}`
      );
    }

    const rovingTabindex = byName.get('roving-tabindex');
    assert.ok(rovingTabindex, 'roving-tabindex primitive must be present');
    assert.equal(rovingTabindex.existsInCore, true);
    assert.equal(
      rovingTabindex.corePath,
      'gen2/packages/core/controllers/focusgroup-navigation-controller'
    );
    assert.equal(rovingTabindex.recommendedKeystoneOrder, null);
  });
});
