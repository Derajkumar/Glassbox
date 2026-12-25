export const CATEGORIES = [
  'Woodwork',
  'Pottery',
  'Textiles',
  'Jewellery',
  'Painting',
  'Metalwork',
  'Leather',
  'Other',
]

export const ORDER_STATUSES = [
  'New Request',
  'Accepted',
  'In Progress',
  'Ready to Deliver',
  'Completed',
  'Cancelled',
]

export const PROGRESS_STAGES = [
  'Design Sketch',
  'Material Prep',
  'Crafting',
  'Finishing',
  'Quality Check',
  'Packed & Ready',
]

export function formatINR(amount) {
  const num = Number(amount)
  if (!Number.isFinite(num) || num <= 0) return '₹0'
  return `₹${Math.round(num).toLocaleString('en-IN')}`
}

export function timestampToMillis(ts) {
  if (!ts) return 0
  if (typeof ts === 'number') return ts
  if (typeof ts?.toMillis === 'function') return ts.toMillis()
  if (typeof ts?.seconds === 'number') return ts.seconds * 1000
  return 0
}

export function formatRelativeTime(ts) {
  const ms = timestampToMillis(ts)
  if (!ms) return 'Just now'
  const diff = Math.max(0, Date.now() - ms)
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(ms).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: new Date(ms).getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
  })
}

export function formatDateTime(ts) {
  const ms = timestampToMillis(ts)
  if (!ms) return 'Just now'
  return new Date(ms).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatDateInput(dateStr) {
  if (!dateStr) return ''
  const date = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function initials(name) {
  const clean = (name || 'G').trim()
  const parts = clean.split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function mapAuthError(err) {
  const code = err?.code || ''
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/user-disabled':
      return 'This account has been disabled.'
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please try again.'
    case 'auth/email-already-in-use':
      return 'An account already exists with this email. Try logging in instead.'
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.'
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completing.'
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Auth settings yet.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.'
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection and try again.'
    case 'permission-denied':
      return 'You do not have permission to perform that action.'
    default:
      return err?.message || 'Something went wrong. Please try again.'
  }
}
