import express from 'express';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { createStore, ApiError } from './store.js';
import { loadAnalytics } from './analytics.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const seed = JSON.parse(readFileSync(join(root, 'backend/seed.json'), 'utf8'));
const store = createStore(join(root, 'backend/workspace.json'), seed);
const app = express();
app.use(express.json({ limit: '32kb' }));

// GET reads, POST creates, PATCH updates, DELETE removes.
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/api/analytics', (req, res) => res.json(loadAnalytics(join(root, 'data/processed'))));
app.get('/api/workspace', (req, res) => res.json(store.get()));
app.get('/api/companies', (req, res) => res.json(store.get().companies));
app.get('/api/requests', (req, res) => res.json(store.get().requests));
app.post('/api/requests', (req, res) => res.status(201).json(store.createRequest(req.body)));
app.delete('/api/requests/:id', (req, res) => { store.deleteRequest(req.params.id); res.sendStatus(204); });
app.get('/api/missions', (req, res) => res.json(store.get().missions));
app.post('/api/missions', (req, res) => res.status(201).json(store.createMission(req.body)));
app.patch('/api/missions/:id', (req, res) => res.json(store.updateMission(req.params.id, req.body)));
app.delete('/api/missions/:id', (req, res) => { store.deleteMission(req.params.id); res.sendStatus(204); });
app.get('/legacy-dashboard', (req, res) => res.sendFile(join(root, 'dashboard/interactive_dashboard.html')));
app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }));

// In production, Express also serves the compiled React frontend.
const dist = join(root, 'frontend/dist');
if (existsSync(dist)) app.use(express.static(dist));
else app.get('/', (req, res) => res.send('Backend ready. Use http://localhost:5173 during development.'));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err instanceof ApiError ? err.status : err.status === 400 ? 400 : err.status === 413 ? 413 : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Server error. Check the terminal.' : err.message });
});
const port = Number(process.env.PORT || 5000);
app.listen(port, '127.0.0.1', () => console.log(`DroneConnect API: http://localhost:${port}/api/health`));
