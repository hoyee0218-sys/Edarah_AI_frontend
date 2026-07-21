import { useAuth } from '../context/AuthContext'
import { PageHeader } from '../components/ui/PageHeader'

export function SettingsPage() {
  const { user } = useAuth()

  return (
    <div className="page">
      <PageHeader
        title="Settings"
        subtitle="Hotel and account details for this Front Office workspace."
      />

      <section className="panel settings-panel">
        <h2>Hotel</h2>
        <dl className="settings-list">
          <div>
            <dt>Name</dt>
            <dd>{user?.hotel?.name || 'Edarah Grand Hotel'}</dd>
          </div>
          <div>
            <dt>Address</dt>
            <dd>{user?.hotel?.address || '—'}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{user?.hotel?.phone || '—'}</dd>
          </div>
        </dl>
      </section>

      <section className="panel settings-panel">
        <h2>Signed-in user</h2>
        <dl className="settings-list">
          <div>
            <dt>Name</dt>
            <dd>{user?.fullName}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{user?.email}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{user?.role?.replace('_', ' ')}</dd>
          </div>
        </dl>
      </section>

      <section className="panel settings-panel">
        <h2>Guest journey</h2>
        <ol className="flow-list">
          <li>Guest</li>
          <li>Reservation</li>
          <li>Check-in</li>
          <li>Stay</li>
          <li>Charges</li>
          <li>Check-out</li>
          <li>Invoice</li>
        </ol>
      </section>
    </div>
  )
}
