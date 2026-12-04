// Small native HTML/SVG charts; no chart library to learn.
export function Bars({ items, format, max }: { items: { label: string; value: number }[]; format: (n: number) => string; max?: number }) {
  const ceiling = max ?? Math.max(1, ...items.map(item => item.value));
  return <div className="bars">{items.map(item => <div className="bar-row" key={item.label}>
    <div className="bar-label"><span>{item.label}</span><strong>{format(item.value)}</strong></div>
    <div className="bar-track"><div style={{ width: `${Math.min(100, item.value / ceiling * 100)}%` }} /></div>
  </div>)}</div>;
}
export function RevenueChart({ rows }: { rows: { month: string; revenue_inr: number }[] }) {
  const recent = rows.slice(-12);
  const max = Math.max(1, ...recent.map(row => row.revenue_inr));
  return <div className="revenue-chart" aria-label="Monthly revenue chart">
    {recent.map(row => <div className="column" key={row.month}>
      <span className="column-value">{(row.revenue_inr / 1000000).toFixed(1)}</span>
      <div className="column-track"><div title={`${row.month}: ₹${row.revenue_inr.toLocaleString('en-IN')}`} style={{ height: `${row.revenue_inr / max * 100}%` }} /></div>
      <span className="column-label">{row.month.slice(2)}</span>
    </div>)}
  </div>;
}
