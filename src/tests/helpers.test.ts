/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect } from 'vitest';
import { validateAssessmentForm, formatCurrency, formatTimestamp, parseGeminiJsonResponse, calculateResilienceScore } from '../utils/helpers';
import { AssessmentForm } from '../types';

describe('Assessment Form Validator', () => {
  it('should identify valid form inputs correctly', () => {
    const form: Partial<AssessmentForm> = {
      location: 'New Delhi',
      familySize: 3,
      children: 1,
      seniors: 0,
      budget: 5000,
    };
    const result = validateAssessmentForm(form);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should collect errors for invalid inputs', () => {
    const invalidForm: Partial<AssessmentForm> = {
      location: 'D', // less than 2 characters
      familySize: 0, // less than 1
      children: -2, // negative
      seniors: -1, // negative
      budget: -100, // negative
    };
    const result = validateAssessmentForm(invalidForm);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(4);
    expect(result.errors).toContain('Location is required and must be at least 2 characters.');
    expect(result.errors).toContain('Family size must be at least 1 person.');
    expect(result.errors).toContain('Children count cannot be negative.');
    expect(result.errors).toContain('Senior citizens count cannot be negative.');
    expect(result.errors).toContain('Emergency budget allocation cannot be negative.');
  });
});

describe('Currency Formatter Utility', () => {
  it('should format numbers to Indian Rupee (INR)', () => {
    const formatted = formatCurrency(12000);
    // Non-breaking space or standard spaces might be used, check content
    expect(formatted).toMatch(/12,000|12000/);
  });

  it('should return fallback string representation on error', () => {
    const formatted = formatCurrency(-500);
    expect(formatted).toContain('500');
  });
});

describe('Timestamp Formatter', () => {
  it('should format ISO timestamp strings to time format', () => {
    const isoString = '2026-07-11T12:30:00.000Z';
    const formatted = formatTimestamp(isoString);
    expect(formatted).not.toBe('Just now');
  });

  it('should fallback to default on invalid date string', () => {
    const formatted = formatTimestamp('invalid-date');
    expect(formatted).toBe('Just now');
  });
});

describe('AI JSON Response Markdown Recovery Parser', () => {
  it('should parse clean JSON correctly', () => {
    const cleanJSON = '{"status": "success", "threatLevel": "Medium"}';
    const parsed = parseGeminiJsonResponse<{ status: string }>(cleanJSON);
    expect(parsed).not.toBeNull();
    expect(parsed?.status).toBe('success');
  });

  it('should extract and parse JSON surrounded by markdown codeblocks', () => {
    const markdown = 'Some conversational text here...\n```json\n{\n  "status": "warning",\n  "count": 42\n}\n```\nAnd more text...';
    const parsed = parseGeminiJsonResponse<{ status: string; count: number }>(markdown);
    expect(parsed).not.toBeNull();
    expect(parsed?.status).toBe('warning');
    expect(parsed?.count).toBe(42);
  });

  it('should return null for non-JSON content', () => {
    const broken = 'hello world text content with no brackets';
    const parsed = parseGeminiJsonResponse(broken);
    expect(parsed).toBeNull();
  });
});

describe('Emergency Resilience Coefficient Calculation', () => {
  it('should give 100/100 safety score to ideal situation', () => {
    const highlyResilientForm: AssessmentForm = {
      location: 'Hyderabad',
      language: 'English',
      familySize: 2,
      children: 0,
      seniors: 0,
      pregnant: false,
      pets: false,
      medicalConditions: '',
      dwellingType: 'Apartment',
      floodProne: 'No',
      vehicle: 'Four-wheeler',
      travelPlans: '',
      emergencyContacts: '112',
      budget: 6000,
    };
    const score = calculateResilienceScore(highlyResilientForm);
    expect(score).toBe(100);
  });

  it('should penalize high-risk situational hazards proportionally', () => {
    const riskyForm: AssessmentForm = {
      location: 'Chennai Coastline',
      language: 'English',
      familySize: 6, // penalty: 5
      children: 1, // penalty: 5
      seniors: 1, // penalty: 10
      pregnant: false,
      pets: false,
      medicalConditions: 'Diabetes insulin dependency', // penalty: 10
      dwellingType: 'House',
      floodProne: 'Yes', // penalty: 25
      vehicle: 'None', // penalty: 15
      travelPlans: '',
      emergencyContacts: '101',
      budget: 1500, // penalty: 10
    };
    const score = calculateResilienceScore(riskyForm);
    // Max reduction is applied, safety score should stay bounded by minimum 10
    expect(score).toBeLessThan(50);
    expect(score).toBeGreaterThanOrEqual(10);
  });
});
