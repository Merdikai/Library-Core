import type { CategoryStatDto, MonthlyCirculationDto } from '../types/library';

interface ChartsProps {
  monthly: MonthlyCirculationDto[];
  categories: CategoryStatDto[];
}

export function AnalyticsCharts({ monthly, categories }: ChartsProps) {
  const maxVal = Math.max(1, ...monthly.flatMap((m) => [m.borrowedCount, m.returnedCount]));
  const totalBooks = Math.max(1, categories.reduce((acc, c) => acc + c.bookCount, 0));

  return (
    <div className="grid-2">
      <section className="panel" aria-labelledby="chart-circulation-title">
        <div className="panel-header">
          <div>
            <h3 id="chart-circulation-title" style={{ fontSize: '0.98rem' }}>Circulation Velocity</h3>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              6-month borrow vs. return telemetry
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.85rem', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
            <span><span style={{ color: 'var(--accent-primary)' }}>●</span> Borrowed</span>
            <span><span style={{ color: 'var(--text-muted)' }}>●</span> Returned</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, monthly.length)}, 1fr)`, gap: '0.75rem', alignItems: 'end', height: 165, paddingTop: '0.75rem' }}>
          {monthly.map((m) => (
            <div key={m.month} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.45rem', height: '100%', justifyContent: 'flex-end' }}>
              <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end', height: '120px', width: '100%', justifyContent: 'center' }}>
                <div
                  title={`${m.borrowedCount} borrowed`}
                  style={{
                    width: '12px',
                    height: `${Math.max(6, (m.borrowedCount / maxVal) * 100)}%`,
                    background: 'var(--accent-primary)',
                    borderRadius: '3px 3px 0 0',
                  }}
                />
                <div
                  title={`${m.returnedCount} returned`}
                  style={{
                    width: '12px',
                    height: `${Math.max(6, (m.returnedCount / maxVal) * 100)}%`,
                    background: 'var(--text-muted)',
                    opacity: 0.45,
                    borderRadius: '3px 3px 0 0',
                  }}
                />
              </div>
              <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                {m.month.split(' ')[0]}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel" aria-labelledby="chart-categories-title">
        <div className="panel-header">
          <div>
            <h3 id="chart-categories-title" style={{ fontSize: '0.98rem' }}>Collection Breakdown</h3>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Volumes by knowledge domain
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          {categories.map((cat) => {
            const pct = Math.round((cat.bookCount / totalBooks) * 100);
            return (
              <div key={cat.categoryName} style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <span>{cat.categoryName}</span>
                  <span className="mono" style={{ color: 'var(--text-secondary)' }}>
                    {cat.bookCount} vols ({pct}%)
                  </span>
                </div>
                <div style={{ height: 5, borderRadius: 999, background: 'var(--bg-elevated)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: 'var(--accent-primary)',
                      opacity: 0.85,
                      borderRadius: 999,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
