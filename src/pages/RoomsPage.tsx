import { useState, type FormEvent } from 'react'
import { roomsApi } from '../api'
import { PageHeader } from '../components/ui/PageHeader'
import {
  ErrorBlock,
  LoadingBlock,
  Modal,
  StatusBadge,
} from '../components/ui/Feedback'
import { useAsyncData } from '../hooks/useAsyncData'
import { formatMoney, roomStatusClass, statusLabel } from '../utils/format'
import type { Room, RoomType } from '../types'

type ConfirmTarget =
  | { kind: 'room'; item: Room }
  | { kind: 'type'; item: RoomType & { _count?: { rooms: number } } }

export function RoomsPage() {
  const { data, loading, error, reload } = useAsyncData(() => roomsApi.list(), [])
  const types = useAsyncData(() => roomsApi.types(), [])

  const [typeOpen, setTypeOpen] = useState(false)
  const [roomOpen, setRoomOpen] = useState(false)
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget | null>(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [deleteError, setDeleteError] = useState('')

  const [typeForm, setTypeForm] = useState({
    name: '',
    description: '',
    basePrice: 100,
    capacity: 2,
    amenities: '',
  })

  const [roomForm, setRoomForm] = useState({
    number: '',
    roomTypeId: '',
    floor: 1,
    notes: '',
  })

  async function setStatus(id: string, status: string) {
    await roomsApi.updateStatus(id, status)
    await reload()
  }

  async function onCreateType(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      const amenities = typeForm.amenities
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean)
      await roomsApi.createType({
        name: typeForm.name,
        description: typeForm.description || undefined,
        basePrice: Number(typeForm.basePrice),
        capacity: Number(typeForm.capacity),
        amenities: amenities.length ? amenities : undefined,
      })
      setTypeOpen(false)
      setTypeForm({
        name: '',
        description: '',
        basePrice: 100,
        capacity: 2,
        amenities: '',
      })
      await types.reload()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed')
    } finally {
      setSaving(false)
    }
  }

  async function onCreateRoom(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      await roomsApi.create({
        number: roomForm.number,
        roomTypeId: roomForm.roomTypeId,
        floor: Number(roomForm.floor),
        notes: roomForm.notes || undefined,
      })
      setRoomOpen(false)
      setRoomForm({ number: '', roomTypeId: '', floor: 1, notes: '' })
      await reload()
      await types.reload()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed')
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!confirmTarget) return
    setSaving(true)
    setDeleteError('')
    try {
      if (confirmTarget.kind === 'room') {
        await roomsApi.remove(confirmTarget.item.id)
        await reload()
        await types.reload()
      } else {
        await roomsApi.removeType(confirmTarget.item.id)
        await types.reload()
      }
      setConfirmTarget(null)
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Delete failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingBlock />
  if (error) return <ErrorBlock message={error} />

  const rooms = data || []
  const roomTypes = (types.data || []) as Array<
    RoomType & { _count?: { rooms: number } }
  >

  const confirmTitle =
    confirmTarget?.kind === 'room'
      ? `Delete room ${confirmTarget.item.number}?`
      : confirmTarget?.kind === 'type'
        ? `Delete room type “${confirmTarget.item.name}”?`
        : 'Confirm delete'

  const confirmMessage =
    confirmTarget?.kind === 'room'
      ? 'This room will be removed from inventory. This cannot be undone.'
      : confirmTarget?.kind === 'type'
        ? 'This room type will be removed. Delete all rooms of this type first.'
        : ''

  return (
    <div className="page">
      <PageHeader
        title="Rooms"
        subtitle="Add room types and rooms, then manage live status."
        actions={
          <div className="page-actions">
            <button
              type="button"
              className="btn"
              onClick={() => {
                setFormError('')
                setTypeOpen(true)
              }}
            >
              Add room type
            </button>
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                setFormError('')
                setRoomForm({
                  number: '',
                  roomTypeId: roomTypes[0]?.id || '',
                  floor: 1,
                  notes: '',
                })
                setRoomOpen(true)
              }}
            >
              Add room
            </button>
          </div>
        }
      />

      <section className="chip-row">
        {roomTypes.length === 0 ? (
          <p className="muted">No room types yet. Add one to start creating rooms.</p>
        ) : (
          roomTypes.map((t) => (
            <div key={t.id} className="info-chip">
              <strong>{t.name}</strong>
              <span>
                {formatMoney(t.basePrice)} / night · capacity {t.capacity}
                {t._count ? ` · ${t._count.rooms} rooms` : ''}
              </span>
              <button
                type="button"
                className="btn tiny"
                onClick={() => {
                  setDeleteError('')
                  setConfirmTarget({ kind: 'type', item: t })
                }}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </section>

      <div className="room-grid">
        {rooms.length === 0 ? (
          <p className="muted">No rooms yet. Add a room after creating a room type.</p>
        ) : (
          rooms.map((room) => (
            <article
              key={room.id}
              className={`room-card ${roomStatusClass(room.status)}`}
            >
              <div className="room-card-top">
                <h3>{room.number}</h3>
                <StatusBadge
                  status={room.status}
                  className={roomStatusClass(room.status)}
                />
              </div>
              <p className="muted">
                Floor {room.floor} · {room.roomType.name}
              </p>
              <p className="room-price">
                {formatMoney(room.roomType.basePrice)}
              </p>
              <div className="room-actions">
                {['available', 'dirty', 'cleaning', 'maintenance'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`btn tiny${room.status === s ? ' primary' : ''}`}
                    onClick={() => setStatus(room.id, s)}
                    disabled={room.status === 'occupied' && s !== 'occupied'}
                  >
                    {statusLabel(s)}
                  </button>
                ))}
                <button
                  type="button"
                  className="btn tiny"
                  disabled={room.status === 'occupied'}
                  onClick={() => {
                    setDeleteError('')
                    setConfirmTarget({ kind: 'room', item: room })
                  }}
                >
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      <Modal
        open={typeOpen}
        title="Add room type"
        onClose={() => setTypeOpen(false)}
      >
        <form className="form-grid" onSubmit={onCreateType}>
          <label>
            Name
            <input
              required
              value={typeForm.name}
              onChange={(e) => setTypeForm({ ...typeForm, name: e.target.value })}
              placeholder="e.g. Deluxe King"
            />
          </label>
          <label>
            Base price / night
            <input
              type="number"
              min={0}
              step="0.01"
              required
              value={typeForm.basePrice}
              onChange={(e) =>
                setTypeForm({ ...typeForm, basePrice: Number(e.target.value) })
              }
            />
          </label>
          <label>
            Capacity
            <input
              type="number"
              min={1}
              required
              value={typeForm.capacity}
              onChange={(e) =>
                setTypeForm({ ...typeForm, capacity: Number(e.target.value) })
              }
            />
          </label>
          <label>
            Amenities
            <input
              value={typeForm.amenities}
              onChange={(e) =>
                setTypeForm({ ...typeForm, amenities: e.target.value })
              }
              placeholder="WiFi, AC, TV"
            />
          </label>
          <label className="full">
            Description
            <textarea
              rows={2}
              value={typeForm.description}
              onChange={(e) =>
                setTypeForm({ ...typeForm, description: e.target.value })
              }
            />
          </label>
          {formError ? <p className="form-error full">{formError}</p> : null}
          <div className="form-actions full">
            <button type="button" className="btn" onClick={() => setTypeOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn primary" disabled={saving}>
              {saving ? 'Saving…' : 'Create room type'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={roomOpen} title="Add room" onClose={() => setRoomOpen(false)}>
        <form className="form-grid" onSubmit={onCreateRoom}>
          <label>
            Room number
            <input
              required
              value={roomForm.number}
              onChange={(e) =>
                setRoomForm({ ...roomForm, number: e.target.value })
              }
              placeholder="e.g. 204"
            />
          </label>
          <label>
            Floor
            <input
              type="number"
              min={0}
              required
              value={roomForm.floor}
              onChange={(e) =>
                setRoomForm({ ...roomForm, floor: Number(e.target.value) })
              }
            />
          </label>
          <label className="full">
            Room type
            <select
              required
              value={roomForm.roomTypeId}
              onChange={(e) =>
                setRoomForm({ ...roomForm, roomTypeId: e.target.value })
              }
            >
              <option value="">Select type</option>
              {roomTypes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({formatMoney(t.basePrice)}/night)
                </option>
              ))}
            </select>
          </label>
          <label className="full">
            Notes
            <textarea
              rows={2}
              value={roomForm.notes}
              onChange={(e) =>
                setRoomForm({ ...roomForm, notes: e.target.value })
              }
            />
          </label>
          {formError ? <p className="form-error full">{formError}</p> : null}
          <div className="form-actions full">
            <button type="button" className="btn" onClick={() => setRoomOpen(false)}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn primary"
              disabled={saving || roomTypes.length === 0}
            >
              {saving ? 'Saving…' : 'Create room'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!confirmTarget}
        title={confirmTitle}
        onClose={() => setConfirmTarget(null)}
      >
        <div className="form-grid">
          <p className="full">{confirmMessage}</p>
          {deleteError ? <p className="form-error full">{deleteError}</p> : null}
          <div className="form-actions full">
            <button
              type="button"
              className="btn"
              onClick={() => setConfirmTarget(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn primary"
              disabled={saving}
              onClick={confirmDelete}
            >
              {saving ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
