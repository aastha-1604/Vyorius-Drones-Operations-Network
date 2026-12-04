import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { api } from './api';
import { Bars, RevenueChart } from './Charts';
import type { Analytics, Company, Mission, MissionStatus, Workspace } from './types';

const tabs = ['Overview', 'Partners', 'Missions', 'Analytics'] as const;
type Tab = typeof tabs[number];
const statuses: MissionStatus[] = ['Planned', 'In progress', 'Completed', 'Cancelled'];
const number = (n: number) => n.toLocaleString('en-IN');
const percent = (n: number) => `${n.toFixed(2)}%`;
const money = (n: number) => `₹${(n / 1000000).toFixed(2)}M`;
const errorText = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong.';

// A component receives props and returns JSX. Components are reusable.
function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return <article className="metric"><span>{label}</span><strong>{value}</strong><small>{note}</small></article>;
}
function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="panel"><h2>{title}</h2>{children}</section>;
}

export default function App() {
  const [tab, setTab] = useState<Tab>('Overview');
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [sector, setSector] = useState('All sectors');
  const [partner, setPartner] = useState<Company | null>(null);
  const [message, setMessage] = useState('');
  const [missionFilter, setMissionFilter] = useState('All statuses');
  const [draft, setDraft] = useState({ name: '', companyId: '', location: '', date: '' });
  const [year, setYear] = useState('All years');

  // useEffect runs when the component first mounts. Data comes from Node.js.
  async function load() {
    setLoading(true); setError('');
    try {
      const [w, a] = await Promise.all([api<Workspace>('/workspace'), api<Analytics>('/analytics')]);
      setWorkspace(w); setAnalytics(a);
    } catch (e) { setError(errorText(e)); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  // After a write request, fetch the saved workspace so the UI stays in sync.
  async function mutate(action: () => Promise<unknown>, success: string) {
    setBusy(true); setError(''); setNotice('');
    try {
      await action();
      setWorkspace(await api<Workspace>('/workspace'));
      setNotice(success);
      return true;
    } catch (e) { setError(errorText(e)); return false; }
    finally { setBusy(false); }
  }
  function navigate(next: Tab) { setTab(next); setNotice(''); setError(''); setPartner(null); }
  async function requestCollaboration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!partner) return;
    if (await mutate(() => api('/requests', 'POST', { companyId: partner.id, message }), 'Collaboration request saved.')) { setPartner(null); setMessage(''); }
  }
  async function addMission(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await mutate(() => api('/missions', 'POST', { ...draft, companyId: Number(draft.companyId) }), 'Mission created.')) setDraft({ name: '', companyId: '', location: '', date: '' });
  }
  async function deleteMission(mission: Mission) {
    if (window.confirm(`Delete ${mission.name}?`)) await mutate(() => api(`/missions/${mission.id}`, 'DELETE'), 'Mission deleted.');
  }
  const companies = workspace?.companies ?? [];
  const missions = workspace?.missions ?? [];
  const requests = workspace?.requests ?? [];
  const companyName = (id: number) => companies.find(c => c.id === id)?.name ?? 'Unknown company';
  const sectors = ['All sectors', ...new Set(companies.map(c => c.sector))];
  const visibleCompanies = companies.filter(c => (sector === 'All sectors' || c.sector === sector) && `${c.name} ${c.sector} ${c.location} ${c.capabilities.join(' ')}`.toLowerCase().includes(search.toLowerCase()));
  const visibleMissions = missions.filter(m => missionFilter === 'All statuses' || m.status === missionFilter);
  const getKpi = (name: string) => analytics?.kpis.find(k => k.kpi === name)?.value ?? 0;
  const trendRows = (analytics?.trends ?? []).filter(r => year === 'All years' || r.month.startsWith(year));
  const years = ['All years', ...new Set((analytics?.trends ?? []).map(r => r.month.slice(0, 4)))];

  return <div className="layout">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon">✦</span><div>DroneConnect<small>OPERATIONS NETWORK</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Main navigation">{tabs.map((t, i) => <button className={tab === t ? 'nav active' : 'nav'} aria-current={tab === t ? 'page' : undefined} onClick={() => navigate(t)} key={t}><span className="nav-icon">{['▦', '◎', '▤', '▥'][i]}</span>{t}</button>)}</nav>
      <div className="sidebar-bottom"><span className="dot" /> Local workspace<br/><small>Drone operations network</small></div>
    </aside>
    <main>
      <header className="topbar"><span>Workspace / {tab}</span><span className="workspace-tag">OPERATIONS WORKSPACE</span></header>
      <div className="content">
        <div className="heading"><div><p className="eyebrow">DRONE OPERATIONS PLATFORM</p><h1>{tab === 'Overview' ? 'Operations overview' : tab === 'Partners' ? 'Partner directory' : tab === 'Missions' ? 'Mission management' : 'Fleet intelligence'}</h1><p className="subtitle">{tab === 'Overview' ? 'Explore historical fleet performance and coordinate your partner network.' : tab === 'Partners' ? 'Discover specialist drone operators and save collaboration requests.' : tab === 'Missions' ? 'Create, track and manage mission plans.' : 'Explore the original 2021–2026 synthetic operations dataset.'}</p></div><a className="outline" href="/legacy-dashboard" target="_blank" rel="noreferrer">Original dashboard ↗</a></div>
        {error && <div className="alert error" role="alert">{error} <button onClick={() => setError('')}>Dismiss</button></div>}
        {notice && <div className="alert success" role="status">{notice}</div>}
        {loading ? <div className="panel">Loading data from the Node.js API…</div> : !workspace || !analytics ? <div className="panel"><p>Unable to load the workspace. Check that the backend is running on port 5000.</p><button className="primary" onClick={() => void load()}>Retry</button></div> : <>
          {tab === 'Overview' && <>
            <div className="section-title"><h2>Historical operations</h2><span>Original synthetic dataset · 2021–2026</span></div>
            <div className="metrics"><Metric label="Total missions" value={number(getKpi('Total Missions'))} note="Historical mission records"/><Metric label="Mission success" value={percent(getKpi('Mission Success Rate'))} note="Completed missions"/><Metric label="Unique drones" value={number(getKpi('Unique Drones'))} note="Across manufacturers"/><Metric label="Battery health" value={percent(getKpi('Average Battery Health'))} note="Average across records"/></div>
            <div className="two-col"><Panel title="Monthly revenue · latest 12 months"><p className="muted">₹ million · mission revenue, not audited MRR</p><RevenueChart rows={analytics.trends}/></Panel><Panel title="Success by manufacturer"><Bars items={analytics.manufacturers.map(m => ({ label: m.manufacturer, value: m.success_rate }))} format={percent} max={100}/></Panel></div>
            <div className="section-title"><h2>Collaboration workspace</h2><span>Illustrative companies and missions</span></div>
            <div className="metrics"><Metric label="Network partners" value={number(companies.length)} note="Specialist operators"/><Metric label="Combined partner fleet" value={number(companies.reduce((sum, c) => sum + c.fleetSize, 0))} note="Illustrative capacity"/><Metric label="Pending requests" value={number(requests.length)} note="Saved locally"/><Metric label="Active missions" value={number(missions.filter(m => m.status === 'In progress').length)} note="In progress"/></div>
            <section className="callout"><div><h2>Find the right operating partner</h2><p>Match mission requirements with sector expertise and available capabilities.</p></div><button className="primary" onClick={() => navigate('Partners')}>Explore partners →</button></section>
          </>}
          {tab === 'Partners' && <>
            <div className="toolbar"><input aria-label="Search companies" placeholder="Search companies, skills or locations…" value={search} onChange={e => setSearch(e.target.value)}/><select aria-label="Filter by sector" value={sector} onChange={e => setSector(e.target.value)}>{sectors.map(s => <option key={s}>{s}</option>)}</select></div>
            <p className="muted">{visibleCompanies.length} partners found · Sample company profiles</p>
            <div className="company-grid">{visibleCompanies.map(c => { const sent = requests.some(r => r.companyId === c.id); return <article className="panel company" key={c.id}><div className="company-top"><span className="avatar">{c.name.slice(0, 2).toUpperCase()}</span><div><h2>{c.name}</h2><small>{c.sector}</small></div></div><p>{c.description}</p><div className="company-facts"><span>{c.location}</span><strong>{c.fleetSize} drones</strong></div><div className="chips">{c.capabilities.map(cap => <span key={cap}>{cap}</span>)}</div><button className="outline" disabled={sent || busy} onClick={() => { setPartner(c); setMessage(''); }}>{sent ? 'Request saved' : 'Request collaboration →'}</button></article>; })}</div>
            {visibleCompanies.length === 0 && <div className="panel">No companies match your filters.</div>}
            {partner && <section className="panel request-form"><h2>Collaborate with {partner.name}</h2><form onSubmit={requestCollaboration}><label>Describe your collaboration requirements<textarea required maxLength={500} value={message} onChange={e => setMessage(e.target.value)} placeholder="Example: Looking for thermal inspection support in Gujarat…" /></label><div className="actions"><button className="primary" disabled={busy}>Save request</button><button type="button" className="outline" disabled={busy} onClick={() => setPartner(null)}>Cancel</button></div></form></section>}
            <Panel title="Saved collaboration requests">{requests.length === 0 ? <p className="muted">No requests yet. Select a company to get started.</p> : requests.map(r => <div className="request-row" key={r.id}><div><strong>{companyName(r.companyId)}</strong><p>{r.message}</p><small>Pending · {new Date(r.createdAt).toLocaleDateString('en-IN')}</small></div><button className="outline" disabled={busy} onClick={() => void mutate(() => api(`/requests/${r.id}`, 'DELETE'), 'Request withdrawn.')}>Withdraw</button></div>)}</Panel>
          </>}
          {tab === 'Missions' && <>
            <Panel title="Create mission"><form onSubmit={addMission} className="mission-form"><label>Mission name<input required maxLength={120} value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} placeholder="Aerial survey"/></label><label>Partner company<select required value={draft.companyId} onChange={e => setDraft({ ...draft, companyId: e.target.value })}><option value="">Select partner</option>{companies.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}</select></label><label>Location<input required maxLength={120} value={draft.location} onChange={e => setDraft({ ...draft, location: e.target.value })} placeholder="City or region"/></label><label>Scheduled date<input required type="date" value={draft.date} onChange={e => setDraft({ ...draft, date: e.target.value })}/></label><button className="primary" disabled={busy}>+ Create mission</button></form></Panel>
            <Panel title="Mission tracker"><div className="toolbar"><span className="muted">{visibleMissions.length} missions</span><select aria-label="Filter by mission status" value={missionFilter} onChange={e => setMissionFilter(e.target.value)}>{['All statuses', ...statuses].map(s => <option key={s}>{s}</option>)}</select></div><div className="table-scroll"><table><thead><tr><th>Mission</th><th>Partner</th><th>Location</th><th>Date</th><th>Status</th><th>Action</th></tr></thead><tbody>{visibleMissions.map(m => <tr key={m.id}><td><strong>{m.name}</strong></td><td>{companyName(m.companyId)}</td><td>{m.location}</td><td>{m.date}</td><td><select aria-label={`Status for ${m.name}`} className="status-select" disabled={busy} value={m.status} onChange={e => void mutate(() => api(`/missions/${m.id}`, 'PATCH', { status: e.target.value }), 'Mission status updated.')}>{statuses.map(s => <option key={s}>{s}</option>)}</select></td><td><button className="danger" disabled={busy} onClick={() => void deleteMission(m)}>Delete</button></td></tr>)}</tbody></table></div>{!visibleMissions.length && <p className="muted">No missions match this filter.</p>}</Panel>
          </>}
          {tab === 'Analytics' && <>
            <div className="metrics"><Metric label="Revenue" value={money(getKpi('Revenue'))} note="Historical mission revenue"/><Metric label="Gross margin" value={percent(getKpi('Gross Margin %'))} note="Historical gross margin"/><Metric label="Delay rate" value={percent(getKpi('Delay Rate'))} note="Historical missions"/><Metric label="Maintenance due" value={percent(getKpi('Maintenance Due Rate'))} note="Record-level rate"/></div>
            <Panel title="Revenue trend"><div className="toolbar"><span className="muted">₹ million · latest 12 months in selected period</span><select aria-label="Revenue year" value={year} onChange={e => setYear(e.target.value)}>{years.map(y => <option key={y}>{y}</option>)}</select></div><RevenueChart rows={trendRows}/></Panel>
            <div className="two-col"><Panel title="Revenue by industry"><Bars items={[...analytics.industries].sort((a,b) => b.revenue_inr-a.revenue_inr).map(r => ({ label: r.customer_industry, value: r.revenue_inr }))} format={money}/></Panel><Panel title="Failure and delay drivers"><Bars items={[...analytics.drivers].sort((a,b) => b.events-a.events).slice(0,8).map(r => ({ label: `${r.failure_reason} · ${r.mission_status}`, value: r.events }))} format={number}/></Panel></div>
            <Panel title="Manufacturer performance"><div className="table-scroll"><table><thead><tr><th>Manufacturer</th><th>Missions</th><th>Success rate</th><th>Battery health</th></tr></thead><tbody>{analytics.manufacturers.map(r => <tr key={r.manufacturer}><td><strong>{r.manufacturer}</strong></td><td>{number(r.missions)}</td><td>{percent(r.success_rate)}</td><td>{percent(r.avg_battery_health)}</td></tr>)}</tbody></table></div></Panel>
          </>}
        </>}
        
      </div>
    </main>
  </div>;
}
