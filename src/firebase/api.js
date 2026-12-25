import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth'
import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { auth, db, googleProvider, isFirebaseConfigured } from './config'
import {
  localAcceptQuote,
  localAddOrderUpdate,
  localAddPortfolioItem,
  localAdvanceOrderStatus,
  localCancelOrder,
  localCompleteDemoPayment,
  localCreateOrder,
  localDeclineOrder,
  localDeclineQuote,
  localDeleteOrder,
  localDeleteOrderUpdate,
  localDeletePortfolioItem,
  localLogout,
  localMarkAllNotificationsRead,
  localMarkNotificationRead,
  localQuickDemo,
  localSaveUserProfile,
  localSendOrderMessage,
  localSignIn,
  localSignUp,
  localSubmitOrderReview,
  localSubmitQuote,
  localSubscribeAssignedOrders,
  localSubscribeCustomerOrders,
  localSubscribeMakers,
  localSubscribeMessages,
  localSubscribeMyPortfolio,
  localSubscribeNotifications,
  localSubscribeOpenOrders,
  localSubscribeOrder,
  localSubscribeOrderUpdates,
  localSubscribeOwnQuote,
  localSubscribePublicPortfolio,
  localSubscribeQuotes,
  localSubscribeUserProfile,
  localUpdateOrderDetails,
  localWatchAuth,
  localWithdrawQuote,
} from './localStore'

/* ---------- Auth & Profiles ---------- */

export function watchAuth(callback) {
  if (!isFirebaseConfigured || !auth) return localWatchAuth(callback)
  return onAuthStateChanged(auth, callback)
}

export async function signUpWithEmail(payload) {
  if (!isFirebaseConfigured || !auth || !db) return localSignUp(payload)
  const { email, password, displayName, role = 'customer', craft = '', city = '', bio = '' } = payload
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
  const cleanName = (displayName || email.split('@')[0] || 'Maker').trim().slice(0, 80)
  await updateProfile(cred.user, { displayName: cleanName })

  const profile = {
    uid: cred.user.uid,
    email: email.trim().slice(0, 200),
    displayName: cleanName,
    role: role === 'artisan' ? 'artisan' : 'customer',
    isArtisan: role === 'artisan',
    craft: (craft || '').trim().slice(0, 100),
    city: (city || '').trim().slice(0, 100),
    bio: (bio || '').trim().slice(0, 500),
    avatarDataUrl: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }
  await setDoc(doc(db, 'users', cred.user.uid), profile)
  if (profile.isArtisan) {
    await syncMakerStorefront(profile)
  }
  return profile
}

export async function signInWithEmail(payload) {
  if (!isFirebaseConfigured || !auth || !db) return localSignIn(payload)
  const cred = await signInWithEmailAndPassword(auth, payload.email.trim(), payload.password)
  return cred.user
}

export async function signInWithGoogle(preferredRole = 'customer') {
  if (!isFirebaseConfigured || !auth || !db) return localQuickDemo(preferredRole)
  const cred = await signInWithPopup(auth, googleProvider)
  const userRef = doc(db, 'users', cred.user.uid)
  const snap = await getDoc(userRef)
  if (!snap.exists()) {
    const profile = {
      uid: cred.user.uid,
      email: (cred.user.email || '').slice(0, 200),
      displayName: (cred.user.displayName || 'Glassbox Member').slice(0, 80),
      role: preferredRole === 'artisan' ? 'artisan' : 'customer',
      isArtisan: preferredRole === 'artisan',
      craft: '',
      city: '',
      bio: '',
      avatarDataUrl: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }
    await setDoc(userRef, profile)
    if (profile.isArtisan) await syncMakerStorefront(profile)
  }
  return cred.user
}

export async function sendResetEmail(email) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Password reset emails require Firebase Auth. Use local sign-in or connect Firebase.')
  }
  await sendPasswordResetEmail(auth, email.trim())
}

export async function logoutUser() {
  if (!isFirebaseConfigured || !auth) return localLogout()
  await signOut(auth)
}

export function subscribeUserProfile(uid, onData, onError) {
  if (!uid) return () => {}
  if (!isFirebaseConfigured || !db) return localSubscribeUserProfile(uid, onData)
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      onData(snap.exists() ? { id: snap.id, ...snap.data() } : null)
    },
    onError,
  )
}

export async function ensureUserProfile(user, fallbackRole = 'customer') {
  if (!isFirebaseConfigured || !db) return null
  const userRef = doc(db, 'users', user.uid)
  const snap = await getDoc(userRef)
  if (snap.exists()) return { id: snap.id, ...snap.data() }
  const profile = {
    uid: user.uid,
    email: (user.email || '').slice(0, 200),
    displayName: (user.displayName || user.email?.split('@')[0] || 'Glassbox Member').slice(0, 80),
    role: fallbackRole === 'artisan' ? 'artisan' : 'customer',
    isArtisan: fallbackRole === 'artisan',
    craft: '',
    city: '',
    bio: '',
    avatarDataUrl: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }
  await setDoc(userRef, profile)
  return profile
}

async function syncMakerStorefront(profile) {
  const makerRef = doc(db, 'makers', profile.uid)
  if (!profile.isArtisan) {
    try {
      await deleteDoc(makerRef)
    } catch {
      // ignore if doc doesn't exist
    }
    return
  }
  await setDoc(makerRef, {
    uid: profile.uid,
    displayName: (profile.displayName || 'Artisan').trim().slice(0, 80),
    craft: (profile.craft || '').trim().slice(0, 100),
    city: (profile.city || '').trim().slice(0, 100),
    bio: (profile.bio || '').trim().slice(0, 500),
    avatarDataUrl: profile.avatarDataUrl || null,
    updatedAt: serverTimestamp(),
  })
}

export async function saveUserProfile(uid, updates) {
  if (!isFirebaseConfigured || !db) return localSaveUserProfile(uid, updates)
  const ref = doc(db, 'users', uid)
  const snap = await getDoc(ref)
  const existing = snap.exists() ? snap.data() : {}
  const nextProfile = {
    uid,
    email: (existing.email || auth.currentUser?.email || '').slice(0, 200),
    displayName: (updates.displayName ?? existing.displayName ?? 'Member').trim().slice(0, 80),
    role:
      updates.role === 'artisan'
        ? 'artisan'
        : updates.role === 'customer'
          ? 'customer'
          : existing.role || 'customer',
    isArtisan:
      typeof updates.isArtisan === 'boolean' ? updates.isArtisan : Boolean(existing.isArtisan),
    craft: (updates.craft ?? existing.craft ?? '').trim().slice(0, 100),
    city: (updates.city ?? existing.city ?? '').trim().slice(0, 100),
    bio: (updates.bio ?? existing.bio ?? '').trim().slice(0, 500),
    avatarDataUrl:
      updates.avatarDataUrl !== undefined ? updates.avatarDataUrl : existing.avatarDataUrl ?? null,
    createdAt: existing.createdAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  }
  await setDoc(ref, nextProfile)
  if (auth.currentUser && nextProfile.displayName) {
    await updateProfile(auth.currentUser, { displayName: nextProfile.displayName }).catch(() => {})
  }
  await syncMakerStorefront(nextProfile)
  return nextProfile
}

/* ---------- Public Makers & Portfolio ---------- */

export function subscribeMakers(onData, onError) {
  if (!isFirebaseConfigured || !db) return localSubscribeMakers(onData)
  const q = query(collection(db, 'makers'), limit(24))
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export function subscribePublicPortfolio(onData, onError) {
  if (!isFirebaseConfigured || !db) return localSubscribePublicPortfolio(onData)
  const q = query(collection(db, 'portfolioItems'), orderBy('createdAt', 'desc'), limit(24))
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export function subscribeMyPortfolio(uid, onData, onError) {
  if (!uid) {
    onData([])
    return () => {}
  }
  if (!isFirebaseConfigured || !db) return localSubscribeMyPortfolio(uid, onData)
  const q = query(
    collection(db, 'portfolioItems'),
    where('ownerId', '==', uid),
    orderBy('createdAt', 'desc'),
  )
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export async function addPortfolioItem(payload) {
  if (!isFirebaseConfigured || !db) return localAddPortfolioItem(payload)
  const numericPrice =
    payload.priceEstimate === '' || payload.priceEstimate === null
      ? null
      : Number(payload.priceEstimate)
  return addDoc(collection(db, 'portfolioItems'), {
    ownerId: payload.ownerId,
    artisanName: payload.artisanName.trim().slice(0, 80),
    title: payload.title.trim().slice(0, 80),
    category: payload.category,
    description: (payload.description || '').trim().slice(0, 500),
    priceEstimate: numericPrice && numericPrice > 0 ? numericPrice : null,
    imageDataUrl: payload.imageDataUrl,
    createdAt: serverTimestamp(),
  })
}

export async function deletePortfolioItem(itemId) {
  if (!isFirebaseConfigured || !db) return localDeletePortfolioItem(itemId)
  await deleteDoc(doc(db, 'portfolioItems', itemId))
}

/* ---------- Orders ---------- */

export function subscribeCustomerOrders(uid, onData, onError) {
  if (!uid) {
    onData([])
    return () => {}
  }
  if (!isFirebaseConfigured || !db) return localSubscribeCustomerOrders(uid, onData)
  const q = query(
    collection(db, 'orders'),
    where('customerId', '==', uid),
    orderBy('updatedAt', 'desc'),
  )
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export function subscribeOpenOrders(onData, onError) {
  if (!isFirebaseConfigured || !db) return localSubscribeOpenOrders(onData)
  const q = query(
    collection(db, 'orders'),
    where('status', '==', 'New Request'),
    orderBy('createdAt', 'desc'),
    limit(50),
  )
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export function subscribeAssignedOrders(uid, onData, onError) {
  if (!uid) {
    onData([])
    return () => {}
  }
  if (!isFirebaseConfigured || !db) return localSubscribeAssignedOrders(uid, onData)
  const q = query(
    collection(db, 'orders'),
    where('artisanId', '==', uid),
    orderBy('updatedAt', 'desc'),
  )
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export function subscribeOrder(orderId, onData, onError) {
  if (!orderId) {
    onData(null)
    return () => {}
  }
  if (!isFirebaseConfigured || !db) return localSubscribeOrder(orderId, onData)
  return onSnapshot(
    doc(db, 'orders', orderId),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError,
  )
}

export async function createOrder(payload) {
  if (!isFirebaseConfigured || !db) return localCreateOrder(payload)
  const ref = await addDoc(collection(db, 'orders'), {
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
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return ref.id
}

export async function updateOrderDetails(orderId, updates) {
  if (!isFirebaseConfigured || !db) return localUpdateOrderDetails(orderId, updates)
  await updateDoc(doc(db, 'orders', orderId), {
    title: updates.title.trim().slice(0, 100),
    description: (updates.description || '').trim().slice(0, 1500),
    category: updates.category,
    dimensions: (updates.dimensions || '').trim().slice(0, 120),
    material: (updates.material || '').trim().slice(0, 120),
    deadline: (updates.deadline || '').trim().slice(0, 40),
    budget: Number(updates.budget),
    imageDataUrl: updates.imageDataUrl ?? null,
    updatedAt: serverTimestamp(),
  })
}

export async function cancelOrder(orderId) {
  if (!isFirebaseConfigured || !db) return localCancelOrder(orderId)
  await updateDoc(doc(db, 'orders', orderId), {
    status: 'Cancelled',
    updatedAt: serverTimestamp(),
  })
}

export async function deleteOrder(orderId) {
  if (!isFirebaseConfigured || !db) return localDeleteOrder(orderId)
  await deleteDoc(doc(db, 'orders', orderId))
}

export async function declineOrderAsArtisan(orderId, artisanUid) {
  if (!isFirebaseConfigured || !db) return localDeclineOrder(orderId, artisanUid)
  await updateDoc(doc(db, 'orders', orderId), {
    declinedBy: arrayUnion(artisanUid),
    updatedAt: serverTimestamp(),
  })
}

export async function advanceOrderStatus(order, nextStatus, actor) {
  if (!isFirebaseConfigured || !db) return localAdvanceOrderStatus(order, nextStatus, actor)
  await updateDoc(doc(db, 'orders', order.id), {
    status: nextStatus,
    updatedAt: serverTimestamp(),
  })
  if (order.customerId && order.customerId !== actor.uid) {
    await createNotification({
      recipientId: order.customerId,
      actorId: actor.uid,
      type: 'status_updated',
      orderId: order.id,
      title: `Order is now ${nextStatus}`,
      body: `${actor.displayName} moved "${order.title}" to ${nextStatus}.`,
    })
  }
}

export async function completeDemoPayment(order, method, actor) {
  if (!isFirebaseConfigured || !db) return localCompleteDemoPayment(order, method, actor)
  await updateDoc(doc(db, 'orders', order.id), {
    status: 'Completed',
    paymentStatus: 'demo_paid',
    paymentMethod: method,
    updatedAt: serverTimestamp(),
  })
  if (order.artisanId && order.artisanId !== actor.uid) {
    await createNotification({
      recipientId: order.artisanId,
      actorId: actor.uid,
      type: 'payment_completed',
      orderId: order.id,
      title: 'Order completed (demo checkout)',
      body: `${actor.displayName} completed demo checkout (${method}) for "${order.title}".`,
    })
  }
}

export async function submitOrderReview(order, reviewData, actor) {
  if (!isFirebaseConfigured || !db) return localSubmitOrderReview(order, reviewData, actor)
  await updateDoc(doc(db, 'orders', order.id), {
    review: {
      rating: Number(reviewData.rating),
      comment: (reviewData.comment || '').trim().slice(0, 800),
      createdAt: serverTimestamp(),
    },
    updatedAt: serverTimestamp(),
  })
  if (order.artisanId && order.artisanId !== actor.uid) {
    await createNotification({
      recipientId: order.artisanId,
      actorId: actor.uid,
      type: 'review_received',
      orderId: order.id,
      title: `New ${reviewData.rating}-star review`,
      body: `${actor.displayName} reviewed "${order.title}".`,
    })
  }
}

/* ---------- Quotes ---------- */

export function subscribeQuotes(orderId, onData, onError) {
  if (!orderId) {
    onData([])
    return () => {}
  }
  if (!isFirebaseConfigured || !db) return localSubscribeQuotes(orderId, onData)
  const q = query(collection(db, 'orders', orderId, 'quotes'), orderBy('updatedAt', 'desc'))
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export function subscribeOwnQuote(orderId, artisanUid, onData, onError) {
  if (!orderId || !artisanUid) {
    onData(null)
    return () => {}
  }
  if (!isFirebaseConfigured || !db) return localSubscribeOwnQuote(orderId, artisanUid, onData)
  return onSnapshot(
    doc(db, 'orders', orderId, 'quotes', artisanUid),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError,
  )
}

export async function submitQuote(order, artisan, payload) {
  if (!isFirebaseConfigured || !db) return localSubmitQuote(order, artisan, payload)
  const quoteRef = doc(db, 'orders', order.id, 'quotes', artisan.uid)
  const existing = await getDoc(quoteRef)
  await setDoc(quoteRef, {
    artisanId: artisan.uid,
    artisanName: (artisan.displayName || 'Artisan').trim().slice(0, 80),
    artisanCraft: (artisan.craft || '').trim().slice(0, 100),
    artisanCity: (artisan.city || '').trim().slice(0, 100),
    amount: Number(payload.amount),
    turnaroundDays: Number(payload.turnaroundDays),
    note: (payload.note || '').trim().slice(0, 600),
    status: 'pending',
    createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  if (order.customerId && order.customerId !== artisan.uid) {
    await createNotification({
      recipientId: order.customerId,
      actorId: artisan.uid,
      type: 'quote_received',
      orderId: order.id,
      title: existing.exists() ? 'Quote updated' : 'New quote received',
      body: `${artisan.displayName} quoted ₹${Number(payload.amount).toLocaleString('en-IN')} (${payload.turnaroundDays} days) for "${order.title}".`,
    })
  }
}

export async function withdrawQuote(orderId, artisanUid) {
  if (!isFirebaseConfigured || !db) return localWithdrawQuote(orderId, artisanUid)
  await updateDoc(doc(db, 'orders', orderId, 'quotes', artisanUid), {
    status: 'withdrawn',
    updatedAt: serverTimestamp(),
  })
}

export async function acceptQuote(order, quote, customer, otherQuotes = []) {
  if (!isFirebaseConfigured || !db) return localAcceptQuote(order, quote, customer)
  const orderRef = doc(db, 'orders', order.id)
  const acceptedQuoteRef = doc(db, 'orders', order.id, 'quotes', quote.artisanId)

  await runTransaction(db, async (tx) => {
    const orderSnap = await tx.get(orderRef)
    const quoteSnap = await tx.get(acceptedQuoteRef)
    if (!orderSnap.exists()) throw new Error('Order no longer exists.')
    if (!quoteSnap.exists()) throw new Error('Quote no longer exists.')
    if (orderSnap.data().status !== 'New Request') {
      throw new Error('This order has already been accepted or closed.')
    }
    tx.update(orderRef, {
      artisanId: quote.artisanId,
      artisanName: quote.artisanName,
      agreedPrice: Number(quoteSnap.data().amount),
      status: 'Accepted',
      updatedAt: serverTimestamp(),
    })
    tx.update(acceptedQuoteRef, {
      status: 'accepted',
      updatedAt: serverTimestamp(),
    })
  })

  const others = otherQuotes.filter((q) => q.artisanId !== quote.artisanId && q.status === 'pending')
  if (others.length) {
    const batch = writeBatch(db)
    others.forEach((q) => {
      batch.update(doc(db, 'orders', order.id, 'quotes', q.artisanId), {
        status: 'declined',
        updatedAt: serverTimestamp(),
      })
    })
    await batch.commit().catch(() => {})
  }

  await createNotification({
    recipientId: quote.artisanId,
    actorId: customer.uid,
    type: 'quote_accepted',
    orderId: order.id,
    title: 'Your quote was accepted!',
    body: `${customer.displayName} accepted ₹${Number(quote.amount).toLocaleString('en-IN')} for "${order.title}".`,
  })

  for (const q of others) {
    createNotification({
      recipientId: q.artisanId,
      actorId: customer.uid,
      type: 'quote_declined',
      orderId: order.id,
      title: 'Order assigned to another maker',
      body: `"${order.title}" moved ahead with another quote.`,
    }).catch(() => {})
  }
}

export async function declineQuote(order, quote, customer) {
  if (!isFirebaseConfigured || !db) return localDeclineQuote(order, quote, customer)
  await updateDoc(doc(db, 'orders', order.id, 'quotes', quote.artisanId), {
    status: 'declined',
    updatedAt: serverTimestamp(),
  })
  await createNotification({
    recipientId: quote.artisanId,
    actorId: customer.uid,
    type: 'quote_declined',
    orderId: order.id,
    title: 'Quote declined',
    body: `${customer.displayName} declined your quote on "${order.title}".`,
  }).catch(() => {})
}

/* ---------- Messages ---------- */

export function subscribeMessages(orderId, onData, onError) {
  if (!orderId) {
    onData([])
    return () => {}
  }
  if (!isFirebaseConfigured || !db) return localSubscribeMessages(orderId, onData)
  const q = query(collection(db, 'orders', orderId, 'messages'), orderBy('createdAt', 'asc'))
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export async function sendOrderMessage(order, actor, senderRole, text, recipientIdOverride = null) {
  if (!isFirebaseConfigured || !db) {
    return localSendOrderMessage(order, actor, senderRole, text, recipientIdOverride)
  }
  await addDoc(collection(db, 'orders', order.id, 'messages'), {
    senderId: actor.uid,
    senderName: (actor.displayName || 'Member').trim().slice(0, 80),
    senderRole,
    text: text.trim().slice(0, 1000),
    createdAt: serverTimestamp(),
  })
  const recipientId =
    recipientIdOverride || (actor.uid === order.customerId ? order.artisanId : order.customerId)
  if (recipientId && recipientId !== actor.uid) {
    createNotification({
      recipientId,
      actorId: actor.uid,
      type: 'message',
      orderId: order.id,
      title: `Message from ${actor.displayName}`,
      body: text.trim().slice(0, 140),
    }).catch(() => {})
  }
}

/* ---------- Progress Updates ---------- */

export function subscribeOrderUpdates(orderId, onData, onError) {
  if (!orderId) {
    onData([])
    return () => {}
  }
  if (!isFirebaseConfigured || !db) return localSubscribeOrderUpdates(orderId, onData)
  const q = query(collection(db, 'orders', orderId, 'updates'), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export async function addOrderUpdate(order, actor, payload) {
  if (!isFirebaseConfigured || !db) return localAddOrderUpdate(order, actor, payload)
  await addDoc(collection(db, 'orders', order.id, 'updates'), {
    authorId: actor.uid,
    authorName: (actor.displayName || 'Artisan').trim().slice(0, 80),
    note: payload.note.trim().slice(0, 600),
    stage: (payload.stage || 'Crafting').slice(0, 40),
    imageDataUrl: payload.imageDataUrl || null,
    createdAt: serverTimestamp(),
  })
  if (order.customerId && order.customerId !== actor.uid) {
    createNotification({
      recipientId: order.customerId,
      actorId: actor.uid,
      type: 'progress_update',
      orderId: order.id,
      title: `New progress photo: ${payload.stage}`,
      body: `${actor.displayName} posted an update on "${order.title}".`,
    }).catch(() => {})
  }
}

export async function deleteOrderUpdate(orderId, updateId) {
  if (!isFirebaseConfigured || !db) return localDeleteOrderUpdate(orderId, updateId)
  await deleteDoc(doc(db, 'orders', orderId, 'updates', updateId))
}

/* ---------- Notifications ---------- */

export function subscribeNotifications(uid, onData, onError) {
  if (!uid) {
    onData([])
    return () => {}
  }
  if (!isFirebaseConfigured || !db) return localSubscribeNotifications(uid, onData)
  const q = query(
    collection(db, 'notifications'),
    where('recipientId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(30),
  )
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export async function createNotification({ recipientId, actorId, type, orderId = null, title, body = '' }) {
  if (!isFirebaseConfigured || !db || !recipientId || recipientId === actorId) return
  await addDoc(collection(db, 'notifications'), {
    recipientId,
    actorId,
    type,
    orderId,
    title: title.trim().slice(0, 100),
    body: body.trim().slice(0, 300),
    read: false,
    createdAt: serverTimestamp(),
  })
}

export async function markNotificationRead(id) {
  if (!isFirebaseConfigured || !db) return localMarkNotificationRead(id)
  await updateDoc(doc(db, 'notifications', id), { read: true })
}

export async function markAllNotificationsRead(notifications) {
  if (!isFirebaseConfigured || !db) return localMarkAllNotificationsRead(notifications)
  const unread = notifications.filter((n) => !n.read)
  if (!unread.length) return
  const batch = writeBatch(db)
  unread.forEach((n) => batch.update(doc(db, 'notifications', n.id), { read: true }))
  await batch.commit()
}
