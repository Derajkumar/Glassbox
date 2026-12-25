import { useMemo, useState } from 'react'
import {
  ArrowRight,
  Bell,
  Calendar,
  Check,
  Hammer,
  ImagePlus,
  IndianRupee,
  PackageCheck,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  Wallet,
} from 'lucide-react'
import { Button, EmptyState, PageIntro, StatusPill } from './ui'
import {
  CATEGORIES,
  formatDateInput,
  formatINR,
  formatRelativeTime,
} from '../utils/format'

function OpenRequestCard({ order, onOpen, onQuote, onDecline }) {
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
          <p className="mt-1 text-xs text-walnut">
            Posted by {order.customerName} · {formatRelativeTime(order.createdAt)}
          </p>
          {order.description && (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-walnut">
              {order.description}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <span className="font-semibold text-espresso">Budget up to {formatINR(order.budget)}</span>
            {order.material && <span className="text-taupe">{order.material}</span>}
            {order.deadline && (
              <span className="inline-flex items-center gap-1 text-taupe">
                <Calendar size={12} /> By {formatDateInput(order.deadline)}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-sand-200 bg-sand-100/40 px-4 py-2.5 sm:px-5">
        <Button size="sm" onClick={() => onQuote(order)}>
          Send quote <ArrowRight size={13} />
        </Button>
        <Button size="sm" variant="secondary" onClick={() => onOpen(order.id)}>
          Inspect brief
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="ml-auto text-taupe hover:text-espresso"
          onClick={() => onDecline(order)}
        >
          Pass
        </Button>
      </div>
    </article>
  )
}

function AssignedOrderCard({ order, onOpen, onAdvance }) {
  const nextStatus =
    order.status === 'Accepted'
      ? 'In Progress'
      : order.status === 'In Progress'
        ? 'Ready to Deliver'
        : null

  return (
    <article className="editorial-card overflow-hidden rounded-2xl transition hover:border-sand-400">
      <div className="flex gap-4 p-4 sm:p-5">
        {order.imageDataUrl ? (
          <img
            src={order.imageDataUrl}
            alt={order.title}
            className="h-24 w-24 shrink-0 rounded-xl border border-sand-200 object-cover"
          />
        ) : (
          <span className="grid h-24 w-24 shrink-0 place-items-center rounded-xl border border-sand-200 bg-sand-100 text-clay-600">
            <Hammer size={22} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-clay-600">
                {order.category}
              </p>
              <h3 className="font-display mt-0.5 line-clamp-2 text-base font-medium text-espresso">
                {order.title}
              </h3>
            </div>
            <StatusPill status={order.status} />
          </div>
          <p className="mt-1 text-xs text-walnut">Customer: {order.customerName}</p>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-espresso">
              {formatINR(order.agreedPrice || order.budget)} agreed
            </span>
            {order.review && (
              <span className="inline-flex items-center gap-1 font-semibold text-ochre-600">
                <Star size={13} fill="currentColor" /> {order.review.rating}/5
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-sand-200 bg-sand-100/40 px-4 py-2.5 sm:px-5">
        {nextStatus && (
          <Button size="sm" onClick={() => onAdvance(order, nextStatus)}>
            <Check size={14} /> Mark {nextStatus}
          </Button>
        )}
        <Button size="sm" variant="secondary" onClick={() => onOpen(order.id)}>
          Open studio thread
        </Button>
      </div>
    </article>
  )
}

export default function ArtisanWorkspace({
  tab = 'overview',
  setTab,
  user,
  openOrders = [],
  assignedOrders = [],
  portfolio = [],
  onOpenOrder,
  onOpenQuote,
  onDeclineOrder,
  onAdvanceOrder,
  onAddPortfolio,
  onDeletePortfolio,
}) {
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')

  // Hide the artisan's own customer requests AND requests they already passed on
  const availableOpen = useMemo(() => {
    const term = search.trim().toLowerCase()
    return openOrders.filter((o) => {
      if (o.customerId === user?.uid) return false
      if (Array.isArray(o.declinedBy) && o.declinedBy.includes(user?.uid)) return false
      if (categoryFilter !== 'All' && o.category !== categoryFilter) return false
      if (!term) return true
      return (
        o.title?.toLowerCase().includes(term) ||
        o.description?.toLowerCase().includes(term) ||
        o.category?.toLowerCase().includes(term) ||
        o.material?.toLowerCase().includes(term)
      )
    })
  }, [openOrders, user, categoryFilter, search])

  const activeAssigned = assignedOrders.filter((o) =>
    ['Accepted', 'In Progress', 'Ready to Deliver'].includes(o.status),
  )
  const completedOrders = assignedOrders.filter((o) => o.status === 'Completed')
  const totalEarnings = completedOrders.reduce(
    (sum, o) => sum + Number(o.agreedPrice || o.budget || 0),
    0,
  )

  return (
    <div className="fade-up">
      <PageIntro
        eyebrow="Maker studio"
        title={
          tab === 'open'
            ? 'Open commissions'
            : tab === 'active'
              ? 'Your workbench'
              : tab === 'portfolio'
                ? 'My portfolio'
                : 'Your maker studio'
        }
        copy={
          tab === 'open'
            ? 'Browse new custom requests, submit quotes, or pass on ones outside your craft.'
            : tab === 'active'
              ? 'Share progress photos, message customers, and deliver finished pieces.'
              : tab === 'portfolio'
                ? 'Published pieces appear on the Glassbox homepage gallery to attract commissions.'
                : 'Track open leads, active commissions, earnings, and your public portfolio.'
        }
        action={
          tab === 'portfolio' ? (
            <Button onClick={onAddPortfolio}>
              <Plus size={16} /> Add piece
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => setTab('portfolio')}>
              <ImagePlus size={15} /> Manage portfolio ({portfolio.length})
            </Button>
          )
        }
      />

      {tab === 'overview' && (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ['Open requests', availableOpen.length, Bell, 'Awaiting quotes'],
              ['On workbench', activeAssigned.length, PackageCheck, 'Accepted or crafting'],
              ['Completed', completedOrders.length, Check, 'Finished commissions'],
              ['Earnings (demo)', formatINR(totalEarnings), IndianRupee, 'From completed orders'],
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

          <div className="grid items-start gap-6 xl:grid-cols-[1.25fr_.75fr]">
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-xl font-medium text-espresso">Latest requests</h2>
                  <p className="text-xs text-walnut">New briefs ready for your quote.</p>
                </div>
                {availableOpen.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={() => setTab('open')}>
                    View all ({availableOpen.length})
                  </Button>
                )}
              </div>
              {availableOpen.length ? (
                availableOpen.slice(0, 3).map((order) => (
                  <OpenRequestCard
                    key={order.id}
                    order={order}
                    onOpen={onOpenOrder}
                    onQuote={onOpenQuote}
                    onDecline={onDeclineOrder}
                  />
                ))
              ) : (
                <EmptyState
                  icon={Bell}
                  title="No open requests right now"
                  copy="When customers post new custom briefs, they'll appear here live."
                />
              )}
            </section>

            <div className="space-y-5">
              <section className="editorial-card rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-medium text-espresso">Studio portfolio</h2>
                  <button
                    type="button"
                    onClick={() => setTab('portfolio')}
                    className="text-xs font-semibold text-clay-600 hover:underline"
                  >
                    Manage
                  </button>
                </div>
                {portfolio.length ? (
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    {portfolio.slice(0, 4).map((item) => (
                      <img
                        key={item.id}
                        src={item.imageDataUrl}
                        alt={item.title}
                        className="aspect-square w-full rounded-xl border border-sand-200 object-cover"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl border border-dashed border-sand-400 bg-sand-100/50 p-5 text-center">
                    <ImagePlus className="mx-auto text-taupe" size={22} />
                    <p className="mt-2 text-xs font-semibold text-espresso">Add your first piece</p>
                    <p className="mt-1 text-[11px] text-walnut">
                      Show customers the quality of your craft.
                    </p>
                  </div>
                )}
                <Button size="sm" variant="secondary" className="mt-4 w-full" onClick={onAddPortfolio}>
                  <Plus size={14} /> Add to portfolio
                </Button>
              </section>

              <section className="rounded-2xl bg-espresso p-5 text-ivory">
                <div className="flex items-center gap-2 text-clay-100">
                  <Wallet size={16} />
                  <span className="text-xs font-semibold">Completed earnings</span>
                </div>
                <p className="font-display mt-3 text-3xl font-medium">
                  {formatINR(totalEarnings)}
                </p>
                <p className="mt-1 text-[11px] text-ivory/70">
                  Across {completedOrders.length} completed commission
                  {completedOrders.length === 1 ? '' : 's'} (demo checkout).
                </p>
              </section>
            </div>
          </div>
        </>
      )}

      {tab === 'open' && (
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
                  aria-label="Search open commission requests"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search requests by title, material, or category..."
                  className="field-input pl-10"
                />
              </div>
              <select
                aria-label="Filter open requests by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="field-input sm:w-48"
              >
                <option value="All">All categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </search>

          {availableOpen.length ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {availableOpen.map((order) => (
                <OpenRequestCard
                  key={order.id}
                  order={order}
                  onOpen={onOpenOrder}
                  onQuote={onOpenQuote}
                  onDecline={onDeclineOrder}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Sparkles}
              title="No matching open requests"
              copy="Try broadening your category filter, or check back as new customers post ideas."
            />
          )}
        </div>
      )}

      {tab === 'active' && (
        <div className="space-y-6">
          {assignedOrders.length ? (
            <>
              {activeAssigned.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-display text-xl font-medium text-espresso">
                    Active commissions ({activeAssigned.length})
                  </h2>
                  <div className="grid gap-4 lg:grid-cols-2">
                    {activeAssigned.map((order) => (
                      <AssignedOrderCard
                        key={order.id}
                        order={order}
                        onOpen={onOpenOrder}
                        onAdvance={onAdvanceOrder}
                      />
                    ))}
                  </div>
                </section>
              )}
              {completedOrders.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-display text-xl font-medium text-espresso">
                    Completed ({completedOrders.length})
                  </h2>
                  <div className="grid gap-4 lg:grid-cols-2">
                    {completedOrders.map((order) => (
                      <AssignedOrderCard
                        key={order.id}
                        order={order}
                        onOpen={onOpenOrder}
                        onAdvance={onAdvanceOrder}
                      />
                    ))}
                  </div>
                </section>
              )}
            </>
          ) : (
            <EmptyState
              icon={Hammer}
              title="No assigned orders yet"
              copy="Once a customer accepts your quote, the commission moves onto your workbench."
              action={
                <Button size="sm" onClick={() => setTab('open')}>
                  Browse open requests
                </Button>
              }
            />
          )}
        </div>
      )}

      {tab === 'portfolio' && (
        <div>
          {portfolio.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {portfolio.map((item) => (
                <article
                  key={item.id}
                  className="editorial-card flex flex-col overflow-hidden rounded-2xl"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-sand-200">
                    <img
                      src={item.imageDataUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-clay-600">
                      {item.category}
                    </p>
                    <h3 className="font-display mt-1 text-lg font-medium text-espresso">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-walnut">
                        {item.description}
                      </p>
                    )}
                    <div className="mt-auto flex items-center justify-between border-t border-sand-200 pt-3">
                      <span className="text-xs font-semibold text-espresso">
                        {item.priceEstimate ? `From ${formatINR(item.priceEstimate)}` : 'Custom pricing'}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeletePortfolio(item)}
                        aria-label={`Delete ${item.title}`}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={ImagePlus}
              title="Your portfolio gallery is empty"
              copy="Upload photos of your favorite handcrafted pieces so customers can see your style."
              action={
                <Button onClick={onAddPortfolio}>
                  <Plus size={16} /> Add your first piece
                </Button>
              }
            />
          )}
        </div>
      )}
    </div>
  )
}
