import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

export const statuses = ['Planned', 'In progress', 'Completed', 'Cancelled'];
export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function text(value, label, max = 120) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    throw new ApiError(400, `${label} must contain 1–${max} characters.`);
  }
  return value.trim();
}
function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// JSON file persistence: no database installation needed for this local MVP.
export function createStore(file, seed) {
  if (!existsSync(file)) writeFileSync(file, JSON.stringify(seed, null, 2));
  let state = JSON.parse(readFileSync(file, 'utf8'));
  function save(next) {
    writeFileSync(`${file}.tmp`, JSON.stringify(next, null, 2));
    renameSync(`${file}.tmp`, file);
    state = next;
  }
  function company(id) {
    if (!Number.isInteger(id) || !state.companies.some(c => c.id === id)) {
      throw new ApiError(400, 'Select a valid partner company.');
    }
    return id;
  }
  return {
    get: () => structuredClone(state),
    createRequest(body) {
      const companyId = company(body?.companyId);
      if (state.requests.some(r => r.companyId === companyId)) throw new ApiError(409, 'A request already exists for this company.');
      const request = { id: randomUUID(), companyId, message: text(body?.message, 'Message', 500), status: 'Pending', createdAt: new Date().toISOString() };
      save({ ...state, requests: [...state.requests, request] });
      return request;
    },
    deleteRequest(id) {
      if (!state.requests.some(r => r.id === id)) throw new ApiError(404, 'Request not found.');
      save({ ...state, requests: state.requests.filter(r => r.id !== id) });
    },
    createMission(body) {
      const companyId = company(body?.companyId);
      if (!validDate(body?.date)) throw new ApiError(400, 'Enter a valid date.');
      const mission = { id: randomUUID(), name: text(body?.name, 'Mission name'), companyId, location: text(body?.location, 'Location'), date: body.date, status: 'Planned' };
      save({ ...state, missions: [...state.missions, mission] });
      return mission;
    },
    updateMission(id, body) {
      const mission = state.missions.find(m => m.id === id);
      if (!mission) throw new ApiError(404, 'Mission not found.');
      if (!statuses.includes(body?.status)) throw new ApiError(400, 'Invalid mission status.');
      const updated = { ...mission, status: body.status };
      save({ ...state, missions: state.missions.map(m => m.id === id ? updated : m) });
      return updated;
    },
    deleteMission(id) {
      if (!state.missions.some(m => m.id === id)) throw new ApiError(404, 'Mission not found.');
      save({ ...state, missions: state.missions.filter(m => m.id !== id) });
    }
  };
}
