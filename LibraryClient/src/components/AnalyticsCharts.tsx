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
            <h3 id="chart-circulation-title">Circulation Velocity</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              6-month borrow vs. return telemetry
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.75rem' }}>
            <span style={{ color: 'var(--accent-cyan)' }}>● Borrowed</span>
            <span style={{ color: 'var(--accent-amber)' }}>● Returned</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, monthly.length)}, 1fr)`, gap: '0.75rem', alignItems: 'end', height: 180, paddingTop: '1rem' }}>
          {monthly.map((m) => (
            <div key={m.month} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.45rem', height: '100%', justifyContent: 'flex-end' }}>
              <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end', height: '130px', width: '100%', justifyContent: 'center' }}>
                <div
                  title={`${m.borrowedCount} borrowed`}
                  style={{
                    width: '14px',
                    height: `${Math.max(8, (m.borrowedCount / maxVal) * 100)}%`,
                    background: 'var(--accent-cyan)',
                    borderRadius: '4px 4px 0 0',
                  }}
                />
                <div
                  title={`${m.returnedCount} returned`}
                  style={{
                    width: '14px',
                    height: `${Math.max(8, (m.returnedCount / maxVal) * 100)}%`,
                    background: 'var(--accent-amber)',
                    borderRadius: '4px 4px 0 0',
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
            <h3 id="chart-categories-title">Collection Architecture</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Distribution across knowledge domains
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {categories.map((cat) => {
            const pct = Math.round((cat.bookCount / totalBooks) * 100);
            return (
              <div key={cat.categoryName} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                  <span>{cat.categoryName}</span>
                  <span className="mono" style={{ color: 'var(--text-secondary)' }}>
                    {cat.bookCount} vols ({pct}%)
                  </span>
                </div>
                <div style={{ height: 7, borderRadius: 999, background: 'var(--bg-elevated)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: cat.accentColor || 'var(--accent-cyan)',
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
