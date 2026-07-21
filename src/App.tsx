import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { AppLayout } from './components/layout/AppLayout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { GuestsPage } from './pages/GuestsPage'
import { RoomsPage } from './pages/RoomsPage'
import { ReservationsPage } from './pages/ReservationsPage'
import { CheckInPage } from './pages/CheckInPage'
import { StaysPage } from './pages/StaysPage'
import { InvoicesPage } from './pages/InvoicesPage'
import { ReportsPage } from './pages/ReportsPage'
import { HousekeepingPage } from './pages/HousekeepingPage'
import { SettingsPage } from './pages/SettingsPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="guests" element={<GuestsPage />} />
              <Route path="rooms" element={<RoomsPage />} />
              <Route path="reservations" element={<ReservationsPage />} />
              <Route path="check-in" element={<CheckInPage />} />
              <Route path="stays" element={<StaysPage />} />
              <Route path="invoices" element={<InvoicesPage />} />
              <Route path="billing" element={<Navigate to="/invoices" replace />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="housekeeping" element={<HousekeepingPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
