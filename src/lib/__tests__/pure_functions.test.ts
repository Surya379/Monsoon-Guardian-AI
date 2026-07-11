/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect } from 'vitest';
import {
  calculateSeverityLevel,
  groupChecklistByCategory,
  mapLanguageToCode
} from '../pure_functions';
import { ChecklistItem } from '../../types';

describe('Severity-Level Calculator Unit Tests', () => {
  // 1. Normal Input
  it('should return Warning for standard flood-prone areas without other risk factors', () => {
    const result = calculateSeverityLevel('Yes', 0, 0, 5000);
    expect(result).toBe('Warning');
  });

  // 2. Empty/Default Input
  it('should return Info for default values when no severe parameters are provided', () => {
    const result = calculateSeverityLevel();
    expect(result).toBe('Info');
  });

  // 3. Edge Case: Flooding + Vulnerable members
  it('should return Critical when the location is flood-prone and elderly members live there', () => {
    const result = calculateSeverityLevel('Yes', 1, 0, 2500);
    expect(result).toBe('Critical');
  });
});

describe('Checklist-Category Grouper Unit Tests', () => {
  const mockItems: ChecklistItem[] = [
    { id: '1', category: 'Immediate Safety', task: 'Turn off power', completed: false, priority: 'High' },
    { id: '2', category: 'Immediate Safety', task: 'Move to higher floor', completed: false, priority: 'High' },
    { id: '3', category: 'Food & Supplies', task: 'Get dry grains', completed: false, priority: 'Medium' }
  ];

  // 4. Normal Input
  it('should correctly group multiple items into their corresponding categories', () => {
    const grouped = groupChecklistByCategory(mockItems);
    expect(grouped['Immediate Safety']).toHaveLength(2);
    expect(grouped['Food & Supplies']).toHaveLength(1);
    expect(grouped['Immediate Safety'][0].id).toBe('1');
  });

  // 5. Empty Input
  it('should handle empty input arrays gracefully and return an empty object', () => {
    const grouped = groupChecklistByCategory([]);
    expect(grouped).toEqual({});
  });

  // 6. Edge Case: Missing Category on Items
  it('should group items under General Safety if the category key is missing or blank', () => {
    const itemsWithNoCategory: ChecklistItem[] = [
      { id: '4', category: '', task: 'Secure loose items', completed: false, priority: 'Low' }
    ];
    const grouped = groupChecklistByCategory(itemsWithNoCategory);
    expect(grouped['General Safety']).toBeDefined();
    expect(grouped['General Safety']).toHaveLength(1);
    expect(grouped['General Safety'][0].task).toBe('Secure loose items');
  });
});

describe('Language-Code Mapper Unit Tests', () => {
  // 7. Normal Input
  it('should correctly map Hindi to hi and Malayalam to ml', () => {
    expect(mapLanguageToCode('Hindi')).toBe('hi');
    expect(mapLanguageToCode('Malayalam')).toBe('ml');
  });

  // 8. Empty/Null Input
  it('should return en for undefined or blank language name', () => {
    expect(mapLanguageToCode('')).toBe('en');
    expect(mapLanguageToCode(undefined)).toBe('en');
  });

  // 9. Edge Case: Case Insensitivity & Surrounding Whitespace
  it('should be case-insensitive and trim surrounding whitespaces', () => {
    expect(mapLanguageToCode('  tAmIl  ')).toBe('ta');
    expect(mapLanguageToCode('teLuGu')).toBe('te');
  });
});
