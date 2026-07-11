/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect } from 'vitest';
import { calculateSeverityLevel, groupChecklistByCategory, mapLanguageToCode } from '../lib/pure_functions';
import { ChecklistItem } from '../types';

describe('Severity Level Calculator', () => {
  it('should return Critical for high-risk flood settings with vulnerable members', () => {
    const level = calculateSeverityLevel('Yes', 1, 0, 1500); // Yes, senior, low budget
    expect(level).toBe('Critical');
  });

  it('should return Warning for flood-prone but medium-budget without vulnerables', () => {
    const level = calculateSeverityLevel('Yes', 0, 0, 5000); 
    expect(level).toBe('Warning');
  });

  it('should return Warning if non-flood prone but low budget/vulnerables exist', () => {
    const level = calculateSeverityLevel('No', 1, 1, 1000);
    expect(level).toBe('Warning');
  });

  it('should return Info for zero-risk ideal parameters', () => {
    const level = calculateSeverityLevel('No', 0, 0, 8000);
    expect(level).toBe('Info');
  });
});

describe('Checklist Category Grouper', () => {
  it('should group empty checklists into empty objects', () => {
    const grouped = groupChecklistByCategory([]);
    expect(grouped).toEqual({});
  });

  it('should group checklist items properly by category', () => {
    const items: ChecklistItem[] = [
      { id: '1', category: 'Medical', task: 'Get ORS packs', completed: false, priority: 'High' },
      { id: '2', category: 'Water Safety', task: 'Boil water', completed: false, priority: 'High' },
      { id: '3', category: 'Medical', task: 'BP meds copy', completed: false, priority: 'High' },
      { id: '4', category: 'Document Safety', task: 'Laminate certificates', completed: true, priority: 'Medium' }
    ];
    const grouped = groupChecklistByCategory(items);
    
    expect(grouped['Medical']).toHaveLength(2);
    expect(grouped['Water Safety']).toHaveLength(1);
    expect(grouped['Document Safety']).toHaveLength(1);
    expect(grouped['Medical']?.[0]?.task).toBe('Get ORS packs');
  });
});

describe('Language Code Mapper', () => {
  it('should map English to en', () => {
    expect(mapLanguageToCode('English')).toBe('en');
  });

  it('should map Hindi to hi', () => {
    expect(mapLanguageToCode('Hindi')).toBe('hi');
  });

  it('should map Telugu to te', () => {
    expect(mapLanguageToCode('Telugu')).toBe('te');
  });

  it('should map Malayalam to ml', () => {
    expect(mapLanguageToCode('Malayalam')).toBe('ml');
  });

  it('should map Unknown fallback languages to en', () => {
    expect(mapLanguageToCode('Spanish')).toBe('en');
    expect(mapLanguageToCode('  ')).toBe('en');
  });
});
