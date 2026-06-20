const STATUS_LABELS = {
  scheduled: 'Confirmé',
  confirmed: 'Confirmé',
  'in-progress': 'En cours',
  completed: 'Terminé',
  cancelled: 'Annulé',
  absent: 'Absent',
  en_attente: 'En attente',
  confirme: 'Confirmé',
  termine: 'Terminé',
  annule: 'Annulé',
}

const ROLE_LABELS = {
  admin: 'Administrateur',
  doctor: 'Médecin',
  reception: 'Réception',
  patient: 'Patient',
}

export function statusLabel(status) {
  return STATUS_LABELS[status] || status
}

export function roleLabel(role) {
  return ROLE_LABELS[role] || role
}

export function formatDateFr(dateStr, options = {}) {
  if (!dateStr) return '—'
  const defaults = { day: 'numeric', month: 'long', year: 'numeric' }
  return new Date(dateStr).toLocaleDateString('fr-FR', { ...defaults, ...options })
}

export function formatDateTimeFr(dateStr, timeStr) {
  if (!dateStr) return '—'
  const date = formatDateFr(dateStr, { day: 'numeric', month: 'short', year: 'numeric' })
  return timeStr ? `${date} à ${timeStr}` : date
}

export function statusBadgeClass(status) {
  const map = {
    scheduled: 'bg-primary-100 text-primary-700',
    confirmed: 'bg-primary-100 text-primary-700',
    confirme: 'bg-primary-100 text-primary-700',
    en_attente: 'bg-warning-100 text-warning-700',
    'in-progress': 'bg-warning-100 text-warning-700',
    completed: 'bg-success-100 text-success-700',
    termine: 'bg-success-100 text-success-700',
    cancelled: 'bg-error-100 text-error-700',
    annule: 'bg-error-100 text-error-700',
    absent: 'bg-neutral-200 text-neutral-700',
  }
  return map[status] || 'bg-neutral-100 text-neutral-700'
}
