import { useState, type FormEvent } from 'react'
import { staysApi } from '../api'
import { PageHeader } from '../components/ui/PageHeader'
import {
  EmptyState,
  ErrorBlock,
  LoadingBlock,
  Modal,
  StatusBadge,
} from '../components/ui/Feedback'
import { useAsyncData } from '../hooks/useAsyncData'
import {
  formatDateTime,
  formatMoney,
  guestName,
} from '../utils/format'
import type { Stay } from '../types'

export function StaysPage() {
  const { data, loading, error, reload } = useAsyncData(
    () => staysApi.list('active'),
    [],
  )
  const [selected, setSelected] = useState<Stay | null>(null)
  const [notes, setNotes] = useState('')
  const [charge, setCharge] = useState({
    description: '',
    category: 'other',
    amount: 0,
    quantity: 1,
  })
  const [bill, setBill] = useState<Awaited<ReturnType<typeof staysApi.bill>> | null>(
    null,
  )
  const [message, setMessage] = useState('')

  async function openStay(stay: Stay) {
    const full = await staysApi.get(stay.id)
    setSelected(full)
    setNotes(full.notes || '')
    setBill(await staysApi.bill(stay.id))
    setMessage('')
  }

  async function saveNotes() {
    if (!selected) return
    await staysApi.updateNotes(selected.id, notes)
    setMessage('Notes updated')
    await reload()
  }

  async function addCharge(e: FormEvent) {
    e.preventDefault()
    if (!selected) return
    await staysApi.addCharge(selected.id, charge)
    setCharge({ description: '', category: 'other', amount: 0, quantity: 1 })
    await openStay(selected)
    await reload()
    setMessage('Charge added')
  }

  async function doCheckout() {
    if (!selected) return
    if (!confirm('Complete stay and generate invoice?')) return
    const result = await staysApi.checkOut(selected.id)
    setMessage(`Checked out. Invoice ${result.invoice.invoiceNumber}`)
    setSelected(null)
    await reload()
  }

  if (loading) return <LoadingBlock />
  if (error) return <ErrorBlock message={error} />

  const stays = data || []

  return (
    <div className="page">
      <PageHeader
        title="Stay"
        subtitle="View in-house guests, add charges, and update notes."
      />

      {stays.length === 0 ? (
        <EmptyState title="No active stays" description="Check a guest in to begin." />
      ) : (
        <div className="panel">
          <table className="data-table">
            <thead>
              <tr>
                <th>Guest</th>
                <th>Room</th>
                <th>Checked in</th>
                <th>Charges</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {stays.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>{guestName(s.guest)}</strong>
                  </td>
                  <td>
                    {s.room.number} · {s.room.roomType.name}
                  </td>
                  <td>{formatDateTime(s.checkedInAt)}</td>
                  <td>{s.charges?.length || 0}</td>
                  <td>
                    <button
                      type="button"
                      className="btn primary"
                      onClick={() => openStay(s)}
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={!!selected}
        title={selected ? `Stay · ${guestName(selected.guest)}` : ''}
        onClose={() => setSelected(null)}
        wide
      >
        {selected ? (
          <div className="stay-modal">
            <div className="stay-meta">
              <p>
                Room <strong>{selected.room.number}</strong> ·{' '}
                {selected.room.roomType.name}
              </p>
              <StatusBadge status={selected.status} className="status-occupied" />
            </div>

            <label>
              Notes
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>
            <button type="button" className="btn" onClick={saveNotes}>
              Update notes
            </button>

            <h3>Add charge</h3>
            <form className="form-grid" onSubmit={addCharge}>
              <label>
                Description
                <input
                  required
                  value={charge.description}
                  onChange={(e) =>
                    setCharge({ ...charge, description: e.target.value })
                  }
                />
              </label>
              <label>
                Category
                <select
                  value={charge.category}
                  onChange={(e) =>
                    setCharge({ ...charge, category: e.target.value })
                  }
                >
                  <option value="minibar">Minibar</option>
                  <option value="restaurant">Restaurant</option>
                  <option value="laundry">Laundry</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <label>
                Amount
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={charge.amount}
                  onChange={(e) =>
                    setCharge({ ...charge, amount: Number(e.target.value) })
                  }
                />
              </label>
              <label>
                Qty
                <input
                  type="number"
                  min={1}
                  value={charge.quantity}
                  onChange={(e) =>
                    setCharge({ ...charge, quantity: Number(e.target.value) })
                  }
                />
              </label>
              <div className="form-actions full">
                <button type="submit" className="btn">
                  Add charge
                </button>
              </div>
            </form>

            <h3>Current bill preview</h3>
            {bill ? (
              <div className="bill-box">
                <p>
                  Room ({bill.nights} nights × {formatMoney(bill.roomRate)}):{' '}
                  <strong>{formatMoney(bill.roomTotal)}</strong>
                </p>
                <p>
                  Extra charges: <strong>{formatMoney(bill.chargesTotal)}</strong>
                </p>
                <p>
                  Tax: <strong>{formatMoney(bill.taxAmount)}</strong>
                </p>
                <p className="bill-total">
                  Total: <strong>{formatMoney(bill.grandTotal)}</strong>
                </p>
              </div>
            ) : null}

            {selected.charges.length > 0 ? (
              <ul className="list-rows compact">
                {selected.charges.map((c) => (
                  <li key={c.id}>
                    <span>
                      {c.description} × {c.quantity}
                    </span>
                    <span>{formatMoney(c.amount * c.quantity)}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {message ? <p className="success-text">{message}</p> : null}

            <div className="form-actions">
              <button type="button" className="btn primary" onClick={doCheckout}>
                Check out & invoice
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
