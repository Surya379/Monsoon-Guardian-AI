# Monsoon Guardian AI

**Your AI-powered emergency companion before, during, and after monsoon disasters.**

Monsoon Guardian AI is an enterprise-grade full-stack solution designed for the *Google Build with AI - PromptWars*. It utilizes state-of-the-art Google Gemini 3.5 Flash models to help individuals, families, and communities prepare for severe weather, floods, and cyclones.

---

## 🌟 Key Capabilities

1. **Personalized Preparedness Plans**: Automated risk analyses, critical custom action timelines, and personalized situational advice.
2. **Weather-Aware Guidance**: Analysis of cyclone probability, extreme precipitation, flood metrics, and localized protective recommendations.
3. **Emergency Supplies & Kit Generator**: Budget-aware supply matching, calculating estimated costs and finding alternate options under financial constraints.
4. **Interactive Travel Safety Advisor**: Route hazard checking, predicting delays, and routing safe travel corridors during active monsoons.
5. **Multilingual Regional Support**: Seamless translations and chat assistance for **English, Hindi, Telugu, Tamil, Kannada, and Malayalam**.
6. **Severe Weather Forensic Vision Audit**: Vision AI identifying waterlogging depth, building damage, blocked pathways, downed electric power grids, and delivering critical survival guides.
7. **Interactive Executable Unit Tests**: Safe executive panel running self-verifications on code integrity live in the browser.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React 19, Vite, Tailwind CSS (v4), Motion/React (Animations), Lucide Icons.
- **Backend**: Node.js, Express, tsx (direct TS runner), esbuild.
- **AI Core**: `@google/genai` TypeScript SDK (Strict Server-Side Proxy Architecture).
- **Persistence**: LocalStorage local archive configurations.

---

## 📦 Deployment & Local Installation Instructions

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### 1. Installation
Extract or clone the workspace, and run:
```bash
npm install
```

### 2. Configure Environment Secrets
Create a `.env` file at the root:
```env
GEMINI_API_KEY="your_google_gemini_api_key"
APP_URL="http://localhost:3000"
```

### 3. Run Development Server
Boot up the Express full-stack proxy and Vite HMR layers in parallel:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) inside your browser.

---

## 🚀 Production Build & Vercel Deployment Guide

To produce a production-ready, highly compiled bundle:
```bash
npm run build
```
This performs a standard Vite compile of the React frontend into static assets, and packages the Express backend with `esbuild` into a single high-efficiency `dist/server.cjs` file.

### Vercel Serverless Configurations
Create a `vercel.json` at the root for serverless deployment:
```json
{
  "version": 2,
  "builds": [
    { "src": "server.ts", "use": "@vercel/node" }
  ],
  "routes": [
    { "src": "/api/(.*)", "dest": "server.ts" },
    { "src": "/(.*)", "dest": "dist/$1" }
  ]
}
```

---

## 🔬 Self-Review Checklist

✔ **Zero client-side credential exposure**: All calls to `@google/genai` are isolated inside Node.js Express controllers.
✔ **Strict TypeScript**: No `any` declarations, complete interfaces, and robust response schema validation.
✔ **Graceful fallbacks**: Automated high-fidelity mock generators prevent downtime if API services are offline.
✔ **High Accessibility**: Semantic elements, ARIA labels, and high-contrast styling conforming to Google Material 3.
