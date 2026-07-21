import { apiRequest } from './client'
import type {
  User,
  Guest,
  Room,
  RoomType,
  Reservation,
  Stay,
  Invoice,
  Charge,
  DashboardData,
} from '../types'

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: { email, password },
    }),
  me: () => apiRequest<User>('/auth/me'),
}

export const guestsApi = {
  list: (search?: string) =>
    apiRequest<Guest[]>(`/guests${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  get: (id: string) => apiRequest<Guest>(`/guests/${id}`),
  create: (data: Partial<Guest>) =>
    apiRequest<Guest>('/guests', { method: 'POST', body: data }),
  update: (id: string, data: Partial<Guest>) =>
    apiRequest<Guest>(`/guests/${id}`, { method: 'PUT', body: data }),
  remove: (id: string) =>
    apiRequest<{ id: string }>(`/guests/${id}`, { method: 'DELETE' }),
}

export const roomsApi = {
  list: (status?: string) =>
    apiRequest<Room[]>(`/rooms${status ? `?status=${status}` : ''}`),
  types: () => apiRequest<RoomType[]>('/rooms/types'),
  createType: (data: {
    name: string
    description?: string
    basePrice: number
    capacity?: number
    amenities?: string[]
  }) => apiRequest<RoomType>('/rooms/types', { method: 'POST', body: data }),
  get: (id: string) => apiRequest<Room>(`/rooms/${id}`),
  create: (data: {
    number: string
    roomTypeId: string
    floor?: number
    notes?: string
  }) => apiRequest<Room>('/rooms', { method: 'POST', body: data }),
  updateStatus: (id: string, status: string) =>
    apiRequest<Room>(`/rooms/${id}/status`, {
      method: 'PATCH',
      body: { status },
    }),
  remove: (id: string) =>
    apiRequest<{ id: string }>(`/rooms/${id}`, { method: 'DELETE' }),
  removeType: (id: string) =>
    apiRequest<{ id: string }>(`/rooms/types/${id}`, { method: 'DELETE' }),
}

export const reservationsApi = {
  list: (params?: { status?: string; date?: string }) => {
    const q = new URLSearchParams()
    if (params?.status) q.set('status', params.status)
    if (params?.date) q.set('date', params.date)
    const qs = q.toString()
    return apiRequest<Reservation[]>(`/reservations${qs ? `?${qs}` : ''}`)
  },
  availability: (checkInDate: string, checkOutDate: string, roomTypeId?: string) => {
    const q = new URLSearchParams({ checkInDate, checkOutDate })
    if (roomTypeId) q.set('roomTypeId', roomTypeId)
    return apiRequest<{
      availability: Array<{
        roomType: RoomType
        availableCount: number
        rooms: Room[]
      }>
    }>(`/reservations/availability?${q}`)
  },
  get: (id: string) => apiRequest<Reservation>(`/reservations/${id}`),
  create: (data: Record<string, unknown>) =>
    apiRequest<Reservation>('/reservations', { method: 'POST', body: data }),
  update: (id: string, data: Record<string, unknown>) =>
    apiRequest<Reservation>(`/reservations/${id}`, { method: 'PUT', body: data }),
  cancel: (id: string) =>
    apiRequest<Reservation>(`/reservations/${id}/cancel`, { method: 'POST' }),
}

export const staysApi = {
  list: (status?: string) =>
    apiRequest<Stay[]>(`/stays${status ? `?status=${status}` : ''}`),
  get: (id: string) => apiRequest<Stay>(`/stays/${id}`),
  checkIn: (data: { reservationId: string; roomId: string; notes?: string }) =>
    apiRequest<Stay>('/stays/check-in', { method: 'POST', body: data }),
  updateNotes: (id: string, notes: string) =>
    apiRequest<Stay>(`/stays/${id}/notes`, { method: 'PATCH', body: { notes } }),
  addCharge: (
    id: string,
    data: { description: string; category?: string; amount: number; quantity?: number },
  ) => apiRequest<Charge>(`/stays/${id}/charges`, { method: 'POST', body: data }),
  bill: (id: string) =>
    apiRequest<{
      nights: number
      roomRate: number
      roomTotal: number
      chargesTotal: number
      taxAmount: number
      grandTotal: number
      charges: Charge[]
    }>(`/stays/${id}/bill`),
  checkOut: (id: string) =>
    apiRequest<{ stay: Stay; invoice: Invoice }>(`/stays/${id}/check-out`, {
      method: 'POST',
    }),
}

export const billingApi = {
  invoices: () => apiRequest<Invoice[]>('/billing/invoices'),
  get: (id: string) => apiRequest<Invoice>(`/billing/invoices/${id}`),
}

export const reportsApi = {
  dashboard: () => apiRequest<DashboardData>('/reports/dashboard'),
  occupancy: () =>
    apiRequest<{
      byStatus: Record<string, number>
      byType: Array<{ name: string; total: number; occupied: number }>
    }>('/reports/occupancy'),
  revenue: () =>
    apiRequest<{
      invoices: Invoice[]
      totals: {
        roomTotal: number
        chargesTotal: number
        taxAmount: number
        grandTotal: number
        paidTotal: number
      }
      count: number
    }>('/reports/revenue'),
}
