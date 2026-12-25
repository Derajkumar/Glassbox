import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock3,
  CreditCard,
  ImagePlus,
  Loader2,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react'
import { Avatar, Button, PageIntro, StarRating, StatusPill } from './ui'
import {
  PROGRESS_STAGES,
  formatDateInput,
  formatDateTime,
  formatINR,
  formatRelativeTime,
} from '../utils/format'
import {
  addOrderUpdate,
  deleteOrderUpdate,
  sendOrderMessage,
  subscribeMessages,
  subscribeOrderUpdates,
  subscribeOwnQuote,
  subscribeQuotes,
} from '../firebase/api'
import { compressImageForFirestore } from '../utils/image'

const TIMELINE = ['New Request', 'Accepted', 'In Progress', 'Ready to Deliver', 'Completed']

export default function OrderDetail({
  order,
  user,
  profile,
  onBack,
  onOpenQuote,
  onAcceptQuote,
  onDeclineQuote,
  onWithdrawQuote,
  onAdvanceOrder,
  onCancelOrder,
  onPay,
  onReview,
  toast,
}) {
  const isCustomer = order?.customerId === user?.uid
  const isAssignedArtisan = order?.artisanId === user?.uid
  const canSeeAllQuotes = isCustomer || isAssignedArtisan
  const canPostUpdates = isAssignedArtisan && !['Cancelled', 'New Request'].includes(order?.status)

  const [quotes, setQuotes] = useState([])
  const [ownQuote, setOwnQuote] = useState(null)
  const [messages, setMessages] = useState([])
  const [updates, setUpdates] = useState([])
  const [chatText, setChatText] = useState('')
  const [sendingChat, setSendingChat] = useState(false)

  // Progress update form state
  const [stage, setStage] = useState(PROGRESS_STAGES[2])
  const [updateNote, setUpdateNote] = useState('')
  const [updatePhoto, setUpdatePhoto] = useState(null)
  const [compressing, setCompressing] = useState(false)
  const [postingUpdate, setPostingUpdate] = useState(false)

  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (!order?.id || !user?.uid) return undefined
    const unsubs = []

    if (canSeeAllQuotes) {
      unsubs.push(
        subscribeQuotes(order.id, setQuotes, () => {
          setQuotes([])
        }),
      )
    } else {
      unsubs.push(subscribeOwnQuote(order.id, user.uid, setOwnQuote, () => setOwnQuote(null)))
    }

    if (isCustomer || isAssignedArtisan) {
      unsubs.push(subscribeOrderUpdates(order.id, setUpdates, () => setUpdates([])))
    }

    return () => unsubs.forEach((u) => u())
  }, [order?.id, user?.uid, canSeeAllQuotes, isCustomer, isAssignedArtisan])

  const canChat =
    isCustomer ||
    isAssignedArtisan ||
    Boolean(ownQuote && ownQuote.status !== 'withdrawn')

  useEffect(() => {
    if (!order?.id || !canChat) {
      setMessages([])
      return undefined
    }
    return subscribeMessages(order.id, setMessages, () => setMessages([]))
  }, [order?.id, canChat])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages.length])

  if (!order) return null

  const actor = {
    uid: user.uid,
    displayName: profile?.displayName || user.displayName || user.email?.split('@')[0] || 'Member',
    craft: profile?.craft || '',
    city: profile?.city || '',
  }

  const currentIdx = TIMELINE.indexOf(order.status)
  const nextStatus =
    order.status === 'Accepted'
      ? 'In Progress'
      : order.status === 'In Progress'
        ? 'Ready to Deliver'
        : null

  const handleSendChat = async (e) => {
    e.preventDefault()
    if (!chatText.trim()) return
    setSendingChat(true)
    try {
      const recipientOverride =
        isCustomer && !order.artisanId
          ? quotes.find((q) => q.status === 'pending')?.artisanId || null
          : null
      await sendOrderMessage(
        order,
        actor,
        isCustomer ? 'customer' : 'artisan',
        chatText,
        recipientOverride,
      )
      setChatText('')
    } catch (err) {
      toast(err.message || 'Could not send message.', 'error')
    } finally {
      setSendingChat(false)
    }
  }

  const handleUpdateFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setCompressing(true)
    try {
      const compressed = await compressImageForFirestore(file, {
        maxDimension: 1080,
        maxChars: 480000,
      })
      setUpdatePhoto(compressed)
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setCompressing(false)
    }
  }

  const handlePostUpdate = async (e) => {
    e.preventDefault()
    if (!updateNote.trim()) {
      toast('Add a short note describing this update.', 'error')
      return
    }
    setPostingUpdate(true)
    try {
      await addOrderUpdate(order, actor, {
        note: updateNote,
        stage,
        imageDataUrl: updatePhoto,
      })
      setUpdateNote('')
      setUpdatePhoto(null)
      toast('Progress update shared with customer!')
    } catch (err) {
      toast(err.message || 'Could not post update.', 'error')
    } finally {
      setPostingUpdate(false)
    }
  }

  const displayedQuotes = canSeeAllQuotes ? quotes : ownQuote ? [ownQuote] : []

  return (
    <div className="fade-up">
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-walnut transition hover:text-espresso"
      >
        <ArrowLeft size={15} /> Back to {isCustomer ? 'commissions' : 'studio'}
      </button>

      <PageIntro
        eyebrow={`${order.category} commission`}
        title={order.title}
        copy={`Requested by ${order.customerName}${order.artisanName ? ` · Crafted by ${order.artisanName}` : ''}`}
        action={<StatusPill status={order.status} />}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[1.08fr_.92fr]">
        {/* Left column */}
        <div className="space-y-6">
          {/* Brief & Spec Sheet */}
          <section className="editorial-card overflow-hidden rounded-2xl">
            {order.imageDataUrl ? (
              <img
                src={order.imageDataUrl}
                alt={order.title}
                className="max-h-96 w-full border-b border-sand-200 object-cover"
              />
            ) : (
              <div className="grid h-52 place-items-center border-b border-sand-200 bg-sand-100 text-clay-600">
                <div className="text-center">
                  <ImagePlus size={28} className="mx-auto opacity-70" />
                  <p className="mt-2 text-xs font-medium text-taupe">No reference photo attached</p>
                </div>
              </div>
            )}
            <div className="space-y-4 p-5 sm:p-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-clay-600">
                  Design brief
                </p>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-espresso">
                  {order.description || 'No additional description provided.'}
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-4 border-t border-sand-200 pt-4 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-taupe">Budget</dt>
                  <dd className="mt-0.5 font-semibold text-espresso">{formatINR(order.budget)}</dd>
                </div>
                <div>
                  <dt className="text-taupe">Material</dt>
                  <dd className="mt-0.5 font-semibold text-espresso">{order.material || 'Flexible'}</dd>
                </div>
                <div>
                  <dt className="text-taupe">Dimensions</dt>
                  <dd className="mt-0.5 font-semibold text-espresso">{order.dimensions || 'TBD'}</dd>
                </div>
                <div>
                  <dt className="text-taupe">Target date</dt>
                  <dd className="mt-0.5 inline-flex items-center gap-1 font-semibold text-espresso">
                    {order.deadline ? (
                      <>
                        <Calendar size={12} /> {formatDateInput(order.deadline)}
                      </>
                    ) : (
                      'Flexible'
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Quotes panel */}
          <section className="editorial-card rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-medium text-espresso">
                  {isCustomer ? `Artisan quotes (${displayedQuotes.length})` : 'Your quote'}
                </h2>
                <p className="text-xs text-walnut">
                  {order.status === 'New Request'
                    ? isCustomer
                      ? 'Compare maker quotes and accept the best fit.'
                      : 'Submit your pricing and timeline to start chatting.'
                    : 'Pricing agreed for this commission.'}
                </p>
              </div>
              {!isCustomer && order.status === 'New Request' && (
                <Button size="sm" onClick={() => onOpenQuote(order, ownQuote)}>
                  {ownQuote ? 'Edit quote' : 'Send quote'}
                </Button>
              )}
            </div>

            <div className="mt-5 space-y-3">
              {displayedQuotes.length ? (
                displayedQuotes.map((q) => (
                  <div
                    key={q.artisanId}
                    className={`rounded-2xl border p-4 ${
                      q.status === 'accepted'
                        ? 'border-sage-100 bg-sage-50/50'
                        : 'border-sand-300 bg-sand-100/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={q.artisanName} size="md" />
                        <div>
                          <p className="text-sm font-semibold text-espresso">{q.artisanName}</p>
                          <p className="text-[11px] text-walnut">
                            {q.artisanCraft || 'Independent maker'}
                            {q.artisanCity ? (
                              <span className="ml-1.5 inline-flex items-center gap-0.5 text-taupe">
                                · <MapPin size={10} /> {q.artisanCity}
                              </span>
                            ) : null}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-xl font-semibold text-espresso">
                          {formatINR(q.amount)}
                        </p>
                        <p className="text-[11px] text-walnut">~{q.turnaroundDays} days turnaround</p>
                      </div>
                    </div>

                    {q.note && (
                      <p className="mt-3 text-xs leading-relaxed text-walnut">{q.note}</p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-sand-200/80 pt-3">
                      <StatusPill status={q.status} />
                      <div className="flex flex-wrap gap-2">
                        {isCustomer && order.status === 'New Request' && q.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onDeclineQuote(order, q)}
                            >
                              Decline
                            </Button>
                            <Button size="sm" onClick={() => onAcceptQuote(order, q, quotes)}>
                              <Check size={14} /> Accept quote
                            </Button>
                          </>
                        )}
                        {!isCustomer &&
                          q.artisanId === user.uid &&
                          q.status === 'pending' &&
                          order.status === 'New Request' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-700 hover:bg-red-50"
                              onClick={() => onWithdrawQuote(order.id)}
                            >
                              Withdraw
                            </Button>
                          )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="rounded-xl border border-dashed border-sand-300 bg-sand-100/50 py-6 text-center text-xs text-taupe">
                  {isCustomer
                    ? 'No quotes yet. Local artisans can view this brief and send quotes here.'
                    : 'You haven’t quoted on this commission yet.'}
                </p>
              )}
            </div>
          </section>

          {/* Progress updates feed */}
          {(isCustomer || isAssignedArtisan) && (
            <section className="editorial-card rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-xl font-medium text-espresso">
                    Workshop updates ({updates.length})
                  </h2>
                  <p className="text-xs text-walnut">
                    Milestone notes and photos saved permanently to this order.
                  </p>
                </div>
                <Clock3 size={18} className="text-clay-600" />
              </div>

              {canPostUpdates && (
                <form
                  onSubmit={handlePostUpdate}
                  className="mt-5 space-y-3 rounded-2xl border border-sand-300 bg-sand-100/60 p-4"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="upd-stage" className="mb-1 block text-[11px] font-semibold text-espresso">
                        Stage
                      </label>
                      <select
                        id="upd-stage"
                        value={stage}
                        onChange={(e) => setStage(e.target.value)}
                        className="field-input py-2 text-xs"
                      >
                        {PROGRESS_STAGES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-end">
                      <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-sand-400 bg-ivory px-3 py-2.5 text-xs font-semibold text-clay-600 hover:border-clay-500">
                        {compressing ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <ImagePlus size={14} />
                        )}
                        {updatePhoto ? 'Change photo' : compressing ? 'Optimizing…' : 'Attach photo'}
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={handleUpdateFile}
                        />
                      </label>
                    </div>
                  </div>
                  {updatePhoto && (
                    <div className="relative overflow-hidden rounded-xl">
                      <img src={updatePhoto} alt="Update preview" className="h-40 w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setUpdatePhoto(null)}
                        aria-label="Remove update photo"
                        className="absolute right-2 top-2 rounded-full bg-ivory/95 p-1.5 text-red-700 shadow"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                  <textarea
                    rows={2}
                    maxLength={600}
                    required
                    value={updateNote}
                    onChange={(e) => setUpdateNote(e.target.value)}
                    placeholder="Share what you worked on today..."
                    className="field-input resize-y text-xs"
                  />
                  <Button type="submit" size="sm" disabled={postingUpdate || compressing}>
                    {postingUpdate && <Loader2 size={13} className="animate-spin" />}
                    Post update
                  </Button>
                </form>
              )}

              <div className="mt-5 space-y-4">
                {updates.length ? (
                  updates.map((u) => (
                    <article
                      key={u.id}
                      className="overflow-hidden rounded-2xl border border-sand-200 bg-ivory"
                    >
                      {u.imageDataUrl && (
                        <img
                          src={u.imageDataUrl}
                          alt={`${u.stage} progress`}
                          className="max-h-72 w-full object-cover"
                        />
                      )}
                      <div className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-clay-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-clay-700">
                            {u.stage}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-taupe">
                              {formatDateTime(u.createdAt)}
                            </span>
                            {u.authorId === user.uid && (
                              <button
                                type="button"
                                aria-label="Delete update"
                                onClick={async () => {
                                  try {
                                    await deleteOrderUpdate(order.id, u.id)
                                    toast('Update deleted.')
                                  } catch (err) {
                                    toast(err.message, 'error')
                                  }
                                }}
                                className="rounded p-1 text-taupe hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-espresso">{u.note}</p>
                      </div>
                    </article>
                  ))
                ) : (
                  <p className="py-5 text-center text-xs text-taupe">
                    Workshop photos and milestone notes will appear here once crafting begins.
                  </p>
                )}
              </div>
            </section>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Status timeline */}
          <section className="editorial-card rounded-2xl p-5 sm:p-6">
            <h2 className="font-display text-lg font-medium text-espresso">Commission timeline</h2>
            {order.status === 'Cancelled' ? (
              <p className="mt-3 rounded-xl border border-sand-300 bg-sand-100 px-3.5 py-3 text-xs text-walnut">
                This commission was cancelled.
              </p>
            ) : (
              <ol className="mt-5 space-y-0">
                {TIMELINE.map((step, i) => {
                  const done = i <= currentIdx
                  const active = i === currentIdx
                  return (
                    <li key={step} className="flex gap-3">
                      <div className="flex w-5 shrink-0 flex-col items-center">
                        <span
                          className={`grid h-5 w-5 place-items-center rounded-full ${
                            done
                              ? 'bg-clay-500 text-ivory'
                              : 'border-2 border-sand-300 bg-ivory text-sand-400'
                          }`}
                        >
                          {i < currentIdx ? (
                            <Check size={11} strokeWidth={3} />
                          ) : (
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          )}
                        </span>
                        {i < TIMELINE.length - 1 && (
                          <span
                            className={`my-1 min-h-6 w-px flex-1 ${
                              i < currentIdx ? 'bg-clay-500/60' : 'bg-sand-300'
                            }`}
                          />
                        )}
                      </div>
                      <div className="pb-4">
                        <p
                          className={`text-xs font-semibold ${
                            done ? 'text-espresso' : 'text-taupe'
                          }`}
                        >
                          {step}
                        </p>
                        {active && (
                          <p className="mt-0.5 text-[11px] text-walnut">
                            {step === 'New Request' && 'Open for quotes from local makers.'}
                            {step === 'Accepted' && 'Maker assigned — ready to begin crafting.'}
                            {step === 'In Progress' && 'Currently being handcrafted in the studio.'}
                            {step === 'Ready to Deliver' && 'Finished piece awaiting customer review.'}
                            {step === 'Completed' && 'Delivered and completed in demo flow.'}
                          </p>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ol>
            )}

            {isAssignedArtisan && nextStatus && (
              <Button
                className="mt-2 w-full"
                onClick={() => onAdvanceOrder(order, nextStatus)}
              >
                Move to {nextStatus} <ArrowRight size={15} />
              </Button>
            )}

            {isCustomer && ['New Request', 'Accepted'].includes(order.status) && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 w-full text-red-700 hover:bg-red-50"
                onClick={() => onCancelOrder(order)}
              >
                Cancel commission
              </Button>
            )}
          </section>

          {/* Real-time Chat */}
          <section className="editorial-card flex min-h-[340px] flex-col rounded-2xl p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-sand-200 pb-3.5">
              <div>
                <h2 className="font-display text-lg font-medium text-espresso">Order messages</h2>
                <p className="text-[11px] text-walnut">Synced live in Firestore</p>
              </div>
              <MessageCircle size={18} className="text-clay-600" />
            </div>

            {canChat ? (
              <>
                <div className="flex max-h-72 flex-1 flex-col gap-2.5 overflow-y-auto pr-1">
                  {messages.length ? (
                    messages.map((m) => {
                      const mine = m.senderId === user.uid
                      return (
                        <div
                          key={m.id}
                          className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                              mine
                                ? 'rounded-br-sm bg-espresso text-ivory'
                                : 'rounded-bl-sm bg-sand-200 text-espresso'
                            }`}
                          >
                            {!mine && (
                              <p className="mb-0.5 text-[10px] font-bold text-clay-700">
                                {m.senderName}
                              </p>
                            )}
                            <p className="whitespace-pre-wrap">{m.text}</p>
                          </div>
                          <span className="mt-0.5 px-1 text-[10px] text-taupe">
                            {formatRelativeTime(m.createdAt)}
                          </span>
                        </div>
                      )
                    })
                  ) : (
                    <p className="py-10 text-center text-xs text-taupe">
                      No messages yet. Say hello to confirm details!
                    </p>
                  )}
                  <div ref={messagesEndRef} />
                </div>
                <form
                  onSubmit={handleSendChat}
                  className="mt-4 flex gap-2 border-t border-sand-200 pt-3.5"
                >
                  <input
                    type="text"
                    maxLength={1000}
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.nativeEvent.isComposing) e.preventDefault()
                    }}
                    placeholder="Write a message..."
                    aria-label="Order message"
                    className="field-input py-2.5 text-xs"
                  />
                  <Button
                    type="submit"
                    disabled={sendingChat || !chatText.trim()}
                    aria-label="Send message"
                    className="px-3.5"
                  >
                    {sendingChat ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  </Button>
                </form>
              </>
            ) : (
              <p className="my-auto py-8 text-center text-xs leading-relaxed text-taupe">
                Send a quote above to unlock direct messaging with {order.customerName}.
              </p>
            )}
          </section>

          {/* Payment & Review */}
          <section className="editorial-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-medium text-espresso">Payment summary</h2>
                <p className="mt-0.5 text-xs text-walnut">
                  {order.paymentStatus === 'demo_paid'
                    ? `Completed in demo via ${order.paymentMethod || 'UPI'}`
                    : order.agreedPrice
                      ? 'Pay when you’re happy with the finished craft.'
                      : 'Final price is set once you accept a quote.'}
                </p>
              </div>
              <ShieldCheck size={19} className="shrink-0 text-sage-600" />
            </div>

            <div className="my-4 space-y-2 border-y border-sand-200 py-4 text-xs">
              <div className="flex justify-between">
                <span className="text-walnut">
                  {order.agreedPrice ? 'Agreed price' : 'Customer budget'}
                </span>
                <span className="font-semibold text-espresso">
                  {formatINR(order.agreedPrice || order.budget)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-walnut">Payment status</span>
                <span
                  className={`font-semibold ${
                    order.paymentStatus === 'demo_paid' ? 'text-sage-700' : 'text-ochre-600'
                  }`}
                >
                  {order.paymentStatus === 'demo_paid' ? 'Completed (demo)' : 'Not paid yet'}
                </span>
              </div>
            </div>

            {isCustomer && order.status === 'Ready to Deliver' && (
              <Button className="w-full" onClick={() => onPay(order)}>
                <CreditCard size={15} /> Complete demo checkout
              </Button>
            )}

            {order.status === 'Completed' && order.review && (
              <div className="rounded-xl border border-sage-100 bg-sage-50/70 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sage-700">
                  Customer review
                </p>
                <div className="mt-1.5">
                  <StarRating value={order.review.rating} showValue />
                </div>
                {order.review.comment && (
                  <p className="mt-2 text-xs leading-relaxed text-espresso">
                    “{order.review.comment}”
                  </p>
                )}
              </div>
            )}

            {isCustomer && order.status === 'Completed' && !order.review && (
              <Button variant="secondary" className="w-full" onClick={() => onReview(order)}>
                <Star size={15} /> Leave a review
              </Button>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
