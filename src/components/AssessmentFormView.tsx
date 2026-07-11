/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AssessmentForm } from '../types';
import { validateAssessmentForm } from '../utils/helpers';
import { Shield, Compass, MapPin, Users, Heart, Car, HelpCircle, AlertCircle } from 'lucide-react';

interface AssessmentFormViewProps {
  onSubmit: (data: AssessmentForm) => void;
  onCancel: () => void;
  isSubmitting: boolean;
  defaultLocation?: string;
}

export function AssessmentFormView({ onSubmit, onCancel, isSubmitting, defaultLocation = '' }: AssessmentFormViewProps) {
  // Initial default state conforming to types
  const [form, setForm] = useState<AssessmentForm>({
    location: defaultLocation,
    language: 'English',
    familySize: 3,
    children: 1,
    seniors: 0,
    pregnant: false,
    pets: false,
    medicalConditions: '',
    dwellingType: 'House',
    floodProne: 'Unsure',
    vehicle: 'Four-wheeler',
    travelPlans: '',
    emergencyContacts: '',
    budget: 3500,
  });

  // Keep location updated if parent prop resolves later (e.g. from GPS)
  React.useEffect(() => {
    if (defaultLocation && !form.location) {
      setForm((prev) => ({ ...prev, location: defaultLocation }));
    }
  }, [defaultLocation]);

  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const handleChange = (key: keyof AssessmentForm, value: string | number | boolean) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationErrors([]);

    const result = validateAssessmentForm(form);
    if (!result.valid) {
      setValidationErrors(result.errors);
      return;
    }

    onSubmit(form);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-8 max-w-3xl mx-auto py-2">
      {/* Title */}
      <div className="space-y-2 border-b border-slate-800 pb-4">
        <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <Shield className="w-6 h-6 text-emerald-400" />
          <span>Monsoon Assessment Questionnaire</span>
        </h2>
        <p className="text-sm text-slate-400">
          Provide your local parameters. Our Gemini system will construct custom survival routines, budget-aware emergency shopping lists, and specific safety timelines.
        </p>
      </div>

      {/* Errors Panel */}
      {validationErrors.length > 0 && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex gap-3 items-start animate-shake">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-rose-400">Form Validation Incomplete</h4>
            <ul className="list-disc pl-4 text-xs text-rose-300 space-y-1">
              {validationErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* SECTION 1: Geography & Language */}
      <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          <span>Step 1: Location & Regional Context</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Location input */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300" htmlFor="location-input">
              Current Location (City / Region) *
            </label>
            <input
              id="location-input"
              type="text"
              placeholder="e.g. Mumbai, Maharashtra"
              required
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500 text-sm placeholder:text-slate-600 transition"
            />
          </div>

          {/* Language selector */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300" htmlFor="language-select">
              Regional Multilingual Helper
            </label>
            <select
              id="language-select"
              value={form.language}
              onChange={(e) => handleChange('language', e.target.value)}
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500 text-sm transition"
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi (हिंदी)</option>
              <option value="Telugu">Telugu (తెలుగు)</option>
              <option value="Tamil">Tamil (தமிழ்)</option>
              <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
              <option value="Malayalam">Malayalam (മലയാളം)</option>
            </select>
          </div>

          {/* Dwelling type */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300" htmlFor="dwelling-type">
              Dwelling Architecture
            </label>
            <div className="grid grid-cols-2 gap-4">
              {['House', 'Apartment'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleChange('dwellingType', type)}
                  className={`py-3 px-4 rounded-xl text-sm border font-medium cursor-pointer transition ${
                    form.dwellingType === type
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Flood-prone area */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300" htmlFor="flood-prone">
              Is your street/complex flood-prone?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['Yes', 'No', 'Unsure'].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleChange('floodProne', val)}
                  className={`py-3 px-2 rounded-xl text-sm border font-medium cursor-pointer transition ${
                    form.floodProne === val
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: Household & Health profile */}
      <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
          <Users className="w-4 h-4" />
          <span>Step 2: Household Safety Profile</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Family size */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300" htmlFor="family-size">
              Family Size: {form.familySize}
            </label>
            <input
              id="family-size"
              type="range"
              min="1"
              max="15"
              value={form.familySize}
              onChange={(e) => handleChange('familySize', Number(e.target.value))}
              className="w-full accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          {/* Children count */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300" htmlFor="children-count">
              Children: {form.children}
            </label>
            <input
              id="children-count"
              type="range"
              min="0"
              max={Math.max(0, form.familySize - 1)}
              value={form.children}
              onChange={(e) => handleChange('children', Number(e.target.value))}
              className="w-full accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          {/* Seniors count */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300" htmlFor="seniors-count">
              Seniors (60+): {form.seniors}
            </label>
            <input
              id="seniors-count"
              type="range"
              min="0"
              max={Math.max(0, form.familySize - form.children - 1)}
              value={form.seniors}
              onChange={(e) => handleChange('seniors', Number(e.target.value))}
              className="w-full accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="flex items-center justify-between p-4 bg-slate-950 border border-slate-850 rounded-xl">
            <div className="space-y-0.5">
              <span className="block text-sm font-medium text-slate-200">Pregnant Member</span>
              <span className="block text-xs text-slate-500">Requires specific health routes</span>
            </div>
            <button
              type="button"
              onClick={() => handleChange('pregnant', !form.pregnant)}
              className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                form.pregnant ? 'bg-emerald-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                  form.pregnant ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-950 border border-slate-850 rounded-xl">
            <div className="space-y-0.5">
              <span className="block text-sm font-medium text-slate-200">Household Pets</span>
              <span className="block text-xs text-slate-500">Includes cats, dogs, or livestock</span>
            </div>
            <button
              type="button"
              onClick={() => handleChange('pets', !form.pets)}
              className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                form.pets ? 'bg-emerald-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                  form.pets ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Medical issues */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-300" htmlFor="medical-conditions">
            Pre-existing Medical Conditions / Special Medications
          </label>
          <input
            id="medical-conditions"
            type="text"
            placeholder="e.g. Asthma, Diabetes (requires insulin cooling), High Blood Pressure medications"
            value={form.medicalConditions}
            onChange={(e) => handleChange('medicalConditions', e.target.value)}
            className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500 text-sm placeholder:text-slate-600 transition"
          />
        </div>

        {/* Contacts */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-300" htmlFor="emergency-contacts">
            Emergency Contacts (Neighbors, relatives, family doctor)
          </label>
          <input
            id="emergency-contacts"
            type="text"
            placeholder="e.g. Brother: +91 98765 43210, Dr. Verma: +91 99999 11111"
            value={form.emergencyContacts}
            onChange={(e) => handleChange('emergencyContacts', e.target.value)}
            className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500 text-sm placeholder:text-slate-600 transition"
          />
        </div>
      </div>

      {/* SECTION 3: Vehicle, Travel & Budget */}
      <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
          <Car className="w-4 h-4" />
          <span>Step 3: Vehicles & Safety Budgets</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Vehicle type */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300" htmlFor="vehicle-type">
              Primary Vehicles Owned
            </label>
            <select
              id="vehicle-type"
              value={form.vehicle}
              onChange={(e) => handleChange('vehicle', e.target.value)}
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500 text-sm transition"
            >
              <option value="None">No personal vehicle</option>
              <option value="Two-wheeler">Two-wheeler (Scooter / Bike)</option>
              <option value="Four-wheeler">Four-wheeler (Sedan / SUV)</option>
              <option value="Both">Both (Two & Four-wheeler)</option>
            </select>
          </div>

          {/* Budget allocation */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300" htmlFor="budget-allocation">
              Emergency Supplies Budget Allocation: ₹{form.budget.toLocaleString()}
            </label>
            <input
              id="budget-allocation"
              type="range"
              min="500"
              max="20000"
              step="500"
              value={form.budget}
              onChange={(e) => handleChange('budget', Number(e.target.value))}
              className="w-full accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>Min (₹500)</span>
              <span>₹10,000</span>
              <span>Max (₹20,000)</span>
            </div>
          </div>
        </div>

        {/* Travel Plans */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-300" htmlFor="travel-plans">
            Monsoon Season Essential Travel / Office Commute Plans
          </label>
          <input
            id="travel-plans"
            type="text"
            placeholder="e.g. Daily commute to Bandra Kurla Complex via Eastern Express Highway"
            value={form.travelPlans}
            onChange={(e) => handleChange('travelPlans', e.target.value)}
            className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500 text-sm placeholder:text-slate-600 transition"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-4 border-t border-slate-800 pt-6">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-6 py-3 bg-transparent border border-slate-800 text-slate-400 hover:text-slate-200 rounded-xl text-sm font-medium cursor-pointer transition disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold rounded-xl text-sm cursor-pointer hover:opacity-90 active:scale-95 transition disabled:opacity-50 flex items-center gap-2"
        >
          {isSubmitting ? (
            <>
              <svg className="animate-spin h-4 w-4 text-slate-950" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Analyzing profile...</span>
            </>
          ) : (
            <>
              <Compass className="w-4 h-4 text-slate-950" />
              <span>Generate Dashboard Plan</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
