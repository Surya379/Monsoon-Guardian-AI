/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../../server';

describe('Monsoon Guardian API Endpoints', () => {
  
  // Test GET /api/alerts
  it('GET /api/alerts should return mock active alerts', async () => {
    const response = await request(app)
      .get('/api/alerts')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body).toBeDefined();
    expect(response.body.alerts).toBeInstanceOf(Array);
    expect(response.body.alerts.length).toBeGreaterThan(0);
    expect(response.body.alerts[0]).toHaveProperty('id');
    expect(response.body.alerts[0]).toHaveProperty('type');
    expect(response.body.alerts[0]).toHaveProperty('severity');
  });

  // Test POST /api/assessment (Success scenario with mock feedback)
  it('POST /api/assessment should return robust emergency planning recommendations', async () => {
    const mockForm = {
      location: 'Hyderabad',
      language: 'English',
      familySize: 3,
      children: 1,
      seniors: 0,
      pregnant: false,
      pets: false,
      medicalConditions: '',
      dwellingType: 'Apartment',
      floodProne: 'No',
      vehicle: 'Four-wheeler',
      travelPlans: '',
      emergencyContacts: '112',
      budget: 3500,
    };

    const response = await request(app)
      .post('/api/assessment')
      .send(mockForm)
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body).toBeDefined();
    expect(response.body).toHaveProperty('preparednessPlan');
    expect(response.body).toHaveProperty('weatherGuidance');
    expect(response.body).toHaveProperty('emergencyChecklist');
    expect(response.body).toHaveProperty('emergencyKit');
    
    expect(response.body.preparednessPlan.riskLevel).toBe('Medium');
    expect(response.body.emergencyChecklist).toBeInstanceOf(Array);
    expect(response.body.emergencyKit.shoppingList).toBeInstanceOf(Array);
  });

  // Test POST /api/chat
  it('POST /api/chat should provide a calming supportive disaster advisor message', async () => {
    const chatPayload = {
      message: 'What should I do if the power goes out during a rainstorm?',
      language: 'English',
      history: []
    };

    const response = await request(app)
      .post('/api/chat')
      .send(chatPayload)
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body).toBeDefined();
    expect(response.body).toHaveProperty('text');
    expect(typeof response.body.text).toBe('string');
    expect(response.body.text.length).toBeGreaterThan(0);
  });

  // Test POST /api/meal-plan
  it('POST /api/meal-plan should design a monsoon kitchen nutrition plan', async () => {
    const mealPayload = {
      dietaryPreference: 'Vegetarian',
      cuisineLeaning: 'South Indian',
      householdSize: 2,
      contextTags: ['low gas', 'no electricity'],
      kitchenInventory: 'Rice, lentils, salt, potatoes',
      budgetInr: 400,
      language: 'English'
    };

    const response = await request(app)
      .post('/api/meal-plan')
      .send(mealPayload)
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body).toBeDefined();
    expect(response.body).toHaveProperty('dayTitle');
    expect(response.body).toHaveProperty('meals');
    expect(response.body).toHaveProperty('shoppingList');
    expect(response.body).toHaveProperty('tips');
    expect(response.body.meals).toBeInstanceOf(Array);
  });

  // Test POST /api/travel-advisory
  it('POST /api/travel-advisory should return route delay probabilities and recommendations', async () => {
    const travelPayload = {
      origin: 'Begumpet',
      destination: 'Gachibowli',
      date: '2026-07-12',
      modeOfTransport: 'Four-wheeler'
    };

    const response = await request(app)
      .post('/api/travel-advisory')
      .send(travelPayload)
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body).toBeDefined();
    expect(response.body).toHaveProperty('destination');
    expect(response.body).toHaveProperty('travelRisk');
    expect(response.body).toHaveProperty('alternativeRoutes');
    expect(response.body).toHaveProperty('delayProbability');
    expect(response.body).toHaveProperty('safetyAdvice');
  });

  // Test POST /api/damage-assessment with invalid parameters
  it('POST /api/damage-assessment should return 400 if image data is missing', async () => {
    const response = await request(app)
      .post('/api/damage-assessment')
      .send({})
      .expect('Content-Type', /json/)
      .expect(400);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toContain('No image data submitted');
  });
});
