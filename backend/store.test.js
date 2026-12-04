import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore } from './store.js';
import { loadAnalytics } from './analytics.js';
const seed = JSON.parse(readFileSync(new URL('./seed.json', import.meta.url), 'utf8'));
function withStore(run) {
  const directory = mkdtempSync(join(tmpdir(), 'droneconnect-'));
  const path = join(directory, 'workspace.json');
  try { run(createStore(path, seed), path); } finally { rmSync(directory, { recursive:true, force:true }); }
}
test('reads original historical analytics correctly', () => {
  const a = loadAnalytics(fileURLToPath(new URL('../data/processed', import.meta.url)));
  assert.equal(a.kpis.find(k => k.kpi === 'Total Missions').value, 15000);
  assert.equal(a.kpis.find(k => k.kpi === 'Unique Drones').value, 680);
  assert.equal(a.manufacturers.length, 4);
  assert.equal(a.industries.length, 7);
  assert.equal(a.trends.length, 67);
  assert.equal(a.drivers.length, 12);
});
test('creates, persists, prevents duplicate and withdraws collaboration requests', () => withStore((store, path) => {
  const r = store.createRequest({ companyId:1, message:'Joint survey' });
  assert.equal(r.status, 'Pending');
  assert.equal(createStore(path, seed).get().requests.length, 1);
  assert.throws(() => store.createRequest({ companyId:1, message:'Duplicate' }), {status:409});
  store.deleteRequest(r.id);
  assert.equal(store.get().requests.length, 0);
}));
test('creates, updates, persists and deletes missions', () => withStore((store, path) => {
  const mission = store.createMission({companyId:2,name:'Test mission',location:'Delhi',date:'2026-12-05'});
  assert.equal(mission.status, 'Planned');
  store.updateMission(mission.id, {status:'Completed'});
  assert.equal(createStore(path, seed).get().missions.find(m => m.id === mission.id).status, 'Completed');
  store.deleteMission(mission.id);
  assert.equal(store.get().missions.length, seed.missions.length);
}));
test('validates input and returns appropriate errors', () => withStore(store => {
  assert.throws(() => store.createRequest({companyId:999,message:'Hello'}), {status:400});
  assert.throws(() => store.createRequest({companyId:1,message:'  '}), {status:400});
  assert.throws(() => store.createMission({companyId:1,name:'Invalid',location:'Delhi',date:'2026-02-30'}), {status:400});
  assert.throws(() => store.updateMission('mission-1',{status:'Wrong'}), {status:400});
  assert.throws(() => store.deleteMission('missing'), {status:404});
}));
