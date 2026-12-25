import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Calendar,
  Check,
  CreditCard,
  ImagePlus,
  Loader2,
  PackageCheck,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Wallet,
} from 'lucide-react'
import { Button, EmptyState, PageIntro, StatusPill } from './ui'
import {
  CATEGORIES,
  ORDER_STATUSES,
  formatDateInput,
  formatINR,
  formatRelativeTime,
} from '../utils/format'
import { compressImageForFirestore } from '../utils/image'

function CommissionForm({ initialOrder, onSubmit, onCancel, toast }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Woodwork')
  const [material, setMaterial] = useState('')
  const [dimensions, setDimensions] = useState('')
  const [deadline, setDeadline] = useState('')
  const [budget, setBudget] = useState('')
  const [imageDataUrl, setImageDataUrl] = useState(null)
  const [compressing, setCompressing] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (initialOrder) {
      setTitle(initialOrder.title || '')
      setDescription(initialOrder.description || '')
      setCategory(initialOrder.category || 'Woodwork')
      setMaterial(initialOrder.material || '')
      setDimensions(initialOrder.dimensions || '')
      setDeadline(initialOrder.deadline || '')
      setBudget(initialOrder.budget ? String(initialOrder.budget) : '')
      setImageDataUrl(initialOrder.imageDataUrl || null)
    } else {
      setTitle('')
      setDescription('')
      setCategory('Woodwork')
      setMaterial('')
      setDimensions('')
      setDeadline('')
      setBudget('')
      setImageDataUrl(null)
    }
  }, [initialOrder])

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setCompressing(true)
    try {
      const compressed = await compressImageForFirestore(file, {
        maxDimension: 1080,
        maxChars: 480000,
      })
      setImageDataUrl(compressed)
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setCompressing(false)
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    if (title.trim().length < 2) {
      toast('Give your commission a short title (at least 2 characters).', 'error')
      return
    }
    if (!description.trim() && !imageDataUrl) {
      toast('Add a reference photo or describe what you have in mind.', 'error')
      return
    }
    if (!budget || Number(budget) <= 0) {
      toast('Enter a comfortable budget greater than ₹0.', 'error')
      return
    }
    setBusy(true)
    try {
      await onSubmit({
        title,
        description,
        category,
        material,
        dimensions,
        deadline,
        budget: Number(budget),
        imageDataUrl,
      })
      if (!initialOrder) {
        setTitle('')
        setDescription('')
        setMaterial('')
        setDimensions('')
        setDeadline('')
        setBudget('')
        setImageDataUrl(null)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="editorial-card rounded-2xl p-6 sm:p-7">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-clay-50 text-clay-600">
          <Sparkles size={19} />
        </span>
        <div>
          <h2 className="font-display text-xl font-medium text-espresso">
            {initialOrder ? 'Edit commission brief' : 'Share a new commission'}
          </h2>
          <p className="text-xs text-walnut">
            Clear briefs get faster, more accurate quotes from local makers.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <label className="group relative flex min-h-[146px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-sand-400 bg-sand-100/60 text-center transition hover:border-clay-500 hover:bg-clay-50/40">
          {imageDataUrl ? (
            <>
              <img
                src={imageDataUrl}
                alt="Reference preview"
                className="h-48 w-full object-cover"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault()
                  setImageDataUrl(null)
                }}
                aria-label="Remove reference image"
                className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-ivory/95 px-2.5 py-1 text-xs font-semibold text-red-700 shadow"
              >
                <Trash2 size={13} /> Remove
              </button>
            </>
          ) : (
            <div className="px-4 py-6">
              <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-ivory text-clay-600 shadow-sm">
                {compressing ? <Loader2 size={19} className="animate-spin" /> : <ImagePlus size={19} />}
              </span>
              <p className="mt-3 text-xs font-semibold text-espresso">
                {compressing ? 'Optimizing image…' : 'Upload a sketch or reference photo'}
              </p>
              <p className="mt-1 text-[11px] text-taupe">
                Optional if you describe it · PNG, JPG, WebP (auto-compressed)
              </p>
            </div>
          )}
          <input type="file" accept="image/*" className="sr-only" onChange={handleFile} />
        </label>

        <div>
          <label htmlFor="req-title" className="mb-1.5 block text-xs font-semibold text-espresso">
            Piece title <span className="text-clay-600">*</span>
          </label>
          <input
            id="req-title"
            type="text"
            required
            minLength={2}
            maxLength={100}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Carved teak bedside lamp with warm linen shade"
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="req-desc" className="mb-1.5 block text-xs font-semibold text-espresso">
            Design details
          </label>
          <textarea
            id="req-desc"
            rows={4}
            maxLength={1500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the look, finish, colors, mood, or anything special..."
            className="field-input resize-y"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="req-cat" className="mb-1.5 block text-xs font-semibold text-espresso">
              Category
            </label>
            <select
              id="req-cat"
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
            <label htmlFor="req-budget" className="mb-1.5 block text-xs font-semibold text-espresso">
              Budget ceiling (INR) <span className="text-clay-600">*</span>
            </label>
            <input
              id="req-budget"
              type="number"
              min="1"
              max="10000000"
              required
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="e.g. 3500"
              className="field-input"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="req-mat" className="mb-1.5 block text-xs font-semibold text-espresso">
              Preferred material
            </label>
            <input
              id="req-mat"
              type="text"
              maxLength={120}
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              placeholder="e.g. Teak, brass"
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="req-dim" className="mb-1.5 block text-xs font-semibold text-espresso">
              Size / dimensions
            </label>
            <input
              id="req-dim"
              type="text"
              maxLength={120}
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              placeholder="e.g. 30 × 18 cm"
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="req-date" className="mb-1.5 block text-xs font-semibold text-espresso">
              Needed by
            </label>
            <input
              id="req-date"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="field-input"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={busy || compressing} className="flex-1">
          {busy && <Loader2 size={16} className="animate-spin" />}
          {initialOrder ? 'Save changes' : 'Publish commission request'}
          {!busy && <ArrowRight size={15} />}
        </Button>
        {onCancel && (
          <Button type="button" size="lg" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-taupe">
        <ShieldCheck size={14} className="text-sage-600" />
        Compare quotes first — no payment until you approve the finished piece.
      </p>
    </form>
  )
}

function CustomerOrderCard({ order, onOpen, onEdit, onCancel, onPay, onReview }) {
  return (
    <article className="editorial-card overflow-hidden rounded-2xl transition hover:border-sand-400">
      <div className="flex gap-4 p-4 sm:p-5">
        {order.imageDataUrl ? (
          <img
            src={order.imageDataUrl}
            alt={order.title}
            className="h-24 w-24 shrink-0 rounded-xl border border-sand-200 object-cover sm:h-28 sm:w-28"
          />
        ) : (
          <span className="grid h-24 w-24 shrink-0 place-items-center rounded-xl border border-sand-200 bg-sand-100 text-clay-600 sm:h-28 sm:w-28">
            <ImagePlus size={22} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-clay-600">
                {order.category}
              </p>
              <h3 className="font-display mt-0.5 line-clamp-2 text-base font-medium text-espresso sm:text-lg">
                {order.title}
              </h3>
            </div>
            <StatusPill status={order.status} />
          </div>

          <p className="mt-1.5 text-xs text-walnut">
            {order.artisanName
              ? `Assigned to ${order.artisanName}`
              : order.status === 'New Request'
                ? 'Open for artisan quotes'
                : order.status === 'Cancelled'
                  ? 'Commission cancelled'
                  : 'Waiting for maker'}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-semibold text-espresso">
                {order.agreedPrice
                  ? `${formatINR(order.agreedPrice)} agreed`
                  : `Budget ${formatINR(order.budget)}`}
              </span>
              {order.deadline && (
                <span className="inline-flex items-center gap-1 text-taupe">
                  <Calendar size={12} /> {formatDateInput(order.deadline)}
                </span>
              )}
              <span className="text-taupe">{formatRelativeTime(order.updatedAt || order.createdAt)}</span>
            </div>
            <button
              type="button"
              onClick={() => onOpen(order.id)}
              className="inline-flex items-center gap-1 font-semibold text-clay-600 transition hover:gap-2 hover:text-clay-700"
            >
              Open order <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-sand-200 bg-sand-100/40 px-4 py-2.5 sm:px-5">
        {order.status === 'New Request' && (
          <>
            <Button size="sm" variant="secondary" onClick={() => onEdit(order)}>
              <Pencil size={13} /> Edit
            </Button>
            <Button size="sm" variant="ghost" onClick={() => onOpen(order.id)}>
              View quotes
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="ml-auto text-red-700 hover:bg-red-50 hover:text-red-800"
              onClick={() => onCancel(order)}
            >
              Cancel
            </Button>
          </>
        )}
        {order.status === 'Ready to Deliver' && (
          <Button size="sm" onClick={() => onPay(order)}>
            <CreditCard size={14} /> Complete checkout ({formatINR(order.agreedPrice || order.budget)})
          </Button>
        )}
        {order.status === 'Completed' &&
          (order.review ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage-700">
              <Check size={14} /> Rated {order.review.rating}/5
            </span>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => onReview(order)}>
              <Star size={14} /> Leave a review
            </Button>
          ))}
        {['Accepted', 'In Progress'].includes(order.status) && (
          <button
            type="button"
            onClick={() => onOpen(order.id)}
            className="text-xs font-semibold text-walnut hover:text-espresso"
          >
            Check progress & chat →
          </button>
        )}
      </div>
    </article>
  )
}

export default function CustomerWorkspace({
  tab = 'overview',
  setTab,
  orders = [],
  onCreateOrder,
  onUpdateOrder,
  onOpenOrder,
  onAskCancel,
  onPay,
  onReview,
  toast,
}) {
  const [statusFilter, setStatusFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [editingOrder, setEditingOrder] = useState(null)

  const stats = useMemo(() => {
    const active = orders.filter((o) =>
      ['New Request', 'Accepted', 'In Progress', 'Ready to Deliver'].includes(o.status),
    ).length
    const ready = orders.filter((o) => o.status === 'Ready to Deliver').length
    const completed = orders.filter((o) => o.status === 'Completed').length
    return { active, ready, completed, total: orders.length }
  }, [orders])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false
      if (!term) return true
      return (
        o.title?.toLowerCase().includes(term) ||
        o.category?.toLowerCase().includes(term) ||
        o.artisanName?.toLowerCase().includes(term) ||
        o.description?.toLowerCase().includes(term)
      )
    })
  }, [orders, statusFilter, search])

  const handleSubmit = async (payload) => {
    if (editingOrder) {
      await onUpdateOrder(editingOrder.id, payload)
      setEditingOrder(null)
      setTab('orders')
    } else {
      const id = await onCreateOrder(payload)
      setTab('orders')
      if (id) onOpenOrder(id)
    }
  }

  return (
    <div className="fade-up">
      <PageIntro
        eyebrow="Customer workspace"
        title={
          tab === 'new'
            ? editingOrder
              ? 'Update your brief'
              : 'Commission something new'
            : tab === 'orders'
              ? 'Your commissions'
              : 'Your ideas, made real.'
        }
        copy={
          tab === 'new'
            ? 'Share a sketch, set your ceiling budget, and invite local makers to quote.'
            : tab === 'orders'
              ? 'Filter, compare quotes, follow crafting photos, and chat directly.'
              : 'Start a fresh custom brief or check on your pieces in progress.'
        }
        action={
          tab !== 'new' && (
            <Button
              onClick={() => {
                setEditingOrder(null)
                setTab('new')
              }}
            >
              <Plus size={16} /> New commission
            </Button>
          )
        }
      />

      {tab === 'overview' && (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            {[
              ['Active orders', stats.active, PackageCheck, 'Open, accepted, or in progress'],
              ['Ready to review', stats.ready, CreditCard, 'Waiting for your final checkout'],
              ['Completed', stats.completed, Wallet, `Out of ${stats.total} total requests`],
            ].map(([label, value, Icon, hint]) => (
              <div key={label} className="editorial-card rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-walnut">{label}</span>
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-sand-100 text-clay-600">
                    <Icon size={17} />
                  </span>
                </div>
                <p className="font-display mt-3 text-3xl font-medium text-espresso">{value}</p>
                <p className="mt-1 text-[11px] text-taupe">{hint}</p>
              </div>
            ))}
          </div>

          <div className="grid items-start gap-6 xl:grid-cols-[.95fr_1.05fr]">
            <CommissionForm onSubmit={handleSubmit} toast={toast} />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-xl font-medium text-espresso">Recent orders</h2>
                  <p className="text-xs text-walnut">Latest updates across your commissions.</p>
                </div>
                {orders.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={() => setTab('orders')}>
                    See all ({orders.length})
                  </Button>
                )}
              </div>
              {orders.length ? (
                orders.slice(0, 4).map((order) => (
                  <CustomerOrderCard
                    key={order.id}
                    order={order}
                    onOpen={onOpenOrder}
                    onEdit={(o) => {
                      setEditingOrder(o)
                      setTab('new')
                    }}
                    onCancel={onAskCancel}
                    onPay={onPay}
                    onReview={onReview}
                  />
                ))
              ) : (
                <EmptyState
                  icon={Sparkles}
                  title="Your studio bench is clear"
                  copy="Share your first idea on the left and local artisans can send you quotes."
                />
              )}
            </div>
          </div>
        </>
      )}

      {tab === 'new' && (
        <div className="mx-auto max-w-2xl">
          <CommissionForm
            initialOrder={editingOrder}
            onSubmit={handleSubmit}
            onCancel={() => {
              setEditingOrder(null)
              setTab('orders')
            }}
            toast={toast}
          />
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-5">
          <search>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-taupe"
                />
                <input
                  type="search"
                  aria-label="Search your commissions"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by title, maker, or category..."
                  className="field-input pl-10"
                />
              </div>
              <select
                aria-label="Filter orders by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="field-input sm:w-48"
              >
                <option value="All">All statuses</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </search>

          {filtered.length ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {filtered.map((order) => (
                <CustomerOrderCard
                  key={order.id}
                  order={order}
                  onOpen={onOpenOrder}
                  onEdit={(o) => {
                    setEditingOrder(o)
                    setTab('new')
                  }}
                  onCancel={onAskCancel}
                  onPay={onPay}
                  onReview={onReview}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={PackageCheck}
              title={orders.length ? 'No matching orders' : 'No commissions yet'}
              copy={
                orders.length
                  ? 'Try clearing your search or choosing a different status filter.'
                  : 'Create your first commission request to start receiving artisan quotes.'
              }
              action={
                <Button
                  size="sm"
                  onClick={() => {
                    if (orders.length) {
                      setSearch('')
                      setStatusFilter('All')
                    } else {
                      setTab('new')
                    }
                  }}
                >
                  {orders.length ? 'Reset filters' : 'Start a commission'}
                </Button>
              }
            />
          )}
        </div>
      )}
    </div>
  )
}
