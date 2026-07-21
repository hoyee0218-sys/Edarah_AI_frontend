import { Link } from 'react-router-dom'
import { reportsApi } from '../api'
import { PageHeader } from '../components/ui/PageHeader'
import { ErrorBlock, LoadingBlock, StatusBadge } from '../components/ui/Feedback'
import { useAsyncData } from '../hooks/useAsyncData'
import {
  formatDate,
  formatMoney,
  guestName,
  reservationStatusClass,
} from '../utils/format'

export function DashboardPage() {
  const { data, loading, error } = useAsyncData(() => reportsApi.dashboard(), [])

  if (loading) return <LoadingBlock label="Loading dashboard…" />
  if (error) return <ErrorBlock message={error} />
  if (!data) return null

  const { stats, arrivals, departures, recentInvoices } = data

  return (
    <div className="page">
      <PageHeader
        title="Dashboard"
        subtitle="Today’s arrivals, departures, occupancy, and revenue."
      />

      <section className="stat-grid">
        <article className="stat-tile">
          <p className="stat-label">Arrivals</p>
          <p className="stat-value">{stats.arrivalsCount}</p>
        </article>
        <article className="stat-tile">
          <p className="stat-label">Departures</p>
          <p className="stat-value">{stats.departuresCount}</p>
        </article>
        <article className="stat-tile">
          <p className="stat-label">Occupancy</p>
          <p className="stat-value">{stats.occupancyRate}%</p>
          <p className="stat-meta">
            {stats.occupiedRooms}/{stats.totalRooms} rooms
          </p>
        </article>
        <article className="stat-tile accent">
          <p className="stat-label">Revenue today</p>
          <p className="stat-value">{formatMoney(stats.todayRevenue)}</p>
          <p className="stat-meta">{stats.inHouse} in-house</p>
        </article>
      </section>

      <section className="split-grid">
        <div className="panel">
          <div className="panel-head">
            <h2>Arrivals</h2>
            <Link to="/check-in">Check in →</Link>
          </div>
          {arrivals.length === 0 ? (
            <p className="muted">No arrivals scheduled today.</p>
          ) : (
            <ul className="list-rows">
              {arrivals.map((r) => (
                <li key={r.id}>
                  <div>
                    <strong>{guestName(r.guest)}</strong>
                    <span>{r.roomType.name}</span>
                  </div>
                  <StatusBadge
                    status={r.status}
                    className={reservationStatusClass(r.status)}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Departures</h2>
            <Link to="/stays">Manage stays →</Link>
          </div>
          {departures.length === 0 ? (
            <p className="muted">No departures due today.</p>
          ) : (
            <ul className="list-rows">
              {departures.map((s) => (
                <li key={s.id}>
                  <div>
                    <strong>{guestName(s.guest)}</strong>
                    <span>Room {s.room.number}</span>
                  </div>
                  <span className="muted">{formatDate(s.reservation.checkOutDate)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Recent invoices</h2>
          <Link to="/invoices">Invoices →</Link>
        </div>
        {recentInvoices.length === 0 ? (
          <p className="muted">No invoices yet.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Guest</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentInvoices.map((inv) => (
                <tr key={inv.id}>
                  <td>{inv.invoiceNumber}</td>
                  <td>
                    {inv.stay?.guest ? guestName(inv.stay.guest) : '—'}
                  </td>
                  <td>{formatMoney(inv.grandTotal)}</td>
                  <td>
                    <StatusBadge status={inv.status} className="status-confirmed" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
