import { useEffect, useId, useRef } from 'react'
import { CheckCircle2, AlertCircle, Layers3, Star, X } from 'lucide-react'
import { initials } from '../utils/format'

export function Logo({ onClick, light = false, size = 'md' }) {
  const iconBox = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-xl'
  const textSize = size === 'sm' ? 'text-[19px]' : 'text-[22px]'
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex items-center gap-2.5 text-left ${light ? 'text-ivory' : 'text-espresso'}`}
      aria-label="Glassbox home"
    >
      <span
        className={`grid ${iconBox} place-items-center transition-transform duration-200 group-hover:-rotate-3 ${
          light ? 'bg-clay-500 text-ivory' : 'bg-espresso text-ivory'
        }`}
      >
        <Layers3 size={size === 'sm' ? 17 : 19} strokeWidth={2} />
      </span>
      <span className={`font-display ${textSize} font-semibold tracking-[-0.03em]`}>
        Glassbox
      </span>
    </button>
  )
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabled = false,
  ...rest
}) {
  const variants = {
    primary: 'editorial-btn-primary',
    dark: 'editorial-btn-dark',
    secondary: 'border border-sand-300 bg-ivory text-espresso hover:border-espresso/40 hover:bg-sand-100',
    ghost: 'text-walnut hover:bg-sand-200/70 hover:text-espresso',
    danger: 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100',
    white: 'bg-ivory text-espresso hover:bg-sand-100',
  }
  const sizes = {
    sm: 'px-3.5 py-2 text-xs rounded-lg',
    md: 'px-5 py-2.5 text-sm rounded-xl',
    lg: 'px-6 py-3.5 text-sm rounded-xl',
  }
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-55 ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function StatusPill({ status }) {
  const map = {
    'New Request': 'bg-ochre-50 text-ochre-600 border-ochre-100',
    Accepted: 'bg-clay-50 text-clay-700 border-clay-100',
    'In Progress': 'bg-blue-50 text-blue-800 border-blue-200',
    'Ready to Deliver': 'bg-sage-50 text-sage-700 border-sage-100',
    Completed: 'bg-sage-100/80 text-sage-700 border-sage-100',
    Cancelled: 'bg-sand-200 text-walnut border-sand-300',
    pending: 'bg-ochre-50 text-ochre-600 border-ochre-100',
    accepted: 'bg-sage-50 text-sage-700 border-sage-100',
    declined: 'bg-sand-200 text-walnut border-sand-300',
    withdrawn: 'bg-sand-200 text-walnut border-sand-300',
  }
  const label = status?.charAt(0).toUpperCase() + status?.slice(1)
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide ${
        map[status] || 'bg-sand-200 text-walnut border-sand-300'
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  )
}

export function Avatar({ name, src, size = 'md', className = '' }) {
  const sizes = {
    sm: 'h-8 w-8 text-[11px]',
    md: 'h-10 w-10 text-xs',
    lg: 'h-14 w-14 text-base',
    xl: 'h-20 w-20 text-xl',
  }
  if (src) {
    return (
      <img
        src={src}
        alt={name || 'Avatar'}
        className={`${sizes[size]} shrink-0 rounded-full border border-sand-300 object-cover ${className}`}
      />
    )
  }
  return (
    <span
      className={`grid ${sizes[size]} shrink-0 place-items-center rounded-full border border-sand-300 bg-clay-50 font-display font-semibold text-clay-700 ${className}`}
    >
      {initials(name)}
    </span>
  )
}

export function StarRating({ value = 0, size = 15, showValue = false }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${value} out of 5 stars`}>
      <span className="inline-flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            size={size}
            className={n <= Math.round(value) ? 'text-ochre-600' : 'text-sand-300'}
            fill={n <= Math.round(value) ? 'currentColor' : 'none'}
          />
        ))}
      </span>
      {showValue && <span className="ml-0.5 text-xs font-semibold text-walnut">{value}/5</span>}
    </span>
  )
}

export function EmptyState({ icon: Icon, title, copy, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-sand-400 bg-ivory/70 px-6 py-12 text-center">
      {Icon && (
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-sand-200 text-walnut">
          <Icon size={21} strokeWidth={1.75} />
        </span>
      )}
      <h3 className="font-display mt-4 text-lg font-medium text-espresso">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-walnut">{copy}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  )
}

/**
 * Native <dialog> modal following Modern Web Guidance:
 * - Uses showModal() for top-layer focus management, ::backdrop, Esc handling, and inert page.
 * - Uses closedby="any" with a pointerdown/pointerup outside fallback for Safari.
 * - Does not add role="dialog", aria-modal, or body scroll locks.
 */
export function Modal({ open, onClose, title, eyebrow, wide = false, children }) {
  const ref = useRef(null)
  const headingId = useId()
  const pressedOutside = useRef(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return undefined

    const handleClose = () => {
      dialog.returnValue = ''
      onClose?.()
    }
    const handlePointerDown = (e) => {
      if ('closedBy' in HTMLDialogElement.prototype) return
      const r = dialog.getBoundingClientRect()
      pressedOutside.current =
        e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }
    const handlePointerUp = (e) => {
      if ('closedBy' in HTMLDialogElement.prototype) return
      if (!pressedOutside.current) return
      const r = dialog.getBoundingClientRect()
      const outside =
        e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
      if (outside) dialog.close()
      pressedOutside.current = false
    }

    dialog.addEventListener('close', handleClose)
    dialog.addEventListener('pointerdown', handlePointerDown)
    dialog.addEventListener('pointerup', handlePointerUp)
    return () => {
      dialog.removeEventListener('close', handleClose)
      dialog.removeEventListener('pointerdown', handlePointerDown)
      dialog.removeEventListener('pointerup', handlePointerUp)
    }
  }, [onClose])

  return (
    <dialog
      ref={ref}
      aria-labelledby={headingId}
      closedby="any"
      className={wide ? 'modal-wide w-full' : 'w-full'}
    >
      {open && (
        <div className="fade-up relative max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[24px] border border-sand-300 bg-ivory p-6 shadow-lifted sm:p-8">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              {eyebrow && (
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-clay-600">
                  {eyebrow}
                </p>
              )}
              <h1
                id={headingId}
                className="font-display mt-1 text-2xl font-medium tracking-[-0.02em] text-espresso"
              >
                {title}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Close dialog"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-sand-300 text-walnut transition hover:bg-sand-200 hover:text-espresso"
            >
              <X size={17} />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}

export function ToastRegion({ toasts, onDismiss }) {
  return (
    <div
      role="region"
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-5 right-5 z-[70] flex w-[min(calc(100vw-2.5rem),22rem)] flex-col gap-2.5"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          aria-live={t.tone === 'error' ? 'assertive' : 'polite'}
          className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm shadow-lifted transition ${
            t.tone === 'error'
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-espresso/15 bg-espresso text-ivory'
          }`}
        >
          {t.tone === 'error' ? (
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-600" />
          ) : (
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-sage-100" />
          )}
          <p className="flex-1 text-xs leading-relaxed sm:text-[13px]">{t.text}</p>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className={`grid h-6 w-6 shrink-0 place-items-center rounded-full transition ${
              t.tone === 'error' ? 'hover:bg-red-100 text-red-700' : 'hover:bg-ivory/15 text-ivory/75'
            }`}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}

export function PageIntro({ eyebrow, title, copy, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-sand-300/80 pb-6">
      <div>
        {eyebrow && (
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-clay-600">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display mt-2 text-3xl font-medium tracking-[-0.025em] text-espresso sm:text-4xl">
          {title}
        </h1>
        {copy && <p className="mt-2 max-w-xl text-sm leading-relaxed text-walnut">{copy}</p>}
      </div>
      {action}
    </div>
  )
}
