# DroneConnect — full-stack extension

An independent portfolio MVP extending the original Vyorius Drone Operations Analytics project. The original 15,000-mission dataset is synthetic; the partner directory, collaboration requests and new mission plans are separate illustrative records. Nothing here is an official Vyorius service or controls actual drones.

## Run locally (Windows / VS Code)

1. Extract the ZIP and open the `Vyorius_Drone_Operations_Analytics` folder in VS Code. You should see `package.json` next to `README.md`.
2. Install Node.js 22.12 or newer (prefer a supported LTS release) if necessary. Restart VS Code after installation. Verify `node -v` and `npm -v`.
3. In the VS Code terminal, at the project root, run:

```powershell
npm install
npm run dev
```

4. Open **http://localhost:5173**. The backend runs at **http://localhost:5000/api/health**. Keep the terminal open; press Ctrl+C to stop both servers. You do not need Python, SQL, Power BI, an API key or a database to run the new dashboard. The original Plotly HTML dashboard loads its chart library from the internet.

If PowerShell blocks npm scripts, use `npm.cmd install` and `npm.cmd run dev`, or select Command Prompt as your VS Code terminal.

Dependencies are described in the root package.json. They are not bundled: the npm registry was unreachable in the preparation environment. The first install requires internet access and generates package-lock.json. Commit that lockfile once generated; never commit node_modules.

## Try the features

- **Overview:** 15,000 historical missions, 680 drones, 83.77% success rate, 89.59% average battery health and separate collaboration metrics.
- **Partners:** search by company name, location or capability; filter by sector; create a request with a message; withdraw it. The company names and capacities are fictional sample values.
- **Missions:** add a mission with a company, location and date; update status; filter; delete. These plans are not sent to drone equipment.
- **Analytics:** filter revenue by year, view manufacturer results, revenue by sector and delay/failure drivers. The values are read from the original processed CSVs, not manually invented.
- **Original dashboard:** opens the preserved Plotly HTML file in a new tab.

## Source files to study

| File | Concept |
|---|---|
| `frontend/src/types.ts` | TypeScript interfaces, union types |
| `frontend/src/App.tsx` | React components, JSX, useState, useEffect, forms, props, map/filter, event handlers |
| `frontend/src/api.ts` | Fetch, promises, async/await, generics, JSON, errors |
| `frontend/src/Charts.tsx` | Props, mapping data, CSS-based charts |
| `frontend/src/style.css` | Flexbox, Grid, responsive CSS |
| `backend/server.js` | Node.js, Express, routes, middleware, HTTP status codes |
| `backend/store.js` | CRUD, input validation, file persistence |
| `backend/analytics.js` | Reading and parsing original CSVs |
| `frontend/vite.config.ts` | Vite development server and API proxy |
| `package.json` | npm scripts, dependencies |

Architecture: browser (React + TypeScript) → HTTP/JSON via Vite proxy → Node.js + Express → original read-only CSVs / writable JSON workspace. The backend creates `backend/workspace.json` from `backend/seed.json` on first launch. Requests and missions persist after restart. Stop the backend and delete workspace.json to reset the workspace. Historical data never changes when you update the workspace.

## REST API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Server health |
| GET | `/api/analytics` | Original CSV analytics |
| GET | `/api/workspace` | Companies, missions and requests |
| GET | `/api/companies` | Partner directory |
| GET | `/api/requests` | Saved requests |
| POST | `/api/requests` | Create `{companyId, message}` |
| DELETE | `/api/requests/:id` | Withdraw request |
| GET | `/api/missions` | List missions |
| POST | `/api/missions` | Create `{name, companyId, location, date}` |
| PATCH | `/api/missions/:id` | Update `{status}` |
| DELETE | `/api/missions/:id` | Delete mission |

## Testing and build

```powershell
npm test
npm run build
npm start
```

`npm test` runs dependency-free unit tests of storage, CRUD, validation and CSV integration. All four passed during preparation. JavaScript server syntax and TS/TSX transpilation syntax were also checked. The full dependency install, TypeScript typecheck, Vite build, Express endpoint integration and browser test could not run in the preparation environment because the npm registry was unreachable. Run `npm run build` locally after installation to verify the full TypeScript and frontend build. `npm start` serves the compiled site at http://localhost:5000; stop the dev server first to avoid port conflicts.

For separate terminals, use `npm run dev:backend` and `npm run dev:frontend`. The Vite proxy expects the backend on port 5000.

## Interview focus (two short sessions)

Session 1: TypeScript interfaces, React JSX, components, hooks, events, forms, map/filter and Fetch. Follow the Partners tab in App.tsx and api.ts.

Session 2: Node.js, Express routes and middleware, GET/POST/PATCH/DELETE, HTTP status codes, JSON file persistence and how the original CSV data is reused. Trace a collaboration request from the React form to the POST endpoint to store.js, then the refreshed workspace.

This is intentionally a local learning MVP, not production infrastructure: no login, access control, real partner communication, concurrency-safe database or live drone control. Don't expose it publicly without adding authentication and proper storage.
