/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { validateAssessmentForm, formatCurrency, parseGeminiJsonResponse, calculateResilienceScore } from '../utils/helpers';
import { calculateSeverityLevel, groupChecklistByCategory, mapLanguageToCode } from '../lib/pure_functions';
import { AssessmentForm, ChecklistItem } from '../types';

export interface TestResult {
  name: string;
  passed: boolean;
  message: string;
}

/**
 * Executes our entire unit test suite and returns individual pass/fail statuses
 */
export function runUnitTests(): TestResult[] {
  const results: TestResult[] = [];

  // 1. Test Validator
  try {
    const invalidForm: Partial<AssessmentForm> = {
      location: '',
      familySize: 0,
      budget: -100,
    };
    const validation = validateAssessmentForm(invalidForm);
    const passed = !validation.valid && validation.errors.length === 3;
    results.push({
      name: 'Form Input Validator Test',
      passed,
      message: passed 
        ? 'Successfully identified empty location, zero family, and negative budget.' 
        : `Expected 3 errors, got: ${validation.errors.join(', ')}`,
    });
  } catch (e: any) {
    results.push({ name: 'Form Input Validator Test', passed: false, message: e.message });
  }

  // 2. Test Currency Formatter
  try {
    const formatted = formatCurrency(5400);
    const passed = formatted.includes('5,400') || formatted.includes('5400');
    results.push({
      name: 'Monetary Currency Formatter Test',
      passed,
      message: passed 
        ? 'Correctly formatted INR values.' 
        : `Expected INR symbol/pattern, got: ${formatted}`,
    });
  } catch (e: any) {
    results.push({ name: 'Monetary Currency Formatter Test', passed: false, message: e.message });
  }

  // 3. Test Resilience Score Calculation
  try {
    const highlyResilientForm: AssessmentForm = {
      location: 'Delhi',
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
      emergencyContacts: '100',
      budget: 6000,
    };
    const score = calculateResilienceScore(highlyResilientForm);
    const passed = score === 100;
    results.push({
      name: 'Emergency Resilience Coefficient Test',
      passed,
      message: passed 
        ? 'Calculated maximum resilience (100/100) for ideal situational parameters.' 
        : `Expected 100, calculated: ${score}`,
    });
  } catch (e: any) {
    results.push({ name: 'Emergency Resilience Coefficient Test', passed: false, message: e.message });
  }

  // 4. Test AI Response Recovery Parser
  try {
    const malformedAIResponse = '```json\n{\n  "status": "success",\n  "plan": "Safe"\n}\n```';
    const parsed = parseGeminiJsonResponse<{ status: string; plan: string }>(malformedAIResponse);
    const passed = parsed !== null && parsed.status === 'success' && parsed.plan === 'Safe';
    results.push({
      name: 'AI Response Markdown/JSON Recovery Parser Test',
      passed,
      message: passed 
        ? 'Recovered and extracted strict JSON object from Markdown-wrapped block.' 
        : 'Failed to extract JSON object.',
    });
  } catch (e: any) {
    results.push({ name: 'AI Response Markdown/JSON Recovery Parser Test', passed: false, message: e.message });
  }

  // 5. Test Severity Level Calculator (New Pure Function)
  try {
    const severityCritical = calculateSeverityLevel('Yes', 1, 0, 1500); // Yes, senior, low budget
    const severityInfo = calculateSeverityLevel('No', 0, 0, 5000); // No, none, medium budget
    const passed = severityCritical === 'Critical' && severityInfo === 'Info';
    results.push({
      name: 'Severity Level Calculator Pure Function Test',
      passed,
      message: passed
        ? 'Correctly identified "Critical" for high-risk flood settings and "Info" for low-risk settings.'
        : `Expected 'Critical' and 'Info', calculated: ${severityCritical} and ${severityInfo}`,
    });
  } catch (e: any) {
    results.push({ name: 'Severity Level Calculator Pure Function Test', passed: false, message: e.message });
  }

  // 6. Test Checklist Category Grouper (New Pure Function)
  try {
    const items: ChecklistItem[] = [
      { id: '1', category: 'Medical', task: 'Get ORS packs', completed: false, priority: 'High' },
      { id: '2', category: 'Water', task: 'Boil water', completed: false, priority: 'High' },
      { id: '3', category: 'Medical', task: 'BP meds copy', completed: false, priority: 'High' }
    ];
    const grouped = groupChecklistByCategory(items);
    const passed = grouped['Medical']?.length === 2 && grouped['Water']?.length === 1;
    results.push({
      name: 'Checklist Category Grouper Pure Function Test',
      passed,
      message: passed
        ? 'Successfully grouped flat checklist array into specific categories dynamically.'
        : 'Failed to correctly group checklist items by category.',
    });
  } catch (e: any) {
    results.push({ name: 'Checklist Category Grouper Pure Function Test', passed: false, message: e.message });
  }

  // 7. Test Language Code Mapper (New Pure Function)
  try {
    const codeHindi = mapLanguageToCode('Hindi');
    const codeMalayalam = mapLanguageToCode('Malayalam');
    const codeDefault = mapLanguageToCode('  UnKnOwN  ');
    const passed = codeHindi === 'hi' && codeMalayalam === 'ml' && codeDefault === 'en';
    results.push({
      name: 'Language Code Mapper Pure Function Test',
      passed,
      message: passed
        ? 'Accurately mapped fully-written languages (Hindi -> "hi", Malayalam -> "ml") and handled unknown fallback to "en".'
        : `Expected "hi", "ml", "en", got: ${codeHindi}, ${codeMalayalam}, ${codeDefault}`,
    });
  } catch (e: any) {
    results.push({ name: 'Language Code Mapper Pure Function Test', passed: false, message: e.message });
  }

  return results;
}
