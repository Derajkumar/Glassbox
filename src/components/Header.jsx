import { useEffect, useId, useRef, useState } from 'react'
import {
  ArrowRight,
  Bell,
  CheckCheck,
  ChevronDown,
  LogOut,
  Menu,
  Settings,
  UserRound,
  X,
} from 'lucide-react'
import { Avatar, Button, Logo } from './ui'
import { formatRelativeTime } from '../utils/format'

export default function Header({
  page,
  navigate,
  role,
  setRole,
  user,
  profile,
  notifications = [],
  onOpenAuth,
  onOpenProfile,
  onLogout,
  onOpenOrder,
  onMarkNotificationRead,
  onMarkAllRead,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const notifWrapRef = useRef(null)
  const accountWrapRef = useRef(null)
  const notifId = useId()
  const accountId = useId()

  const appMode = page === 'customer' || page === 'artisan' || page === 'order'
  const unreadCount = notifications.filter((n) => !n.read).length

  useEffect(() => {
    const closeOnOutside = (e) => {
      if (notifWrapRef.current && !notifWrapRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
      if (accountWrapRef.current && !accountWrapRef.current.contains(e.target)) {
        setAccountOpen(false)
      }
    }
    const closeOnEsc = (e) => {
      if (e.key === 'Escape') {
        setNotifOpen(false)
        setAccountOpen(false)
        setMenuOpen(false)
      }
    }
    document.addEventListener('pointerdown', closeOnOutside)
    document.addEventListener('keydown', closeOnEsc)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside)
      document.removeEventListener('keydown', closeOnEsc)
    }
  }, [])

  const go = (dest) => {
    navigate(dest)
    setMenuOpen(false)
  }

  const scrollToSection = (id) => {
    setMenuOpen(false)
    if (page !== 'home') {
      navigate('home')
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
      }, 120)
      return
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const displayName = profile?.displayName || user?.displayName || user?.email?.split('@')[0] || 'Member'

  return (
    <header className="sticky top-0 z-40 border-b border-sand-300/90 bg-linen/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
        <Logo onClick={() => go('home')} />

        {appMode && user ? (
          <div className="hidden items-center gap-1 rounded-full border border-sand-300 bg-sand-100 p-1 sm:flex">
            <button
              type="button"
              onClick={() => {
                setRole('customer')
                go('customer')
              }}
              aria-pressed={role === 'customer'}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                role === 'customer'
                  ? 'bg-espresso text-ivory shadow-sm'
                  : 'text-walnut hover:text-espresso'
              }`}
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('artisan')
                go('artisan')
              }}
              aria-pressed={role === 'artisan'}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                role === 'artisan'
                  ? 'bg-espresso text-ivory shadow-sm'
                  : 'text-walnut hover:text-espresso'
              }`}
            >
              Artisan Studio
            </button>
          </div>
        ) : (
          <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="text-sm font-medium text-walnut transition hover:text-espresso"
            >
              Process
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('makers')}
              className="text-sm font-medium text-walnut transition hover:text-espresso"
            >
              Makers
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('gallery')}
              className="text-sm font-medium text-walnut transition hover:text-espresso"
            >
              Gallery
            </button>
            <button
              type="button"
              onClick={() => (user ? go('artisan') : onOpenAuth('artisan', 'signup'))}
              className="text-sm font-medium text-walnut transition hover:text-espresso"
            >
              For artisans
            </button>
          </nav>
        )}

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              <div ref={notifWrapRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((prev) => !prev)
                    setAccountOpen(false)
                  }}
                  aria-expanded={notifOpen}
                  aria-controls={notifId}
                  aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
                  className="relative grid h-10 w-10 place-items-center rounded-full border border-sand-300 bg-ivory text-espresso transition hover:border-espresso/40"
                >
                  <Bell size={17} />
                  {unreadCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-clay-500 px-1 text-[10px] font-bold text-ivory">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div
                    id={notifId}
                    className="fade-up absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-sand-300 bg-ivory shadow-lifted sm:w-96"
                  >
                    <div className="flex items-center justify-between border-b border-sand-200 px-4 py-3">
                      <span className="text-xs font-bold uppercase tracking-[0.14em] text-walnut">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={onMarkAllRead}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-clay-600 hover:text-clay-700"
                        >
                          <CheckCheck size={14} /> Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 divide-y divide-sand-200 overflow-y-auto">
                      {notifications.length ? (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false)
                              if (!n.read) onMarkNotificationRead(n.id)
                              if (n.orderId) onOpenOrder(n.orderId)
                            }}
                            className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-sand-100 ${
                              !n.read ? 'bg-clay-50/50' : ''
                            }`}
                          >
                            <span
                              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                !n.read ? 'bg-clay-500' : 'bg-sand-300'
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-espresso">{n.title}</p>
                              {n.body && (
                                <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-walnut">
                                  {n.body}
                                </p>
                              )}
                              <p className="mt-1 text-[10px] text-taupe">
                                {formatRelativeTime(n.createdAt)}
                              </p>
                            </div>
                          </button>
                        ))
                      ) : (
                        <p className="px-4 py-8 text-center text-xs text-taupe">
                          You’re all caught up. Quotes, messages, and updates will appear here.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div ref={accountWrapRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen((prev) => !prev)
                    setNotifOpen(false)
                  }}
                  aria-expanded={accountOpen}
                  aria-controls={accountId}
                  className="flex items-center gap-2.5 rounded-full border border-sand-300 bg-ivory py-1 pl-1 pr-3 transition hover:border-espresso/40"
                >
                  <Avatar name={displayName} src={profile?.avatarDataUrl} size="sm" />
                  <span className="max-w-[110px] truncate text-xs font-semibold text-espresso">
                    {displayName}
                  </span>
                  <ChevronDown size={14} className="text-taupe" />
                </button>

                {accountOpen && (
                  <div
                    id={accountId}
                    className="fade-up absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-sand-300 bg-ivory p-2 shadow-lifted"
                  >
                    <div className="border-b border-sand-200 px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-espresso">{displayName}</p>
                      <p className="truncate text-xs text-taupe">{user.email}</p>
                    </div>
                    <div className="py-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false)
                          go('customer')
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-walnut hover:bg-sand-100 hover:text-espresso"
                      >
                        <UserRound size={15} /> Customer workspace
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false)
                          go('artisan')
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-walnut hover:bg-sand-100 hover:text-espresso"
                      >
                        <Settings size={15} /> Artisan studio
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false)
                          onOpenProfile()
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-walnut hover:bg-sand-100 hover:text-espresso"
                      >
                        <Settings size={15} /> Edit profile
                      </button>
                    </div>
                    <div className="border-t border-sand-200 pt-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false)
                          onLogout()
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <LogOut size={15} /> Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('customer', 'login')}
                className="px-3 py-2 text-sm font-semibold text-espresso transition hover:text-clay-600"
              >
                Sign in
              </button>
              <Button size="sm" onClick={() => onOpenAuth('customer', 'signup')}>
                Start a commission <ArrowRight size={14} />
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          className="grid h-10 w-10 place-items-center rounded-full border border-sand-300 bg-ivory text-espresso md:hidden"
        >
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-sand-300 bg-ivory px-5 py-4 shadow-editorial md:hidden">
          {user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 pb-2">
                <Avatar name={displayName} src={profile?.avatarDataUrl} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-espresso">{displayName}</p>
                  <p className="truncate text-xs text-taupe">{user.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  size="sm"
                  variant={role === 'customer' && appMode ? 'dark' : 'secondary'}
                  onClick={() => {
                    setRole('customer')
                    go('customer')
                  }}
                >
                  Customer
                </Button>
                <Button
                  size="sm"
                  variant={role === 'artisan' && appMode ? 'dark' : 'secondary'}
                  onClick={() => {
                    setRole('artisan')
                    go('artisan')
                  }}
                >
                  Artisan Studio
                </Button>
              </div>
              <div className="flex flex-col gap-1 border-t border-sand-200 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    onOpenProfile()
                  }}
                  className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-walnut hover:bg-sand-100"
                >
                  Edit profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    onLogout()
                  }}
                  className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="rounded-xl px-3 py-3 text-left text-sm font-medium text-espresso hover:bg-sand-100"
              >
                Process
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('makers')}
                className="rounded-xl px-3 py-3 text-left text-sm font-medium text-espresso hover:bg-sand-100"
              >
                Makers
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('gallery')}
                className="rounded-xl px-3 py-3 text-left text-sm font-medium text-espresso hover:bg-sand-100"
              >
                Gallery
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  onOpenAuth('artisan', 'signup')
                }}
                className="rounded-xl px-3 py-3 text-left text-sm font-medium text-espresso hover:bg-sand-100"
              >
                Join as an artisan
              </button>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setMenuOpen(false)
                    onOpenAuth('customer', 'login')
                  }}
                >
                  Sign in
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setMenuOpen(false)
                    onOpenAuth('customer', 'signup')
                  }}
                >
                  Get started
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
