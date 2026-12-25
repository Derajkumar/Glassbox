import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Hammer,
  MapPin,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
} from 'lucide-react'
import { Avatar, Button, Logo } from './ui'
import { formatINR } from '../utils/format'

const editorialPhotos = {
  lamp: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1100&q=85',
  pottery: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&q=85',
  craft: 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1000&q=85',
  carving: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=85',
}

const steps = [
  {
    n: '01',
    title: 'Brief your idea',
    copy: 'Upload a sketch or reference photo, add dimensions, materials, and a comfortable budget.',
    icon: Upload,
  },
  {
    n: '02',
    title: 'Compare maker quotes',
    copy: 'Local artisans send transparent quotes with turnaround timelines and personal notes.',
    icon: UserRound,
  },
  {
    n: '03',
    title: 'Approve & begin',
    copy: 'Choose the maker who fits your vision. Chat directly about materials and details.',
    icon: MessageCircle,
  },
  {
    n: '04',
    title: 'Watch it take shape',
    copy: 'Receive milestone progress photos as your piece moves from raw material to finish.',
    icon: Hammer,
  },
  {
    n: '05',
    title: 'Review & receive',
    copy: 'Approve the finished craft, complete checkout, and leave a review for the maker.',
    icon: PackageCheck,
  },
]

const curatedDisciplines = [
  ['Woodwork', 'Heirloom lamps, carved decor & bespoke shelving'],
  ['Pottery', 'Wheel-thrown stoneware, tea sets & sculptural vases'],
  ['Textiles', 'Handwoven throws, block prints & embroidered linen'],
  ['Jewellery', 'Small-batch brass, silver & hand-set gemstone pieces'],
]

export default function Landing({
  user,
  makers = [],
  portfolio = [],
  navigate,
  onOpenAuth,
}) {
  const startCustomer = () => (user ? navigate('customer') : onOpenAuth('customer', 'signup'))
  const startArtisan = () => (user ? navigate('artisan') : onOpenAuth('artisan', 'signup'))

  return (
    <div className="fade-up">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-sand-300/80">
        <div className="pointer-events-none absolute right-0 top-0 h-full w-[42%] paper-dots opacity-45" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-12 lg:grid-cols-[1.06fr_.94fr] lg:gap-10 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-clay-100 bg-clay-50 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-clay-700">
              <Sparkles size={13} /> Custom Craft Atelier
            </span>
            <h1 className="font-display mt-6 text-[44px] font-medium leading-[1.04] tracking-[-0.035em] text-espresso sm:text-6xl lg:text-[68px]">
              Share your idea.
              <br />
              Have it <em className="italic text-clay-600">crafted</em>
              <br />
              by hand.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-walnut sm:text-[17px]">
              Glassbox pairs thoughtful commissions with independent local artisans — with real
              quotes, live progress photos, and direct maker conversations from first sketch to
              finished piece.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" onClick={startCustomer}>
                Commission a piece <ArrowRight size={16} />
              </Button>
              <Button size="lg" variant="secondary" onClick={startArtisan}>
                Join as an artisan <ArrowUpRight size={16} />
              </Button>
            </div>
            <div className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-sand-300 pt-6">
              <div>
                <p className="font-display text-2xl font-semibold text-espresso">1:1</p>
                <p className="mt-0.5 text-xs text-walnut">Direct maker chat</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-espresso">100%</p>
                <p className="mt-0.5 text-xs text-walnut">Made to brief</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-espresso">INR</p>
                <p className="mt-0.5 text-xs text-walnut">Transparent quotes</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[520px]">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-7 overflow-hidden rounded-[26px] border border-sand-300 bg-sand-200 shadow-editorial">
                <img
                  src={editorialPhotos.lamp}
                  alt="Warm handcrafted sculptural lamp on linen surface"
                  className="h-[340px] w-full object-cover sm:h-[420px]"
                />
              </div>
              <div className="col-span-5 flex flex-col gap-4 pt-8">
                <div className="overflow-hidden rounded-[22px] border border-sand-300 bg-sand-200 shadow-card">
                  <img
                    src={editorialPhotos.pottery}
                    alt="Hand-thrown ceramic stoneware vessel"
                    className="h-[190px] w-full object-cover sm:h-[225px]"
                  />
                </div>
                <div className="editorial-card rounded-2xl p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-clay-600">
                    Atelier Promise
                  </p>
                  <p className="font-display mt-1.5 text-base font-medium leading-snug text-espresso">
                    No mass-produced catalogs. Every piece begins with your sketch.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Disciplines strip */}
      <section className="border-b border-sand-300/80 bg-ivory/70">
        <div className="mx-auto grid max-w-7xl divide-y divide-sand-300/80 px-5 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:px-8">
          {curatedDisciplines.map(([title, copy]) => (
            <div key={title} className="py-6 sm:px-6 lg:first:pl-0 lg:last:pr-0">
              <p className="font-display text-lg font-medium text-espresso">{title}</p>
              <p className="mt-1 text-xs leading-relaxed text-walnut">{copy}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Process */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-clay-600">
              How it works
            </p>
            <h2 className="font-display mt-3 text-3xl font-medium tracking-[-0.025em] text-espresso sm:text-5xl">
              From rough sketch to <em className="italic">heirloom</em>.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-walnut">
            Five calm, transparent steps connecting you directly with the hands making your piece.
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {steps.map(({ n, title, copy, icon: Icon }) => (
            <article
              key={n}
              className="editorial-card group flex flex-col rounded-2xl p-5 transition duration-200 hover:-translate-y-1 hover:border-sand-400"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-medium text-clay-600">{n}</span>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-sand-100 text-walnut transition group-hover:bg-clay-50 group-hover:text-clay-600">
                  <Icon size={16} strokeWidth={1.8} />
                </span>
              </div>
              <h3 className="font-display mt-6 text-lg font-medium text-espresso">{title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-walnut">{copy}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Live Makers Showcase */}
      <section id="makers" className="border-y border-sand-300/80 bg-sand-100/70 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-clay-600">
                Community makers
              </p>
              <h2 className="font-display mt-2 text-3xl font-medium tracking-[-0.02em] text-espresso sm:text-4xl">
                Meet the artisans on Glassbox.
              </h2>
            </div>
            <Button variant="secondary" size="sm" onClick={startArtisan}>
              Set up your maker profile <ArrowUpRight size={14} />
            </Button>
          </div>

          {makers.length ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {makers.slice(0, 6).map((maker) => (
                <article key={maker.id} className="editorial-card rounded-2xl p-5">
                  <div className="flex items-center gap-3.5">
                    <Avatar name={maker.displayName} src={maker.avatarDataUrl} size="lg" />
                    <div className="min-w-0">
                      <h3 className="font-display truncate text-lg font-medium text-espresso">
                        {maker.displayName}
                      </h3>
                      <p className="truncate text-xs font-semibold text-clay-600">
                        {maker.craft || 'Independent Maker'}
                      </p>
                      {maker.city && (
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-taupe">
                          <MapPin size={11} /> {maker.city}
                        </p>
                      )}
                    </div>
                  </div>
                  {maker.bio && (
                    <p className="mt-4 line-clamp-3 text-xs leading-relaxed text-walnut">
                      {maker.bio}
                    </p>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="editorial-card mt-10 grid items-center gap-8 rounded-[26px] p-6 md:grid-cols-[.9fr_1.1fr] md:p-10">
              <img
                src={editorialPhotos.craft}
                alt="Artisan workspace tools and handcraft materials"
                className="h-64 w-full rounded-2xl object-cover md:h-72"
              />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sage-600">
                  Now welcoming founding makers
                </p>
                <h3 className="font-display mt-2 text-2xl font-medium text-espresso sm:text-3xl">
                  Be among the first studios to showcase your craft.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-walnut">
                  Artisans who join Glassbox get a public maker card, a live portfolio gallery,
                  custom commission alerts, and direct messaging with customers across India.
                </p>
                <Button className="mt-6" onClick={startArtisan}>
                  Open your artisan studio <ArrowRight size={15} />
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Portfolio Gallery */}
      <section id="gallery" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-clay-600">
              From the studio bench
            </p>
            <h2 className="font-display mt-2 text-3xl font-medium tracking-[-0.02em] text-espresso sm:text-4xl">
              Recent handcrafted work.
            </h2>
          </div>
          <Button variant="ghost" size="sm" onClick={startArtisan}>
            Publish your work <ArrowRight size={14} />
          </Button>
        </div>

        {portfolio.length ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {portfolio.slice(0, 8).map((item) => (
              <article
                key={item.id}
                className="editorial-card overflow-hidden rounded-2xl transition hover:-translate-y-1"
              >
                <div className="aspect-[4/3] overflow-hidden bg-sand-200">
                  <img
                    src={item.imageDataUrl}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-clay-600">
                    {item.category}
                  </p>
                  <h3 className="font-display mt-1 truncate text-base font-medium text-espresso">
                    {item.title}
                  </h3>
                  <div className="mt-2 flex items-center justify-between text-xs text-walnut">
                    <span className="truncate">{item.artisanName}</span>
                    {item.priceEstimate ? (
                      <span className="shrink-0 font-semibold text-espresso">
                        from {formatINR(item.priceEstimate)}
                      </span>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              [editorialPhotos.lamp, 'Lighting & Wood', 'Custom turned teak table lamp'],
              [editorialPhotos.pottery, 'Ceramic Studio', 'Wheel-thrown stoneware vessel'],
              [editorialPhotos.carving, 'Fine Art & Decor', 'Hand-finished collector study'],
            ].map(([src, cat, title]) => (
              <div key={title} className="editorial-card overflow-hidden rounded-2xl">
                <div className="aspect-[4/3] overflow-hidden bg-sand-200">
                  <img src={src} alt={title} className="h-full w-full object-cover" />
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-clay-600">
                    {cat}
                  </p>
                  <p className="font-display mt-1 text-base font-medium text-espresso">{title}</p>
                  <p className="mt-1 text-xs text-taupe">Inspiration reference</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Manifesto */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 lg:grid-cols-2 lg:px-8">
        <div className="overflow-hidden rounded-[28px] border border-sand-300 shadow-editorial">
          <img
            src={editorialPhotos.craft}
            alt="Hands crafting a custom piece at a studio table"
            className="h-[340px] w-full object-cover sm:h-[400px]"
          />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-clay-600">
            Why Glassbox
          </p>
          <h2 className="font-display mt-3 text-3xl font-medium leading-tight tracking-[-0.025em] text-espresso sm:text-4xl">
            Every custom piece stays visible — like a glass box.
          </h2>
          <p className="mt-4 text-sm leading-7 text-walnut">
            Commissioning handmade goods should never feel like a black box. Agree on the scope and
            quote up front, chat directly with your maker, and follow photo updates at every stage
            of crafting.
          </p>
          <ul className="mt-6 space-y-3">
            {[
              'Real-time quotes with clear turnaround dates',
              'Shared progress photos & milestone notes on every order',
              'Persistent chat between customer and maker across devices',
              'Demo checkout ready to swap with Razorpay or Stripe later',
            ].map((line) => (
              <li key={line} className="flex items-center gap-3 text-sm font-medium text-espresso">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sage-50 text-sage-600">
                  <Check size={14} strokeWidth={2.5} />
                </span>
                {line}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex items-center gap-2 text-xs text-taupe">
            <ShieldCheck size={15} className="text-sage-600" />
            Powered by Firebase Auth & Cloud Firestore
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="px-5 pb-20 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[30px] bg-espresso px-7 py-14 text-center text-ivory md:px-14 md:py-20">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-ivory/10" />
          <div className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full border border-ivory/10" />
          <p className="relative text-[11px] font-bold uppercase tracking-[0.22em] text-clay-100">
            Begin a piece
          </p>
          <h2 className="font-display relative mx-auto mt-3 max-w-2xl text-3xl font-medium tracking-[-0.02em] sm:text-5xl">
            Your imagination.
            <br />
            An artisan’s <em className="italic text-clay-100">hands</em>.
          </h2>
          <p className="relative mx-auto mt-4 max-w-md text-sm leading-relaxed text-ivory/75">
            Share a photo or a few sentences describing what you’ve been dreaming up and start
            receiving quotes from makers.
          </p>
          <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button size="lg" onClick={startCustomer}>
              Start your custom request <ArrowRight size={16} />
            </Button>
            <Button size="lg" variant="white" onClick={startArtisan}>
              Open maker studio
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-sand-300 bg-ivory">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <Logo onClick={() => navigate('home')} size="sm" />
            <p className="mt-2 text-xs text-taupe">
              Custom handmade goods, crafted openly with local artisans.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-xs font-semibold text-walnut">
            <button
              type="button"
              onClick={() =>
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:text-espresso"
            >
              Process
            </button>
            <button
              type="button"
              onClick={() =>
                document.getElementById('makers')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:text-espresso"
            >
              Makers
            </button>
            <button type="button" onClick={startArtisan} className="hover:text-espresso">
              For artisans
            </button>
          </div>
          <p className="text-xs text-taupe">© {new Date().getFullYear()} Glassbox.</p>
        </div>
      </footer>
    </div>
  )
}
