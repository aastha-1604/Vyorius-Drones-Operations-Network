import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// These existing processed CSVs have simple comma-separated fields, no quoted commas.
// The raw telemetry CSV is not needed to launch the dashboard.
function readCsv(folder, filename) {
  const [header, ...lines] = readFileSync(join(folder, filename), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  const keys = header.split(',');
  return lines.filter(Boolean).map(line => {
    const values = line.split(',');
    if (values.length !== keys.length) throw new Error(`Unexpected CSV format in ${filename}`);
    return Object.fromEntries(keys.map((key, i) => [key, values[i] !== '' && Number.isFinite(Number(values[i])) ? Number(values[i]) : values[i]]));
  });
}
export function loadAnalytics(folder) {
  return {
    source: 'Original synthetic drone operations dataset (2021–2026)',
    kpis: readCsv(folder, 'kpi_summary.csv'),
    manufacturers: readCsv(folder, 'manufacturer_performance.csv'),
    industries: readCsv(folder, 'industry_performance.csv'),
    trends: readCsv(folder, 'monthly_trends.csv'),
    drivers: readCsv(folder, 'failure_delay_reasons.csv')
  };
}
