import { reportsApi } from '../api'
import { PageHeader } from '../components/ui/PageHeader'
import { ErrorBlock, LoadingBlock } from '../components/ui/Feedback'
import { useAsyncData } from '../hooks/useAsyncData'
import { formatMoney, statusLabel } from '../utils/format'

export function ReportsPage() {
  const occupancy = useAsyncData(() => reportsApi.occupancy(), [])
  const revenue = useAsyncData(() => reportsApi.revenue(), [])

  if (occupancy.loading || revenue.loading) return <LoadingBlock />
  if (occupancy.error) return <ErrorBlock message={occupancy.error} />
  if (revenue.error) return <ErrorBlock message={revenue.error} />

  const byStatus = occupancy.data?.byStatus || {}
  const byType = occupancy.data?.byType || []
  const totals = revenue.data?.totals

  return (
    <div className="page">
      <PageHeader
        title="Reports"
        subtitle="Occupancy by status and room type, plus revenue totals."
      />

      <section className="stat-grid">
        <article className="stat-tile">
          <p className="stat-label">Invoices</p>
          <p className="stat-value">{revenue.data?.count || 0}</p>
        </article>
        <article className="stat-tile">
          <p className="stat-label">Room revenue</p>
          <p className="stat-value">{formatMoney(totals?.roomTotal || 0)}</p>
        </article>
        <article className="stat-tile">
          <p className="stat-label">Extra charges</p>
          <p className="stat-value">{formatMoney(totals?.chargesTotal || 0)}</p>
        </article>
        <article className="stat-tile accent">
          <p className="stat-label">Grand total</p>
          <p className="stat-value">{formatMoney(totals?.grandTotal || 0)}</p>
          <p className="stat-meta">Paid {formatMoney(totals?.paidTotal || 0)}</p>
        </article>
      </section>

      <section className="split-grid">
        <div className="panel">
          <div className="panel-head">
            <h2>Rooms by status</h2>
          </div>
          <ul className="list-rows">
            {Object.entries(byStatus).map(([status, count]) => (
              <li key={status}>
                <span>{statusLabel(status)}</span>
                <strong>{count}</strong>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Occupancy by type</h2>
          </div>
          <ul className="list-rows">
            {byType.map((t) => (
              <li key={t.name}>
                <span>{t.name}</span>
                <strong>
                  {t.occupied}/{t.total}
                </strong>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
