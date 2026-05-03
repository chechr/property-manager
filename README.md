# CMC Property Manager

A property management web app for CMC IT Solutions Corp.

## Features
- **Dashboard** — monthly overview, unpaid rent alerts, recent tickets
- **Payments** — track rent payments per unit per month (paid, partial, unpaid, late)
- **Expenses** — log and categorize property expenses with vendor tracking
- **Maintenance** — create and manage maintenance tickets with priority and status
- **Tenants** — manage tenant records, leases, and contact info

## Deploy to Vercel

### Option 1: Vercel CLI
```bash
npm install -g vercel
npm install
vercel
```

### Option 2: Vercel Dashboard
1. Push this folder to a GitHub repository
2. Go to https://vercel.com/new
3. Import the repository
4. Click Deploy (no config needed — vercel.json handles routing)

## Local Development
```bash
npm install
npm start
```

## Data Storage
All data is stored in your browser's `localStorage`. It persists between sessions on the same device/browser.

To upgrade to a real database later, replace the `useLocalStorage` hook calls in `App.js` with API calls to a backend (e.g. Supabase, PlanetScale, or a custom Express API).

## Your Properties (pre-configured)
- **Arlington** — 214 Arlington Ave (1 unit)
- **Wilbrod** — 285 Wilbrod Street (6 units)
- Total potential rent: $21,800/mo
