import { useEffect, useState } from 'react'
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  ImagePlus,
  Loader2,
  ShieldCheck,
  Star,
  Trash2,
  Zap,
} from 'lucide-react'
import { Button, Modal } from './ui'
import { CATEGORIES, formatINR } from '../utils/format'
import { compressImageForFirestore } from '../utils/image'

export function QuoteModal({ open, onClose, order, existingQuote, onSubmit }) {
  const [amount, setAmount] = useState('')
  const [turnaroundDays, setTurnaroundDays] = useState('10')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setAmount(existingQuote?.amount ? String(existingQuote.amount) : order?.budget ? String(order.budget) : '')
      setTurnaroundDays(existingQuote?.turnaroundDays ? String(existingQuote.turnaroundDays) : '10')
      setNote(existingQuote?.note || '')
    }
  }, [open, order, existingQuote])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (Number(amount) <= 0 || Number(turnaroundDays) < 1) return
    setBusy(true)
    try {
      await onSubmit({
        amount: Number(amount),
        turnaroundDays: Number(turnaroundDays),
        note,
      })
      onClose()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Artisan quote"
      title={existingQuote ? 'Update your quote' : 'Send a custom quote'}
    >
      {order && (
        <div className="mb-5 rounded-xl border border-sand-200 bg-sand-100/70 p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-clay-600">
            {order.category}
          </p>
          <p className="font-display mt-0.5 text-base font-medium text-espresso">{order.title}</p>
          <p className="mt-1 text-xs text-walnut">Customer budget up to {formatINR(order.budget)}</p>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="quote-amount" className="mb-1.5 block text-xs font-semibold text-espresso">
              Your quote (INR) <span className="text-clay-600">*</span>
            </label>
            <input
              id="quote-amount"
              type="number"
              min="1"
              max="10000000"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="field-input"
              placeholder="e.g. 2400"
            />
          </div>
          <div>
            <label htmlFor="quote-days" className="mb-1.5 block text-xs font-semibold text-espresso">
              Turnaround (days) <span className="text-clay-600">*</span>
            </label>
            <input
              id="quote-days"
              type="number"
              min="1"
              max="365"
              required
              value={turnaroundDays}
              onChange={(e) => setTurnaroundDays(e.target.value)}
              className="field-input"
              placeholder="e.g. 10"
            />
          </div>
        </div>
        <div>
          <label htmlFor="quote-note" className="mb-1.5 block text-xs font-semibold text-espresso">
            Note to customer
          </label>
          <textarea
            id="quote-note"
            rows={3}
            maxLength={600}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Share materials you'll use, finish options, or shipping notes..."
            className="field-input resize-y"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy && <Loader2 size={14} className="animate-spin" />}
            {existingQuote ? 'Save quote update' : 'Send quote'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export function PaymentModal({ open, onClose, order, onComplete }) {
  const [method, setMethod] = useState('UPI')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (open) {
      setMethod('UPI')
      setDone(false)
    }
  }, [open])

  const handleConfirm = async () => {
    setBusy(true)
    try {
      await onComplete(method)
      setDone(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Demo checkout"
      title={done ? 'Order marked completed' : 'Approve & complete order'}
    >
      {done ? (
        <div className="py-3 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sage-50 text-sage-600">
            <CheckCircle2 size={30} />
          </span>
          <p className="mt-4 text-sm leading-relaxed text-walnut">
            Your demo checkout via <strong>{method}</strong> is recorded. Connect a live payment
            gateway (such as Razorpay or Stripe) before taking real money.
          </p>
          <Button className="mt-6 w-full" onClick={onClose}>
            Back to order
          </Button>
        </div>
      ) : order ? (
        <div className="space-y-5">
          <div className="flex items-center gap-3.5 rounded-2xl border border-sand-200 bg-sand-100/70 p-3.5">
            {order.imageDataUrl ? (
              <img
                src={order.imageDataUrl}
                alt={order.title}
                className="h-14 w-14 shrink-0 rounded-xl object-cover"
              />
            ) : (
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-ivory text-clay-600">
                <ImagePlus size={20} />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-espresso">{order.title}</p>
              <p className="text-xs text-walnut">{order.artisanName || 'Assigned artisan'}</p>
            </div>
            <p className="font-display text-lg font-semibold text-espresso">
              {formatINR(order.agreedPrice || order.budget)}
            </p>
          </div>

          <fieldset className="space-y-2">
            <legend className="mb-2 text-xs font-semibold text-espresso">
              Payment method preview
            </legend>
            {[
              ['UPI', 'UPI', 'Google Pay, PhonePe, BHIM (preview)', Zap],
              ['Card', 'Credit / Debit Card', 'Gateway integration required (preview)', CreditCard],
              ['COD', 'Pay on Delivery', 'Settle directly with your artisan', Banknote],
            ].map(([value, label, sub, Icon]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition ${
                  method === value
                    ? 'border-clay-500 bg-clay-50/70'
                    : 'border-sand-300 bg-ivory hover:border-sand-400'
                }`}
              >
                <input
                  type="radio"
                  name="payment-method"
                  value={value}
                  checked={method === value}
                  onChange={() => setMethod(value)}
                  className="sr-only"
                />
                <span
                  className={`grid h-9 w-9 place-items-center rounded-lg ${
                    method === value ? 'bg-ivory text-clay-600' : 'bg-sand-100 text-walnut'
                  }`}
                >
                  <Icon size={17} />
                </span>
                <span className="flex-1">
                  <span className="block text-xs font-semibold text-espresso">{label}</span>
                  <span className="block text-[11px] text-walnut">{sub}</span>
                </span>
                <span
                  className={`h-4 w-4 rounded-full border ${
                    method === value ? 'border-[5px] border-clay-500' : 'border-sand-400'
                  }`}
                />
              </label>
            ))}
          </fieldset>

          <div className="flex items-center justify-between border-t border-sand-200 pt-4 text-sm">
            <span className="text-walnut">Agreed total</span>
            <span className="font-display text-xl font-semibold text-espresso">
              {formatINR(order.agreedPrice || order.budget)}
            </span>
          </div>

          <Button size="lg" className="w-full" disabled={busy} onClick={handleConfirm}>
            {busy ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
            Complete demo checkout ({formatINR(order.agreedPrice || order.budget)})
          </Button>
          <p className="text-center text-[11px] text-taupe">
            Demo flow only — no real money is charged.
          </p>
        </div>
      ) : null}
    </Modal>
  )
}

export function ReviewModal({ open, onClose, order, onSubmit }) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setRating(5)
      setComment('')
    }
  }, [open])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (rating < 1) return
    setBusy(true)
    try {
      await onSubmit({ rating, comment })
      onClose()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} eyebrow="Feedback" title="Review your finished piece">
      {order && (
        <p className="mb-4 text-xs text-walnut">
          How was your experience working with <strong>{order.artisanName || 'your artisan'}</strong>{' '}
          on <strong>{order.title}</strong>?
        </p>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset>
          <legend className="mb-2 text-xs font-semibold text-espresso">Rating</legend>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`Rate ${n} out of 5 stars`}
                aria-pressed={rating === n}
                onClick={() => setRating(n)}
                className="rounded-lg p-1 transition hover:scale-110"
              >
                <Star
                  size={28}
                  className={n <= rating ? 'text-ochre-600' : 'text-sand-300'}
                  fill={n <= rating ? 'currentColor' : 'none'}
                />
              </button>
            ))}
            <span className="ml-2 text-xs font-semibold text-walnut">{rating} / 5</span>
          </div>
        </fieldset>
        <div>
          <label htmlFor="review-comment" className="mb-1.5 block text-xs font-semibold text-espresso">
            Share what you loved
          </label>
          <textarea
            id="review-comment"
            rows={3}
            maxLength={800}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Craftsmanship, finish quality, communication, packaging..."
            className="field-input resize-y"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy || rating < 1}>
            {busy && <Loader2 size={14} className="animate-spin" />}
            Submit review
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export function PortfolioModal({ open, onClose, onSubmit, toast }) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Woodwork')
  const [priceEstimate, setPriceEstimate] = useState('')
  const [description, setDescription] = useState('')
  const [imageDataUrl, setImageDataUrl] = useState(null)
  const [compressing, setCompressing] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setTitle('')
      setCategory('Woodwork')
      setPriceEstimate('')
      setDescription('')
      setImageDataUrl(null)
    }
  }, [open])

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setCompressing(true)
    try {
      const url = await compressImageForFirestore(file, { maxDimension: 1080, maxChars: 480000 })
      setImageDataUrl(url)
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setCompressing(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!imageDataUrl) {
      toast('Please upload a photo of your piece.', 'error')
      return
    }
    setBusy(true)
    try {
      await onSubmit({ title, category, priceEstimate, description, imageDataUrl })
      onClose()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} eyebrow="Portfolio" title="Add a piece to your gallery">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="group relative flex min-h-[168px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-sand-400 bg-sand-100/60 text-center transition hover:border-clay-500 hover:bg-clay-50/40">
          {imageDataUrl ? (
            <>
              <img src={imageDataUrl} alt="Portfolio preview" className="h-52 w-full object-cover" />
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault()
                  setImageDataUrl(null)
                }}
                aria-label="Remove image"
                className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-ivory/95 px-2.5 py-1 text-xs font-semibold text-red-700 shadow"
              >
                <Trash2 size={13} /> Remove
              </button>
            </>
          ) : (
            <div className="p-6">
              <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-ivory text-clay-600 shadow-sm">
                {compressing ? <Loader2 size={19} className="animate-spin" /> : <ImagePlus size={19} />}
              </span>
              <p className="mt-3 text-xs font-semibold text-espresso">
                {compressing ? 'Optimizing photo…' : 'Choose a photo of your work'}
              </p>
              <p className="mt-1 text-[11px] text-taupe">PNG, JPG, WebP — auto-compressed</p>
            </div>
          )}
          <input type="file" accept="image/*" className="sr-only" onChange={handleFile} />
        </label>

        <div>
          <label htmlFor="pf-title" className="mb-1.5 block text-xs font-semibold text-espresso">
            Piece title <span className="text-clay-600">*</span>
          </label>
          <input
            id="pf-title"
            type="text"
            required
            maxLength={80}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Hand-carved Teak Bedside Lamp"
            className="field-input"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pf-cat" className="mb-1.5 block text-xs font-semibold text-espresso">
              Category
            </label>
            <select
              id="pf-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="field-input"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pf-price" className="mb-1.5 block text-xs font-semibold text-espresso">
              Starting price (INR) <span className="font-normal text-taupe">(optional)</span>
            </label>
            <input
              id="pf-price"
              type="number"
              min="0"
              max="10000000"
              value={priceEstimate}
              onChange={(e) => setPriceEstimate(e.target.value)}
              placeholder="e.g. 2500"
              className="field-input"
            />
          </div>
        </div>

        <div>
          <label htmlFor="pf-desc" className="mb-1.5 block text-xs font-semibold text-espresso">
            Story & materials
          </label>
          <textarea
            id="pf-desc"
            rows={2}
            maxLength={500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Woods, glaze, finish, dimensions..."
            className="field-input resize-y"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy || compressing}>
            {busy && <Loader2 size={14} className="animate-spin" />}
            Publish to portfolio
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export function ConfirmModal({
  open,
  onClose,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = true,
  onConfirm,
}) {
  const [busy, setBusy] = useState(false)
  const handleConfirm = async () => {
    setBusy(true)
    try {
      await onConfirm()
      onClose()
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal open={open} onClose={onClose} eyebrow="Please confirm" title={title}>
      <p className="text-sm leading-relaxed text-walnut">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" autoFocus onClick={onClose}>
          Keep it
        </Button>
        <Button variant={danger ? 'danger' : 'primary'} disabled={busy} onClick={handleConfirm}>
          {busy && <Loader2 size={14} className="animate-spin" />}
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
