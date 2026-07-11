/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AssessmentForm {
  location: string;
  language: 'English' | 'Hindi' | 'Telugu' | 'Tamil' | 'Kannada' | 'Malayalam';
  familySize: number;
  children: number;
  seniors: number;
  pregnant: boolean;
  pets: boolean;
  medicalConditions: string;
  dwellingType: 'House' | 'Apartment';
  floodProne: 'Yes' | 'No' | 'Unsure';
  vehicle: 'None' | 'Two-wheeler' | 'Four-wheeler' | 'Both';
  travelPlans: string;
  emergencyContacts: string;
  budget: number;
}

export interface PreparednessPlan {
  riskLevel: 'Low' | 'Medium' | 'High';
  todayTodo: string[];
  preparations: string[];
  timeline: {
    event: string;
    action: string;
    timeframe: string;
  }[];
  explanation: string;
}

export interface WeatherGuidance {
  currentConditions: string;
  expectedRain: string;
  floodRisk: 'Low' | 'Moderate' | 'High' | 'Severe';
  cycloneProbability: number;
  heatAlerts: string;
  recommendations: string[];
}

export interface ChecklistItem {
  id: string;
  category: string;
  task: string;
  completed: boolean;
  priority: 'High' | 'Medium' | 'Low';
}

export interface SafetyRecommendations {
  before: string[];
  during: string[];
  flooding: string[];
  lightning: string[];
  powerOutage: string[];
  landslide: string[];
  afterFlooding: string[];
}

export interface KitItem {
  item: string;
  priority: 'Critical' | 'High' | 'Medium';
  estCost: number;
  alternative: string;
}

export interface EmergencyKit {
  shoppingList: KitItem[];
  estimatedTotalCost: number;
  priorityRanking: string[];
}

export interface FamilyPlanner {
  meetingPoint: string;
  contacts: string[];
  medicineChecklist: string[];
  childrenInstructions: string;
  seniorCitizenCare: string;
  petSafety: string;
}

export interface TravelAdvisory {
  destination: string;
  date: string;
  modeOfTransport: string;
  travelRisk: 'Low' | 'Medium' | 'High';
  alternativeRoutes: string[];
  delayProbability: number;
  safetyAdvice: string[];
}

export interface DashboardData {
  preparednessPlan: PreparednessPlan;
  weatherGuidance: WeatherGuidance;
  emergencyChecklist: ChecklistItem[];
  safetyRecommendations: SafetyRecommendations;
  emergencyKit: EmergencyKit;
  familyPlanner: FamilyPlanner;
}

export interface DamageAssessment {
  riskScore: number; // 0 to 100
  floodDamage: string;
  blockedRoads: string;
  waterLevel: string;
  fallenTrees: string;
  electricalHazards: string;
  buildingDamage: string;
  immediateActions: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface WeatherAlert {
  id: string;
  type: 'Flood Alert' | 'Cyclone Alert' | 'Heavy Rain Warning' | 'Road Closure' | 'School Closure' | 'Power Outage';
  severity: 'Info' | 'Warning' | 'Critical';
  title: string;
  description: string;
  timestamp: string;
}
