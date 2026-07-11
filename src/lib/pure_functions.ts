/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChecklistItem } from '../types';

/**
 * Calculates the emergency severity level based on user situational hazards.
 * Pure function: deterministic, zero side-effects.
 * 
 * @param floodProne Whether the household is in a flood-prone area ('Yes', 'No', 'Unsure')
 * @param seniors Number of elderly members in the house
 * @param children Number of young children in the house
 * @param budget Emergency budget in INR
 * @returns 'Critical' | 'Warning' | 'Info'
 */
export function calculateSeverityLevel(
  floodProne: string = 'No',
  seniors: number = 0,
  children: number = 0,
  budget: number = 5000
): 'Critical' | 'Warning' | 'Info' {
  const isFloodProne = floodProne === 'Yes';
  const hasVulnerableMembers = seniors > 0 || children > 0;
  const isLowBudget = budget < 2000;

  if (isFloodProne && (hasVulnerableMembers || isLowBudget)) {
    return 'Critical';
  }

  if (isFloodProne || hasVulnerableMembers || isLowBudget) {
    return 'Warning';
  }

  return 'Info';
}

/**
 * Groups a flat checklist of emergency tasks into lists organized by category.
 * Pure function: deterministic, zero side-effects.
 * 
 * @param items Flat array of checklist items
 * @returns Record mapping category names to their respective items
 */
export function groupChecklistByCategory(items: ChecklistItem[] = []): Record<string, ChecklistItem[]> {
  if (!items || !Array.isArray(items) || items.length === 0) {
    return {};
  }

  return items.reduce<Record<string, ChecklistItem[]>>((groups, item) => {
    const category = item.category || 'General Safety';
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(item);
    return groups;
  } , {});
}

/**
 * Maps fully-written Indian regional language names to their respective ISO-639-1 language codes.
 * Pure function: deterministic, zero side-effects.
 * 
 * @param language Native language name in English string
 * @returns Short ISO-639-1 language code (e.g. 'en', 'hi', 'te')
 */
export function mapLanguageToCode(language: string = 'English'): string {
  if (!language) return 'en';
  
  const normalized = language.trim().toLowerCase();
  
  switch (normalized) {
    case 'english':
      return 'en';
    case 'hindi':
      return 'hi';
    case 'telugu':
      return 'te';
    case 'tamil':
      return 'ta';
    case 'kannada':
      return 'kn';
    case 'malayalam':
      return 'ml';
    default:
      return 'en';
  }
}
