import { roomsApi } from '../api'
import { PageHeader } from '../components/ui/PageHeader'
import {
  ErrorBlock,
  LoadingBlock,
  StatusBadge,
} from '../components/ui/Feedback'
import { useAsyncData } from '../hooks/useAsyncData'
import { roomStatusClass } from '../utils/format'

export function HousekeepingPage() {
  const { data, loading, error, reload } = useAsyncData(() => roomsApi.list(), [])

  async function setStatus(id: string, status: string) {
    await roomsApi.updateStatus(id, status)
    await reload()
  }

  if (loading) return <LoadingBlock />
  if (error) return <ErrorBlock message={error} />

  const rooms = (data || []).filter((r) =>
    ['dirty', 'cleaning', 'available', 'maintenance'].includes(r.status),
  )

  return (
    <div className="page">
      <PageHeader
        title="Housekeeping"
        subtitle="Mark rooms dirty, cleaning, or ready for the next guest."
      />

      <div className="room-grid">
        {rooms.map((room) => (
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
            <div className="room-actions">
              <button
                type="button"
                className="btn tiny"
                onClick={() => setStatus(room.id, 'dirty')}
              >
                Dirty
              </button>
              <button
                type="button"
                className="btn tiny"
                onClick={() => setStatus(room.id, 'cleaning')}
              >
                Cleaning
              </button>
              <button
                type="button"
                className="btn tiny primary"
                onClick={() => setStatus(room.id, 'available')}
              >
                Clean / Ready
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
