export type User = {
  id: string
  email: string
  fullName: string
  role: string
  hotelId: string
  hotel?: {
    id: string
    name: string
    address?: string | null
    phone?: string | null
  }
}

export type Guest = {
  id: string
  firstName: string
  lastName: string
  email?: string | null
  phone?: string | null
  idDocument?: string | null
  nationality?: string | null
  notes?: string | null
  createdAt: string
}

export type RoomType = {
  id: string
  name: string
  description?: string | null
  basePrice: number
  capacity: number
  amenities?: string | null
}

export type Room = {
  id: string
  number: string
  floor: number
  status: string
  notes?: string | null
  roomTypeId: string
  roomType: RoomType
}

export type Reservation = {
  id: string
  guestId: string
  roomTypeId: string
  roomId?: string | null
  checkInDate: string
  checkOutDate: string
  adults: number
  children: number
  status: string
  notes?: string | null
  guest: Guest
  roomType: RoomType
  room?: Room | null
  stay?: Stay | null
}

export type Charge = {
  id: string
  description: string
  category: string
  amount: number
  quantity: number
  createdAt: string
}

export type Invoice = {
  id: string
  invoiceNumber: string
  roomTotal: number
  chargesTotal: number
  taxAmount: number
  grandTotal: number
  status: string
  issuedAt: string
  paidAt?: string | null
  stay?: Stay
}

export type Stay = {
  id: string
  reservationId: string
  guestId: string
  roomId: string
  checkedInAt: string
  checkedOutAt?: string | null
  status: string
  notes?: string | null
  guest: Guest
  room: Room
  reservation: Reservation
  charges: Charge[]
  invoice?: Invoice | null
}

export type DashboardData = {
  arrivals: Reservation[]
  departures: Stay[]
  stats: {
    inHouse: number
    totalRooms: number
    occupiedRooms: number
    occupancyRate: number
    todayRevenue: number
    arrivalsCount: number
    departuresCount: number
  }
  recentInvoices: Invoice[]
}

export type ApiResponse<T> = {
  success: boolean
  message: string
  data: T
}
