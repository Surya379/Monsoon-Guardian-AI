/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AssessmentForm } from '../types';

/**
 * Validates the assessment form input to prevent empty entries or invalid ranges
 */
export function validateAssessmentForm(form: Partial<AssessmentForm>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!form.location || form.location.trim().length < 2) {
    errors.push('Location is required and must be at least 2 characters.');
  }

  if (form.familySize !== undefined && form.familySize < 1) {
    errors.push('Family size must be at least 1 person.');
  }

  if (form.children !== undefined && form.children < 0) {
    errors.push('Children count cannot be negative.');
  }

  if (form.seniors !== undefined && form.seniors < 0) {
    errors.push('Senior citizens count cannot be negative.');
  }

  if (form.budget !== undefined && form.budget < 0) {
    errors.push('Emergency budget allocation cannot be negative.');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Formats monetary values to Indian Rupee (INR) or localized currencies
 */
export function formatCurrency(amount: number, locale: string = 'en-IN'): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  } catch (e) {
    return `₹${amount}`;
  }
}

/**
 * Formats an ISO date string to a human-readable local time
 */
export function formatTimestamp(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) {
      return 'Just now';
    }
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return 'Just now';
  }
}

/**
 * Parses safe JSON responses even if surrounded by extra noise characters
 */
export function parseGeminiJsonResponse<T>(rawText: string): T | null {
  if (!rawText) return null;
  try {
    // Attempt normal parse first
    return JSON.parse(rawText.trim()) as T;
  } catch (e) {
    try {
      // Find boundaries of potential JSON block
      const startIdx = rawText.indexOf('{');
      const endIdx = rawText.lastIndexOf('}');
      if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
        const cleaned = rawText.slice(startIdx, endIdx + 1);
        return JSON.parse(cleaned) as T;
      }
    } catch (innerErr) {
      console.error('Failed to parse extraction-based JSON:', innerErr);
    }
    return null;
  }
}

/**
 * Calculates safety coefficient score from 0 (very unsafe) to 100 (extremely resilient)
 */
export function calculateResilienceScore(form: AssessmentForm): number {
  let score = 100;

  // Deductions based on situational risks
  if (form.floodProne === 'Yes') score -= 25;
  if (form.floodProne === 'Unsure') score -= 10;
  if (form.familySize > 4) score -= 5;
  if (form.seniors > 0) score -= 10;
  if (form.children > 0) score -= 5;
  if (form.medicalConditions.trim().length > 0) score -= 10;
  if (form.vehicle === 'None') score -= 15;
  if (form.vehicle === 'Two-wheeler') score -= 5; // high exposure to water logging
  if (form.budget < 2000) score -= 10; // lower purchasing power for emergency items

  return Math.max(10, score);
}
