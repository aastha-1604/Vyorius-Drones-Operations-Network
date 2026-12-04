export interface Company {
  id: number; name: string; sector: string; location: string;
  fleetSize: number; description: string; capabilities: string[];
}
export type MissionStatus = 'Planned' | 'In progress' | 'Completed' | 'Cancelled';
export interface Mission { id: string; name: string; companyId: number; location: string; date: string; status: MissionStatus }
export interface CollaborationRequest { id: string; companyId: number; message: string; status: 'Pending'; createdAt: string }
export interface Workspace { companies: Company[]; requests: CollaborationRequest[]; missions: Mission[] }
export interface Analytics {
  source: string;
  kpis: { kpi: string; value: number; unit: string }[];
  manufacturers: { manufacturer: string; missions: number; success_rate: number; avg_battery_health: number }[];
  industries: { customer_industry: string; missions: number; success_rate: number; revenue_inr: number; gross_margin_pct: number }[];
  trends: { month: string; missions: number; revenue_inr: number; success_rate: number }[];
  drivers: { mission_status: string; failure_reason: string; events: number }[];
}
