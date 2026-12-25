/**
 * Lightweight localStorage-backed adapter implementing the exact same contract
 * as the Firestore/Auth layer when VITE_FIREBASE_* keys are not configured yet.
 * Lets the live GitHub Pages app work end-to-end immediately with persistence
 * across refreshes and live Customer ↔ Artisan sync inside the browser.
 */

const DB_KEY = 'glassbox_local_db_v1'
const AUTH_KEY = 'glassbox_local_user_uid'

const listeners = new Set()

function uid(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

function nowMs() {
  return Date.now()
}

function emptyDb() {
  return {
    users: {},
    makers: {},
    portfolioItems: [],
    orders: [],
    quotes: {}, // { [orderId]: { [artisanId]: quote } }
    messages: {}, // { [orderId]: message[] }
    updates: {}, // { [orderId]: update[] }
    notifications: [],
  }
}

function readDb() {
  try {
    const raw = window.localStorage.getItem(DB_KEY)
    if (!raw) return emptyDb()
    const parsed = JSON.parse(raw)
    return { ...emptyDb(), ...parsed }
  } catch {
    return emptyDb()
  }
}

function writeDb(db) {
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch {
    throw new Error('Browser storage is full. Try deleting old photos or using a smaller image.')
  }
  emit()
}

function emit() {
  listeners.forEach((fn) => {
    try {
      fn()
    } catch {
      // ignore subscriber errors
    }
  })
}

function subscribe(fn) {
  listeners.add(fn)
  fn()
  const onStorage = (e) => {
    if (e.key === DB_KEY || e.key === AUTH_KEY) fn()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(fn)
    window.removeEventListener('storage', onStorage)
  }
}

function currentUid() {
  try {
    return window.localStorage.getItem(AUTH_KEY) || null
  } catch {
    return null
  }
}

function setCurrentUid(id) {
  try {
    if (id) window.localStorage.setItem(AUTH_KEY, id)
    else window.localStorage.removeItem(AUTH_KEY)
  } catch {
    // ignore
  }
  emit()
}

function toAuthUser(profile) {
  if (!profile) return null
  return {
    uid: profile.uid,
    email: profile.email,
    displayName: profile.displayName,
    isLocal: true,
  }
}

function pushNotification(db, { recipientId, actorId, type, orderId = null, title, body = '' }) {
  if (!recipientId || recipientId === actorId) return
  db.notifications.unshift({
    id: uid('ntf'),
    recipientId,
    actorId,
    type,
    orderId,
    title: title.trim().slice(0, 100),
    body: body.trim().slice(0, 300),
    read: false,
    createdAt: nowMs(),
  })
  db.notifications = db.notifications.slice(0, 80)
}

function syncMaker(db, profile) {
  if (!profile.isArtisan) {
    delete db.makers[profile.uid]
    return
  }
  db.makers[profile.uid] = {
    id: profile.uid,
    uid: profile.uid,
    displayName: profile.displayName,
    craft: profile.craft || '',
    city: profile.city || '',
    bio: profile.bio || '',
    avatarDataUrl: profile.avatarDataUrl || null,
    updatedAt: nowMs(),
  }
}

/* ---------- Auth & Profiles ---------- */

export function localWatchAuth(cb) {
  return subscribe(() => {
    const id = currentUid()
    const db = readDb()
    cb(id && db.users[id] ? toAuthUser(db.users[id]) : null)
  })
}

export async function localSignUp({ email, password, displayName, role, craft, city, bio }) {
  const cleanEmail = (email || '').trim().toLowerCase()
  if (!cleanEmail) throw new Error('Please enter your email address.')
  if (!password || password.length < 6) throw new Error('Password should be at least 6 characters.')
  const db = readDb()
  const existing = Object.values(db.users).find((u) => u.email?.toLowerCase() === cleanEmail)
  if (existing) throw new Error('An account already exists with this email. Try signing in instead.')

  const id = uid('usr')
  const profile = {
    uid: id,
    id,
    email: cleanEmail,
    password, // local browser demo only; never sent anywhere
    displayName: (displayName || cleanEmail.split('@')[0] || 'Maker').trim().slice(0, 80),
    role: role === 'artisan' ? 'artisan' : 'customer',
    isArtisan: role === 'artisan',
    craft: (craft || '').trim().slice(0, 100),
    city: (city || '').trim().slice(0, 100),
    bio: (bio || '').trim().slice(0, 500),
    avatarDataUrl: null,
    createdAt: nowMs(),
    updatedAt: nowMs(),
  }
  db.users[id] = profile
  syncMaker(db, profile)
  writeDb(db)
  setCurrentUid(id)
  return profile
}

export async function localSignIn({ email, password }) {
  const cleanEmail = (email || '').trim().toLowerCase()
  const db = readDb()
  const user = Object.values(db.users).find((u) => u.email?.toLowerCase() === cleanEmail)
  if (!user || user.password !== password) {
    throw new Error('Incorrect email or password for this browser profile.')
  }
  setCurrentUid(user.uid)
  return toAuthUser(user)
}

export async function localQuickDemo(preferredRole = 'customer') {
  const db = readDb()
  const email = preferredRole === 'artisan' ? 'maker@glassbox.local' : 'guest@glassbox.local'
  let profile = Object.values(db.users).find((u) => u.email === email)
  if (!profile) {
    const id = uid('usr')
    profile = {
      uid: id,
      id,
      email,
      password: null,
      displayName: preferredRole === 'artisan' ? 'Studio Maker' : 'Glassbox Guest',
      role: preferredRole,
      isArtisan: preferredRole === 'artisan',
      craft: preferredRole === 'artisan' ? 'Woodwork & Craft' : '',
      city: preferredRole === 'artisan' ? 'Jaipur, RJ' : '',
      bio: '',
      avatarDataUrl: null,
      createdAt: nowMs(),
      updatedAt: nowMs(),
    }
    db.users[id] = profile
    syncMaker(db, profile)
    writeDb(db)
  }
  setCurrentUid(profile.uid)
  return toAuthUser(profile)
}

export async function localLogout() {
  setCurrentUid(null)
}

export function localSubscribeUserProfile(userId, cb) {
  return subscribe(() => {
    const db = readDb()
    cb(db.users[userId] || null)
  })
}

export async function localSaveUserProfile(userId, updates) {
  const db = readDb()
  const existing = db.users[userId] || { uid: userId, id: userId, email: '', createdAt: nowMs() }
  const next = {
    ...existing,
    displayName: (updates.displayName ?? existing.displayName ?? 'Member').trim().slice(0, 80),
    isArtisan: typeof updates.isArtisan === 'boolean' ? updates.isArtisan : Boolean(existing.isArtisan),
    craft: (updates.craft ?? existing.craft ?? '').trim().slice(0, 100),
    city: (updates.city ?? existing.city ?? '').trim().slice(0, 100),
    bio: (updates.bio ?? existing.bio ?? '').trim().slice(0, 500),
    avatarDataUrl: updates.avatarDataUrl !== undefined ? updates.avatarDataUrl : existing.avatarDataUrl ?? null,
    updatedAt: nowMs(),
  }
  db.users[userId] = next
  syncMaker(db, next)
  writeDb(db)
  return next
}

/* ---------- Makers & Portfolio ---------- */

export function localSubscribeMakers(cb) {
  return subscribe(() => cb(Object.values(readDb().makers)))
}

export function localSubscribePublicPortfolio(cb) {
  return subscribe(() => {
    const list = [...readDb().portfolioItems].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    cb(list)
  })
}

export function localSubscribeMyPortfolio(ownerId, cb) {
  return subscribe(() => {
    const list = readDb()
      .portfolioItems.filter((i) => i.ownerId === ownerId)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    cb(list)
  })
}

export async function localAddPortfolioItem(payload) {
  const db = readDb()
  const item = {
    id: uid('pf'),
    ownerId: payload.ownerId,
    artisanName: payload.artisanName.trim().slice(0, 80),
    title: payload.title.trim().slice(0, 80),
    category: payload.category,
    description: (payload.description || '').trim().slice(0, 500),
    priceEstimate: payload.priceEstimate ? Number(payload.priceEstimate) : null,
    imageDataUrl: payload.imageDataUrl,
    createdAt: nowMs(),
  }
  db.portfolioItems.unshift(item)
  writeDb(db)
  return item
}

export async function localDeletePortfolioItem(itemId) {
  const db = readDb()
  db.portfolioItems = db.portfolioItems.filter((i) => i.id !== itemId)
  writeDb(db)
}

/* ---------- Orders ---------- */

export function localSubscribeCustomerOrders(customerId, cb) {
  return subscribe(() => {
    const list = readDb()
      .orders.filter((o) => o.customerId === customerId)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    cb(list)
  })
}

export function localSubscribeOpenOrders(cb) {
  return subscribe(() => {
    const list = readDb()
      .orders.filter((o) => o.status === 'New Request')
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    cb(list)
  })
}

export function localSubscribeAssignedOrders(artisanId, cb) {
  return subscribe(() => {
    const list = readDb()
      .orders.filter((o) => o.artisanId === artisanId)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    cb(list)
  })
}

export function localSubscribeOrder(orderId, cb) {
  return subscribe(() => {
    const found = readDb().orders.find((o) => o.id === orderId) || null
    cb(found)
  })
}

export async function localCreateOrder(payload) {
  const db = readDb()
  const id = uid('ord')
  const t = nowMs()
  db.orders.unshift({
    id,
    customerId: payload.customerId,
    customerName: payload.customerName.trim().slice(0, 80),
    artisanId: null,
    artisanName: null,
    title: payload.title.trim().slice(0, 100),
    description: (payload.description || '').trim().slice(0, 1500),
    category: payload.category,
    dimensions: (payload.dimensions || '').trim().slice(0, 120),
    material: (payload.material || '').trim().slice(0, 120),
    deadline: (payload.deadline || '').trim().slice(0, 40),
    budget: Number(payload.budget),
    imageDataUrl: payload.imageDataUrl || null,
    status: 'New Request',
    declinedBy: [],
    agreedPrice: null,
    paymentStatus: 'unpaid',
    paymentMethod: null,
    review: null,
    createdAt: t,
    updatedAt: t,
  })
  writeDb(db)
  return id
}

export async function localUpdateOrderDetails(orderId, updates) {
  const db = readDb()
  const order = db.orders.find((o) => o.id === orderId)
  if (!order) throw new Error('Order not found.')
  Object.assign(order, {
    title: updates.title.trim().slice(0, 100),
    description: (updates.description || '').trim().slice(0, 1500),
    category: updates.category,
    dimensions: (updates.dimensions || '').trim().slice(0, 120),
    material: (updates.material || '').trim().slice(0, 120),
    deadline: (updates.deadline || '').trim().slice(0, 40),
    budget: Number(updates.budget),
    imageDataUrl: updates.imageDataUrl ?? null,
    updatedAt: nowMs(),
  })
  writeDb(db)
}

export async function localCancelOrder(orderId) {
  const db = readDb()
  const order = db.orders.find((o) => o.id === orderId)
  if (!order) return
  order.status = 'Cancelled'
  order.updatedAt = nowMs()
  writeDb(db)
}

export async function localDeleteOrder(orderId) {
  const db = readDb()
  db.orders = db.orders.filter((o) => o.id !== orderId)
  writeDb(db)
}

export async function localDeclineOrder(orderId, artisanUid) {
  const db = readDb()
  const order = db.orders.find((o) => o.id === orderId)
  if (!order) return
  order.declinedBy = Array.from(new Set([...(order.declinedBy || []), artisanUid]))
  order.updatedAt = nowMs()
  writeDb(db)
}

export async function localAdvanceOrderStatus(orderRef, nextStatus, actor) {
  const db = readDb()
  const order = db.orders.find((o) => o.id === orderRef.id)
  if (!order) return
  order.status = nextStatus
  order.updatedAt = nowMs()
  pushNotification(db, {
    recipientId: order.customerId,
    actorId: actor.uid,
    type: 'status_updated',
    orderId: order.id,
    title: `Order is now ${nextStatus}`,
    body: `${actor.displayName} moved "${order.title}" to ${nextStatus}.`,
  })
  writeDb(db)
}

export async function localCompleteDemoPayment(orderRef, method, actor) {
  const db = readDb()
  const order = db.orders.find((o) => o.id === orderRef.id)
  if (!order) return
  order.status = 'Completed'
  order.paymentStatus = 'demo_paid'
  order.paymentMethod = method
  order.updatedAt = nowMs()
  pushNotification(db, {
    recipientId: order.artisanId,
    actorId: actor.uid,
    type: 'payment_completed',
    orderId: order.id,
    title: 'Order completed (demo checkout)',
    body: `${actor.displayName} completed demo checkout (${method}) for "${order.title}".`,
  })
  writeDb(db)
}

export async function localSubmitOrderReview(orderRef, { rating, comment }, actor) {
  const db = readDb()
  const order = db.orders.find((o) => o.id === orderRef.id)
  if (!order) return
  order.review = {
    rating: Number(rating),
    comment: (comment || '').trim().slice(0, 800),
    createdAt: nowMs(),
  }
  order.updatedAt = nowMs()
  pushNotification(db, {
    recipientId: order.artisanId,
    actorId: actor.uid,
    type: 'review_received',
    orderId: order.id,
    title: `New ${rating}-star review`,
    body: `${actor.displayName} reviewed "${order.title}".`,
  })
  writeDb(db)
}

/* ---------- Quotes ---------- */

export function localSubscribeQuotes(orderId, cb) {
  return subscribe(() => {
    const map = readDb().quotes[orderId] || {}
    cb(Object.values(map).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)))
  })
}

export function localSubscribeOwnQuote(orderId, artisanUid, cb) {
  return subscribe(() => {
    cb(readDb().quotes[orderId]?.[artisanUid] || null)
  })
}

export async function localSubmitQuote(orderRef, artisan, { amount, turnaroundDays, note }) {
  const db = readDb()
  if (!db.quotes[orderRef.id]) db.quotes[orderRef.id] = {}
  const existing = db.quotes[orderRef.id][artisan.uid]
  db.quotes[orderRef.id][artisan.uid] = {
    id: artisan.uid,
    artisanId: artisan.uid,
    artisanName: (artisan.displayName || 'Artisan').trim().slice(0, 80),
    artisanCraft: (artisan.craft || '').trim().slice(0, 100),
    artisanCity: (artisan.city || '').trim().slice(0, 100),
    amount: Number(amount),
    turnaroundDays: Number(turnaroundDays),
    note: (note || '').trim().slice(0, 600),
    status: 'pending',
    createdAt: existing?.createdAt || nowMs(),
    updatedAt: nowMs(),
  }
  pushNotification(db, {
    recipientId: orderRef.customerId,
    actorId: artisan.uid,
    type: 'quote_received',
    orderId: orderRef.id,
    title: existing ? 'Quote updated' : 'New quote received',
    body: `${artisan.displayName} quoted ₹${Number(amount).toLocaleString('en-IN')} (${turnaroundDays} days) for "${orderRef.title}".`,
  })
  writeDb(db)
}

export async function localWithdrawQuote(orderId, artisanUid) {
  const db = readDb()
  const q = db.quotes[orderId]?.[artisanUid]
  if (!q) return
  q.status = 'withdrawn'
  q.updatedAt = nowMs()
  writeDb(db)
}

export async function localAcceptQuote(orderRef, quote, customer) {
  const db = readDb()
  const order = db.orders.find((o) => o.id === orderRef.id)
  if (!order) throw new Error('Order not found.')
  if (order.status !== 'New Request') throw new Error('This order has already been accepted.')
  const map = db.quotes[orderRef.id] || {}
  const target = map[quote.artisanId]
  if (!target) throw new Error('Quote not found.')

  Object.values(map).forEach((q) => {
    if (q.artisanId === quote.artisanId) q.status = 'accepted'
    else if (q.status === 'pending') q.status = 'declined'
    q.updatedAt = nowMs()
  })
  order.artisanId = quote.artisanId
  order.artisanName = quote.artisanName
  order.agreedPrice = Number(target.amount)
  order.status = 'Accepted'
  order.updatedAt = nowMs()

  pushNotification(db, {
    recipientId: quote.artisanId,
    actorId: customer.uid,
    type: 'quote_accepted',
    orderId: order.id,
    title: 'Your quote was accepted!',
    body: `${customer.displayName} accepted ₹${Number(target.amount).toLocaleString('en-IN')} for "${order.title}".`,
  })
  writeDb(db)
}

export async function localDeclineQuote(orderRef, quote, customer) {
  const db = readDb()
  const q = db.quotes[orderRef.id]?.[quote.artisanId]
  if (!q) return
  q.status = 'declined'
  q.updatedAt = nowMs()
  pushNotification(db, {
    recipientId: quote.artisanId,
    actorId: customer.uid,
    type: 'quote_declined',
    orderId: orderRef.id,
    title: 'Quote declined',
    body: `${customer.displayName} declined your quote on "${orderRef.title}".`,
  })
  writeDb(db)
}

/* ---------- Messages ---------- */

export function localSubscribeMessages(orderId, cb) {
  return subscribe(() => {
    const list = [...(readDb().messages[orderId] || [])].sort(
      (a, b) => (a.createdAt || 0) - (b.createdAt || 0),
    )
    cb(list)
  })
}

export async function localSendOrderMessage(order, actor, senderRole, text, recipientOverride = null) {
  const db = readDb()
  if (!db.messages[order.id]) db.messages[order.id] = []
  db.messages[order.id].push({
    id: uid('msg'),
    senderId: actor.uid,
    senderName: (actor.displayName || 'Member').trim().slice(0, 80),
    senderRole,
    text: text.trim().slice(0, 1000),
    createdAt: nowMs(),
  })
  const recipientId =
    recipientOverride || (actor.uid === order.customerId ? order.artisanId : order.customerId)
  pushNotification(db, {
    recipientId,
    actorId: actor.uid,
    type: 'message',
    orderId: order.id,
    title: `Message from ${actor.displayName}`,
    body: text.trim().slice(0, 140),
  })
  writeDb(db)
}

/* ---------- Progress Updates ---------- */

export function localSubscribeOrderUpdates(orderId, cb) {
  return subscribe(() => {
    const list = [...(readDb().updates[orderId] || [])].sort(
      (a, b) => (b.createdAt || 0) - (a.createdAt || 0),
    )
    cb(list)
  })
}

export async function localAddOrderUpdate(order, actor, { note, stage, imageDataUrl = null }) {
  const db = readDb()
  if (!db.updates[order.id]) db.updates[order.id] = []
  db.updates[order.id].unshift({
    id: uid('upd'),
    authorId: actor.uid,
    authorName: (actor.displayName || 'Artisan').trim().slice(0, 80),
    note: note.trim().slice(0, 600),
    stage: (stage || 'Crafting').slice(0, 40),
    imageDataUrl: imageDataUrl || null,
    createdAt: nowMs(),
  })
  pushNotification(db, {
    recipientId: order.customerId,
    actorId: actor.uid,
    type: 'progress_update',
    orderId: order.id,
    title: `New progress photo: ${stage}`,
    body: `${actor.displayName} posted an update on "${order.title}".`,
  })
  writeDb(db)
}

export async function localDeleteOrderUpdate(orderId, updateId) {
  const db = readDb()
  db.updates[orderId] = (db.updates[orderId] || []).filter((u) => u.id !== updateId)
  writeDb(db)
}

/* ---------- Notifications ---------- */

export function localSubscribeNotifications(recipientId, cb) {
  return subscribe(() => {
    const list = readDb()
      .notifications.filter((n) => n.recipientId === recipientId)
      .slice(0, 30)
    cb(list)
  })
}

export async function localMarkNotificationRead(id) {
  const db = readDb()
  const n = db.notifications.find((item) => item.id === id)
  if (!n) return
  n.read = true
  writeDb(db)
}

export async function localMarkAllNotificationsRead(notifications) {
  const db = readDb()
  const ids = new Set(notifications.filter((n) => !n.read).map((n) => n.id))
  db.notifications.forEach((n) => {
    if (ids.has(n.id)) n.read = true
  })
  writeDb(db)
}
