import { useMemo, useState, type FormEvent } from 'react'
import { guestsApi } from '../api'
import { PageHeader } from '../components/ui/PageHeader'
import {
  EmptyState,
  ErrorBlock,
  LoadingBlock,
  Modal,
} from '../components/ui/Feedback'
import { useAsyncData } from '../hooks/useAsyncData'
import { guestName } from '../utils/format'
import type { Guest } from '../types'

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  nationality: '',
  idDocument: '',
  notes: '',
}

export function GuestsPage() {
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const { data, loading, error, reload } = useAsyncData(
    () => guestsApi.list(query || undefined),
    [query],
  )
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Guest | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const guests = data || []

  const title = useMemo(
    () => (editing ? 'Edit guest' : 'Create guest'),
    [editing],
  )

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setFormError('')
    setModalOpen(true)
  }

  function openEdit(guest: Guest) {
    setEditing(guest)
    setForm({
      firstName: guest.firstName,
      lastName: guest.lastName,
      email: guest.email || '',
      phone: guest.phone || '',
      nationality: guest.nationality || '',
      idDocument: guest.idDocument || '',
      notes: guest.notes || '',
    })
    setFormError('')
    setModalOpen(true)
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      if (editing) {
        await guestsApi.update(editing.id, form)
      } else {
        await guestsApi.create(form)
      }
      setModalOpen(false)
      await reload()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page">
      <PageHeader
        title="Guests"
        subtitle="Search, create, and update guest profiles."
        actions={
          <button type="button" className="btn primary" onClick={openCreate}>
            New guest
          </button>
        }
      />

      <form
        className="toolbar"
        onSubmit={(e) => {
          e.preventDefault()
          setQuery(search.trim())
        }}
      >
        <input
          placeholder="Search by name, email, or phone"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="btn">
          Search
        </button>
      </form>

      {loading ? <LoadingBlock /> : null}
      {error ? <ErrorBlock message={error} /> : null}

      {!loading && !error && guests.length === 0 ? (
        <EmptyState
          title="No guests found"
          description="Create a guest profile to start taking reservations."
          action={
            <button type="button" className="btn primary" onClick={openCreate}>
              Create guest
            </button>
          }
        />
      ) : null}

      {!loading && guests.length > 0 ? (
        <div className="panel">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Nationality</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {guests.map((g) => (
                <tr key={g.id}>
                  <td>
                    <strong>{guestName(g)}</strong>
                  </td>
                  <td>{g.email || '—'}</td>
                  <td>{g.phone || '—'}</td>
                  <td>{g.nationality || '—'}</td>
                  <td>
                    <button
                      type="button"
                      className="btn ghost"
                      onClick={() => openEdit(g)}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <Modal open={modalOpen} title={title} onClose={() => setModalOpen(false)}>
        <form className="form-grid" onSubmit={onSubmit}>
          <label>
            First name
            <input
              required
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            />
          </label>
          <label>
            Last name
            <input
              required
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
          <label>
            Phone
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </label>
          <label>
            Nationality
            <input
              value={form.nationality}
              onChange={(e) =>
                setForm({ ...form, nationality: e.target.value })
              }
            />
          </label>
          <label>
            ID document
            <input
              value={form.idDocument}
              onChange={(e) =>
                setForm({ ...form, idDocument: e.target.value })
              }
            />
          </label>
          <label className="full">
            Notes
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </label>
          {formError ? <p className="form-error full">{formError}</p> : null}
          <div className="form-actions full">
            <button
              type="button"
              className="btn"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save guest'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
