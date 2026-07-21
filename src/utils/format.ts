export function formatMoney(amount: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(value: string | Date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

export function formatDateTime(value: string | Date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function toInputDate(value?: string | Date) {
  const d = value ? new Date(value) : new Date()
  return d.toISOString().slice(0, 10)
}

export function guestName(guest: { firstName: string; lastName: string }) {
  return `${guest.firstName} ${guest.lastName}`
}

export function statusLabel(status: string) {
  return status.replace(/_/g, ' ')
}

export function roomStatusClass(status: string) {
  const map: Record<string, string> = {
    available: 'status-available',
    occupied: 'status-occupied',
    dirty: 'status-dirty',
    cleaning: 'status-cleaning',
    maintenance: 'status-maintenance',
    out_of_order: 'status-ooo',
  }
  return map[status] || 'status-default'
}

export function reservationStatusClass(status: string) {
  const map: Record<string, string> = {
    confirmed: 'status-confirmed',
    checked_in: 'status-occupied',
    checked_out: 'status-default',
    cancelled: 'status-ooo',
    no_show: 'status-dirty',
  }
  return map[status] || 'status-default'
}
