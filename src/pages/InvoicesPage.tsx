import { useState } from 'react'
import { billingApi } from '../api'
import { PageHeader } from '../components/ui/PageHeader'
import {
  ErrorBlock,
  LoadingBlock,
  Modal,
  StatusBadge,
} from '../components/ui/Feedback'
import { useAsyncData } from '../hooks/useAsyncData'
import {
  formatDate,
  formatDateTime,
  formatMoney,
  guestName,
  statusLabel,
} from '../utils/format'
import type { Invoice } from '../types'
import { useAuth } from '../context/AuthContext'

export function InvoicesPage() {
  const { user } = useAuth()
  const { data, loading, error } = useAsyncData(() => billingApi.invoices(), [])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const detail = useAsyncData(
    () => (selectedId ? billingApi.get(selectedId) : Promise.resolve(null)),
    [selectedId],
  )

  if (loading) return <LoadingBlock />
  if (error) return <ErrorBlock message={error} />

  const invoices = data || []
  const invoice = detail.data as Invoice | null

  return (
    <div className="page">
      <PageHeader
        title="Invoices"
        subtitle="Read-only folio documents generated at check-out."
      />

      <div className="panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Guest</th>
              <th>Room</th>
              <th>Issued</th>
              <th>Total</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <tr key={inv.id}>
                <td>
                  <strong>{inv.invoiceNumber}</strong>
                </td>
                <td>{inv.stay?.guest ? guestName(inv.stay.guest) : '—'}</td>
                <td>{inv.stay?.room?.number || '—'}</td>
                <td>{formatDateTime(inv.issuedAt)}</td>
                <td>{formatMoney(inv.grandTotal)}</td>
                <td>
                  <StatusBadge
                    status={inv.status}
                    className={
                      inv.status === 'paid'
                        ? 'status-available'
                        : 'status-confirmed'
                    }
                  />
                </td>
                <td>
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => setSelectedId(inv.id)}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {invoices.length === 0 ? (
          <p className="muted" style={{ padding: '1rem' }}>
            No invoices yet. Complete a check-out to generate one.
          </p>
        ) : null}
      </div>

      <Modal
        open={!!selectedId}
        title="Invoice"
        onClose={() => setSelectedId(null)}
        wide
      >
        {detail.loading ? <LoadingBlock label="Loading invoice…" /> : null}
        {detail.error ? <ErrorBlock message={detail.error} /> : null}
        {invoice ? (
          <article className="invoice-doc">
            <header className="invoice-doc-header">
              <div>
                <p className="invoice-doc-brand">
                  {user?.hotel?.name || 'Edarah Grand Hotel'}
                </p>
                <p className="muted">
                  {user?.hotel?.address || 'Front Office'}
                  {user?.hotel?.phone ? ` · ${user.hotel.phone}` : ''}
                </p>
              </div>
              <div className="invoice-doc-meta">
                <h2>{invoice.invoiceNumber}</h2>
                <StatusBadge
                  status={invoice.status}
                  className={
                    invoice.status === 'paid'
                      ? 'status-available'
                      : 'status-confirmed'
                  }
                />
              </div>
            </header>

            <section className="invoice-doc-grid">
              <div>
                <h3>Bill to</h3>
                <p>
                  <strong>
                    {invoice.stay?.guest
                      ? guestName(invoice.stay.guest)
                      : 'Guest'}
                  </strong>
                </p>
                {invoice.stay?.guest?.email ? (
                  <p className="muted">{invoice.stay.guest.email}</p>
                ) : null}
                {invoice.stay?.guest?.phone ? (
                  <p className="muted">{invoice.stay.guest.phone}</p>
                ) : null}
              </div>
              <div>
                <h3>Stay</h3>
                <p>
                  Room{' '}
                  <strong>{invoice.stay?.room?.number || '—'}</strong>
                  {invoice.stay?.room?.roomType?.name
                    ? ` · ${invoice.stay.room.roomType.name}`
                    : ''}
                </p>
                {invoice.stay?.reservation ? (
                  <p className="muted">
                    {formatDate(invoice.stay.reservation.checkInDate)} →{' '}
                    {formatDate(invoice.stay.reservation.checkOutDate)}
                  </p>
                ) : null}
                <p className="muted">
                  Issued {formatDateTime(invoice.issuedAt)}
                  {invoice.paidAt
                    ? ` · Paid ${formatDateTime(invoice.paidAt)}`
                    : ''}
                </p>
              </div>
            </section>

            <section className="invoice-doc-section">
              <h3>Charges</h3>
              <table className="invoice-doc-table">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Qty</th>
                    <th>Amount</th>
                    <th>Line total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Room stay</td>
                    <td>
                      <span className="status-badge status-default">room</span>
                    </td>
                    <td>1</td>
                    <td>{formatMoney(invoice.roomTotal)}</td>
                    <td>
                      <strong>{formatMoney(invoice.roomTotal)}</strong>
                    </td>
                  </tr>
                  {(invoice.stay?.charges || []).map((c) => (
                    <tr key={c.id}>
                      <td>{c.description}</td>
                      <td>
                        <span className="status-badge status-default">
                          {statusLabel(c.category)}
                        </span>
                      </td>
                      <td>{c.quantity}</td>
                      <td>{formatMoney(c.amount)}</td>
                      <td>
                        <strong>{formatMoney(c.amount * c.quantity)}</strong>
                      </td>
                    </tr>
                  ))}
                  {(invoice.stay?.charges || []).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="muted">
                        No extra charges on this stay.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </section>

            <section className="invoice-doc-totals">
              <div className="invoice-total-row">
                <span>Room total</span>
                <strong>{formatMoney(invoice.roomTotal)}</strong>
              </div>
              <div className="invoice-total-row">
                <span>Charges total</span>
                <strong>{formatMoney(invoice.chargesTotal)}</strong>
              </div>
              <div className="invoice-total-row">
                <span>Tax</span>
                <strong>{formatMoney(invoice.taxAmount)}</strong>
              </div>
              <div className="invoice-total-row grand">
                <span>Grand total</span>
                <strong>{formatMoney(invoice.grandTotal)}</strong>
              </div>
            </section>

            <footer className="invoice-doc-footer">
              <p>This invoice is read-only and cannot be edited.</p>
            </footer>
          </article>
        ) : null}
      </Modal>
    </div>
  )
}
