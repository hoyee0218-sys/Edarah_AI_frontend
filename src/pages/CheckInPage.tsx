import { useMemo, useState } from 'react'
import { reservationsApi, roomsApi, staysApi } from '../api'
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
  formatDate,
  guestName,
  reservationStatusClass,
} from '../utils/format'
import type { Reservation } from '../types'

export function CheckInPage() {
  const { data, loading, error, reload } = useAsyncData(
    () => reservationsApi.list({ status: 'confirmed' }),
    [],
  )
  const rooms = useAsyncData(() => roomsApi.list(), [])

  const [selected, setSelected] = useState<Reservation | null>(null)
  const [roomId, setRoomId] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const availableRooms = useMemo(() => {
    if (!selected || !rooms.data) return []
    return rooms.data.filter(
      (r) =>
        r.roomTypeId === selected.roomTypeId &&
        ['available', 'dirty', 'cleaning'].includes(r.status),
    )
  }, [selected, rooms.data])

  async function confirmCheckIn() {
    if (!selected || !roomId) return
    setSaving(true)
    setFormError('')
    try {
      await staysApi.checkIn({
        reservationId: selected.id,
        roomId,
        notes,
      })
      setSelected(null)
      setRoomId('')
      setNotes('')
      await reload()
      await rooms.reload()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Check-in failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingBlock />
  if (error) return <ErrorBlock message={error} />

  const arrivals = data || []

  return (
    <div className="page">
      <PageHeader
        title="Check In"
        subtitle="Assign a room, start the stay, and update room status."
      />

      {arrivals.length === 0 ? (
        <EmptyState
          title="No confirmed arrivals"
          description="Create a reservation first, then check the guest in here."
        />
      ) : (
        <div className="panel">
          <table className="data-table">
            <thead>
              <tr>
                <th>Guest</th>
                <th>Room type</th>
                <th>Stay dates</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {arrivals.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong>{guestName(r.guest)}</strong>
                    {r.notes ? <div className="muted">{r.notes}</div> : null}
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
                    <button
                      type="button"
                      className="btn primary"
                      onClick={() => {
                        setSelected(r)
                        setRoomId('')
                        setNotes('')
                        setFormError('')
                      }}
                    >
                      Assign room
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
        title={`Check in · ${selected ? guestName(selected.guest) : ''}`}
        onClose={() => setSelected(null)}
      >
        <div className="form-grid">
          <p className="full muted">
            {selected?.roomType.name} · {selected ? formatDate(selected.checkInDate) : ''}{' '}
            → {selected ? formatDate(selected.checkOutDate) : ''}
          </p>
          <label className="full">
            Assign room
            <select
              required
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
            >
              <option value="">Select available room</option>
              {availableRooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.number} (Floor {r.floor}) — {r.status}
                </option>
              ))}
            </select>
          </label>
          <label className="full">
            Stay notes
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          {formError ? <p className="form-error full">{formError}</p> : null}
          <div className="form-actions full">
            <button type="button" className="btn" onClick={() => setSelected(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn primary"
              disabled={!roomId || saving}
              onClick={confirmCheckIn}
            >
              {saving ? 'Checking in…' : 'Start stay'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
