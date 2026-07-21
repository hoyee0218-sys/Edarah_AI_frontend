import { useState, type FormEvent } from 'react'
import { guestsApi, reservationsApi, roomsApi } from '../api'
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
  guestName,
  reservationStatusClass,
  toInputDate,
} from '../utils/format'
import type { Reservation } from '../types'

export function ReservationsPage() {
  const { data, loading, error, reload } = useAsyncData(
    () => reservationsApi.list(),
    [],
  )
  const guests = useAsyncData(() => guestsApi.list(), [])
  const types = useAsyncData(() => roomsApi.types(), [])

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Reservation | null>(null)
  const [form, setForm] = useState({
    guestId: '',
    roomTypeId: '',
    checkInDate: toInputDate(),
    checkOutDate: toInputDate(new Date(Date.now() + 86400000)),
    adults: 1,
    children: 0,
    notes: '',
  })
  const [editDates, setEditDates] = useState({
    checkInDate: '',
    checkOutDate: '',
  })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  function canEditDates(status: string) {
    return status === 'confirmed' || status === 'checked_in'
  }

  function openCreate() {
    setForm({
      guestId: '',
      roomTypeId: '',
      checkInDate: toInputDate(),
      checkOutDate: toInputDate(new Date(Date.now() + 86400000)),
      adults: 1,
      children: 0,
      notes: '',
    })
    setFormError('')
    setOpen(true)
  }

  function openEditDates(reservation: Reservation) {
    setEditing(reservation)
    setEditDates({
      checkInDate: toInputDate(reservation.checkInDate),
      checkOutDate: toInputDate(reservation.checkOutDate),
    })
    setFormError('')
  }

  async function onCreate(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      await reservationsApi.create(form)
      setOpen(false)
      await reload()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed')
    } finally {
      setSaving(false)
    }
  }

  async function onSaveDates(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    setSaving(true)
    setFormError('')
    try {
      const payload: Record<string, string> = {
        checkOutDate: editDates.checkOutDate,
      }
      if (editing.status === 'confirmed') {
        payload.checkInDate = editDates.checkInDate
      }
      await reservationsApi.update(editing.id, payload)
      setEditing(null)
      await reload()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed')
    } finally {
      setSaving(false)
    }
  }

  async function cancel(id: string) {
    if (!confirm('Cancel this reservation?')) return
    await reservationsApi.cancel(id)
    await reload()
  }

  if (loading) return <LoadingBlock />
  if (error) return <ErrorBlock message={error} />

  return (
    <div className="page">
      <PageHeader
        title="Reservations"
        subtitle="Check availability, create, edit dates, and cancel bookings."
        actions={
          <button type="button" className="btn primary" onClick={openCreate}>
            New reservation
          </button>
        }
      />

      <div className="panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>Guest</th>
              <th>Room type</th>
              <th>Dates</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {(data || []).map((r) => (
              <tr key={r.id}>
                <td>
                  <strong>{guestName(r.guest)}</strong>
                </td>
                <td>{r.roomType.name}</td>
                <td>
                  {formatDate(r.checkInDate)} → {formatDate(r.checkOutDate)}
                </td>
                <td>
                  <StatusBadge
                    status={r.status}
                    className={reservationStatusClass(r.status)}
                  />
                </td>
                <td>
                  <div className="room-actions">
                    {canEditDates(r.status) ? (
                      <button
                        type="button"
                        className="btn ghost"
                        onClick={() => openEditDates(r)}
                      >
                        Edit dates
                      </button>
                    ) : null}
                    {r.status === 'confirmed' ? (
                      <button
                        type="button"
                        className="btn ghost"
                        onClick={() => cancel(r.id)}
                      >
                        Cancel
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} title="Create reservation" onClose={() => setOpen(false)} wide>
        <form className="form-grid" onSubmit={onCreate}>
          <label>
            Guest
            <select
              required
              value={form.guestId}
              onChange={(e) => setForm({ ...form, guestId: e.target.value })}
            >
              <option value="">Select guest</option>
              {(guests.data || []).map((g) => (
                <option key={g.id} value={g.id}>
                  {guestName(g)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Room type
            <select
              required
              value={form.roomTypeId}
              onChange={(e) => setForm({ ...form, roomTypeId: e.target.value })}
            >
              <option value="">Select type</option>
              {(types.data || []).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Check-in
            <input
              type="date"
              required
              value={form.checkInDate}
              onChange={(e) => setForm({ ...form, checkInDate: e.target.value })}
            />
          </label>
          <label>
            Check-out
            <input
              type="date"
              required
              value={form.checkOutDate}
              onChange={(e) => setForm({ ...form, checkOutDate: e.target.value })}
            />
          </label>
          <label>
            Adults
            <input
              type="number"
              min={1}
              value={form.adults}
              onChange={(e) =>
                setForm({ ...form, adults: Number(e.target.value) })
              }
            />
          </label>
          <label>
            Children
            <input
              type="number"
              min={0}
              value={form.children}
              onChange={(e) =>
                setForm({ ...form, children: Number(e.target.value) })
              }
            />
          </label>
          <label className="full">
            Notes
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </label>
          {formError ? <p className="form-error full">{formError}</p> : null}
          <div className="form-actions full">
            <button type="button" className="btn" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn primary" disabled={saving}>
              {saving ? 'Creating…' : 'Create reservation'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!editing}
        title={
          editing
            ? `Edit dates · ${guestName(editing.guest)}`
            : 'Edit dates'
        }
        onClose={() => setEditing(null)}
      >
        {editing ? (
          <form className="form-grid" onSubmit={onSaveDates}>
            <p className="full muted">
              Status: <strong>{editing.status.replace(/_/g, ' ')}</strong>
              {editing.status === 'checked_in'
                ? ' — only check-out can be changed.'
                : ' — check-in and check-out can be changed.'}
            </p>
            <label>
              Check-in
              <input
                type="date"
                required
                value={editDates.checkInDate}
                disabled={editing.status !== 'confirmed'}
                onChange={(e) =>
                  setEditDates({ ...editDates, checkInDate: e.target.value })
                }
              />
            </label>
            <label>
              Check-out
              <input
                type="date"
                required
                value={editDates.checkOutDate}
                onChange={(e) =>
                  setEditDates({ ...editDates, checkOutDate: e.target.value })
                }
              />
            </label>
            {formError ? <p className="form-error full">{formError}</p> : null}
            <div className="form-actions full">
              <button
                type="button"
                className="btn"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save dates'}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>
    </div>
  )
}
