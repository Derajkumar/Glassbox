import { useMemo, useState } from 'react'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Bell, Check, CheckCircle2,
  ChevronDown, ChevronRight, Clock3, CreditCard, Hammer, Heart, ImagePlus,
  IndianRupee, Layers3, LogOut, Menu, MessageCircle, PackageCheck, Plus,
  Send, ShieldCheck, Sparkles, Star, Upload, UserRound, Wallet, X, Zap,
} from 'lucide-react'

const photos = {
  lamp: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=85',
  owl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=85',
  craft: 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=800&q=85',
}

const steps = [
  { n: '01', title: 'Share your idea', copy: 'Upload a sketch, photo, or just describe what you have in mind.', icon: Upload, visual: 'Your idea, your way', detail: 'Add a photo, sketch, or description' },
  { n: '02', title: 'Meet your artisan', copy: 'A skilled local maker reviews your design and sends a fair quote.', icon: UserRound, visual: 'A custom request', detail: 'Your idea is shared with local makers' },
  { n: '03', title: 'Watch it come to life', copy: 'Get thoughtful updates and photos as your piece takes shape.', icon: Hammer, visual: 'Making in progress', detail: 'Follow updates from your artisan' },
  { n: '04', title: 'Love it? Make it yours.', copy: 'Review the finished work, then pay securely when you’re happy.', icon: Star, visual: 'Review and payment', detail: 'Agree on a price before checkout' },
  { n: '05', title: 'Made just for you', copy: 'A one-of-a-kind piece, made with care and sent to your door.', icon: PackageCheck, visual: 'Handmade for you', detail: 'A custom piece, made to your brief' },
]

function Logo({ onClick, light = false }) {
  return <button onClick={onClick} className={`inline-flex items-center gap-2.5 ${light ? 'text-white' : 'text-ink'}`} aria-label="Glassbox home">
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-purple text-white shadow-md shadow-purple/20">
      <Layers3 size={21} strokeWidth={2.2} />
    </span>
    <span className="font-display text-[21px] font-extrabold tracking-[-1px]">Glassbox</span>
  </button>
}

function Button({ children, onClick, variant = 'primary', className = '', type = 'button', disabled = false }) {
  const variants = {
    primary: 'gradient-button text-white',
    secondary: 'border border-violet-200 bg-white text-purple hover:border-purple/40 hover:bg-violet-50',
    ghost: 'text-slate-600 hover:bg-violet-50 hover:text-purple',
    white: 'bg-white text-purple hover:bg-violet-50',
  }
  return <button type={type} onClick={onClick} disabled={disabled} className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}>{children}</button>
}

function StatusPill({ status }) {
  const styles = status === 'Ready to Deliver'
    ? 'bg-emerald-50 text-emerald-700'
    : status === 'In Progress'
      ? 'bg-blue-50 text-blue-700'
      : status === 'Accepted'
        ? 'bg-violet-50 text-purple'
        : status === 'Completed'
          ? 'bg-emerald-50 text-emerald-700'
          : 'bg-amber-50 text-amber-700'
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${styles}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{status}</span>
}

function Header({ page, navigate, role, setRole, onAuth }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const appMode = page === 'customer' || page === 'artisan' || page === 'order'
  const go = (dest) => { navigate(dest); setMenuOpen(false) }
  return <header className="sticky top-0 z-40 border-b border-violet-100/80 bg-white/90 backdrop-blur-xl">
    <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8">
      <Logo onClick={() => go('home')} />
      {appMode ? <div className="hidden items-center gap-1 rounded-xl bg-violet-50 p-1 sm:flex">
        <button onClick={() => { setRole('customer'); go('customer') }} className={`rounded-lg px-4 py-2 text-xs font-bold transition ${role === 'customer' ? 'bg-white text-purple shadow-sm' : 'text-slate-500'}`}>Customer view</button>
        <button onClick={() => { setRole('artisan'); go('artisan') }} className={`rounded-lg px-4 py-2 text-xs font-bold transition ${role === 'artisan' ? 'bg-white text-purple shadow-sm' : 'text-slate-500'}`}>Artisan view</button>
      </div> : <nav className="hidden items-center gap-8 md:flex">
        <button onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })} className="text-sm font-semibold text-slate-600 hover:text-purple">How it works</button>
        <button onClick={() => document.getElementById('artisans')?.scrollIntoView({ behavior: 'smooth' })} className="text-sm font-semibold text-slate-600 hover:text-purple">Our makers</button>
        <button onClick={() => go('artisan')} className="text-sm font-semibold text-slate-600 hover:text-purple">For artisans</button>
      </nav>}
      <div className="hidden items-center gap-3 md:flex">
        {appMode ? <>
          <button className="relative grid h-10 w-10 place-items-center rounded-xl text-slate-500 hover:bg-violet-50" aria-label="Notifications"><Bell size={18} /></button>
          <button onClick={() => onAuth()} className="flex items-center gap-2 rounded-xl border border-slate-100 py-1.5 pl-1.5 pr-3 hover:bg-violet-50">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-lavender text-purple"><UserRound size={16} /></span><span className="text-xs font-bold text-ink">Your profile</span><ChevronDown size={14} className="text-slate-400" />
          </button>
        </> : <>
          <button onClick={() => onAuth()} className="px-3 py-2 text-sm font-bold text-ink hover:text-purple">Log in</button>
          <Button onClick={() => onAuth('customer')} className="px-4 py-2.5">Get started <ArrowRight size={15} /></Button>
        </>}
      </div>
      <button onClick={() => setMenuOpen(!menuOpen)} className="grid h-10 w-10 place-items-center rounded-xl text-ink md:hidden" aria-label="Toggle navigation">{menuOpen ? <X size={21} /> : <Menu size={21} />}</button>
    </div>
    {menuOpen && <div className="border-t border-violet-100 bg-white px-5 py-4 shadow-lg md:hidden">
      {appMode ? <div className="flex gap-2">
        <Button variant={role === 'customer' ? 'primary' : 'secondary'} className="flex-1 px-2 py-2.5" onClick={() => { setRole('customer'); go('customer') }}>Customer</Button>
        <Button variant={role === 'artisan' ? 'primary' : 'secondary'} className="flex-1 px-2 py-2.5" onClick={() => { setRole('artisan'); go('artisan') }}>Artisan</Button>
      </div> : <div className="flex flex-col gap-1">
        <button onClick={() => { go('home'); setTimeout(() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' }), 100) }} className="rounded-lg px-3 py-3 text-left text-sm font-semibold">How it works</button>
        <button onClick={() => go('artisan')} className="rounded-lg px-3 py-3 text-left text-sm font-semibold">Join as an artisan</button>
        <button onClick={() => onAuth()} className="rounded-lg px-3 py-3 text-left text-sm font-semibold text-purple">Log in / Sign up</button>
      </div>}
    </div>}
  </header>
}

function Landing({ navigate, onAuth }) {
  return <div className="fade-up">
    <section className="relative overflow-hidden bg-lavender">
      <div className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-purple/5 blur-3xl" />
      <div className="absolute right-0 top-0 h-full w-[46%] subtle-grid opacity-50" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-12 md:grid-cols-[1.02fr_.98fr] md:gap-8 md:pb-24 md:pt-20 lg:px-8">
        <div className="relative z-10 max-w-xl">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-purple/10 bg-white/80 px-3.5 py-2 text-xs font-bold text-purple"><Sparkles size={14} /> Made by hand. Made for you.</span>
          <h1 className="font-display text-[42px] font-extrabold leading-[1.09] tracking-[-2.2px] text-ink sm:text-5xl lg:text-[62px]">Share your craft.<br /><span className="text-purple">Get it designed.</span></h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-slate-600 md:text-lg md:leading-8">Your idea deserves to be made by hand. Connect with local artisans to bring your custom handicraft to life — at a fair, honest price.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button onClick={() => onAuth('customer')}>Upload your design <ArrowRight size={16} /></Button>
            <Button variant="secondary" onClick={() => navigate('artisan')}>Join as an artisan <ArrowUpRight size={16} /></Button>
          </div>
          <div className="mt-9 flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-white text-purple shadow-sm"><Heart size={16} /></span><div><p className="text-sm font-bold text-ink">Made with care, not mass-produced</p><p className="mt-0.5 text-xs text-slate-500">A marketplace for local makers</p></div></div>
        </div>
        <div className="relative mx-auto h-[360px] w-full max-w-[500px] md:h-[500px]">
          <div className="absolute right-3 top-2 h-[82%] w-[78%] rounded-[36px] bg-[#e6dfff]" />
          <img src={photos.lamp} alt="Warm handcrafted wooden lamp" className="absolute right-0 top-0 h-[78%] w-[78%] rounded-[30px] object-cover shadow-2xl shadow-indigo-950/15" />
          <img src={photos.owl} alt="Hand-carved owl keepsake" className="absolute bottom-1 left-0 h-[45%] w-[47%] rounded-[26px] border-[7px] border-lavender object-cover shadow-xl" />
          <div className="absolute bottom-8 right-1 flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-xl shadow-indigo-950/10 sm:right-0">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><Heart size={20} fill="currentColor" /></span>
            <div><p className="text-xs font-bold text-ink">Made just for you</p><p className="mt-0.5 text-[11px] text-slate-500">By a local artisan, with love</p></div>
          </div>
          <span className="absolute left-[8%] top-[12%] -z-0 grid h-12 w-12 place-items-center rounded-2xl bg-white text-purple shadow-lg"><Sparkles size={21} /></span>
        </div>
      </div>
    </section>

    <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-2xl text-center"><span className="text-xs font-extrabold uppercase tracking-[.2em] text-purple">Simple as it should be</span><h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-ink md:text-4xl">From your imagination<br className="hidden sm:block" /> to someone’s hands</h2><p className="mt-4 text-slate-500">A few thoughtful steps between “what if?” and “it’s here.”</p></div>
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {steps.map(({ n, title, copy, icon: Icon, visual, detail }) => <article key={n} className="group rounded-2xl border border-violet-100 bg-white p-5 transition hover:-translate-y-1 hover:shadow-soft">
          <div className="mb-5 flex items-center justify-between"><span className="text-xs font-extrabold tracking-widest text-purple">{n}</span><Icon size={18} className="text-violet-400 transition group-hover:text-purple" /></div>
          <div className="mb-5 rounded-xl bg-lavender p-3.5">
            <div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-lg bg-white text-purple"><Icon size={14} /></span><span className="text-[10px] font-bold text-ink">{visual}</span></div>
            <p className="mt-2 pl-9 text-[10px] leading-4 text-slate-500">{detail}</p>
          </div>
          <h3 className="font-display text-base font-extrabold text-ink">{title}</h3><p className="mt-2 text-xs leading-5 text-slate-500">{copy}</p>
        </article>)}
      </div>
    </section>

    <section className="border-y border-violet-100 bg-white py-16">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4"><div><span className="text-xs font-extrabold uppercase tracking-[.2em] text-purple">A little more meaningful</span><h2 className="font-display mt-2 text-3xl font-extrabold text-ink">Good things, made possible.</h2></div><p className="max-w-sm text-sm leading-6 text-slate-500">A marketplace with heart, where every idea finds the right hands.</p></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Sparkles, 'Your design, your way', 'No catalog limits. Start with an idea and make it yours.'],
            [Heart, 'Support local makers', 'Your order helps preserve beautiful skills and livelihoods.'],
            [IndianRupee, 'Fair, honest pricing', 'Custom doesn’t have to mean costly. Agree on a price together.'],
            [ShieldCheck, 'Payment choices', 'Connect a payment provider before enabling live transactions.'],
          ].map(([Icon, title, copy]) => <div key={title} className="flex gap-4 rounded-2xl bg-lavender/70 p-5"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-purple shadow-sm"><Icon size={20} /></span><div><h3 className="font-display font-extrabold text-ink">{title}</h3><p className="mt-1.5 text-xs leading-5 text-slate-500">{copy}</p></div></div>)}
        </div>
      </div>
    </section>

    <section id="artisans" className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 md:grid-cols-2 lg:px-8 lg:py-24">
      <div className="relative mx-auto w-full max-w-lg">
        <img src={photos.craft} alt="Artisan shaping a handmade piece" className="h-[360px] w-full rounded-[28px] object-cover" />
        <div className="absolute -bottom-5 -right-2 rounded-2xl bg-white p-4 shadow-soft sm:right-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-lavender text-purple"><Sparkles size={18} /></span><div><p className="text-sm font-extrabold text-ink">Crafted to your idea</p><p className="text-[11px] text-slate-500">Made by hand, not mass-produced</p></div></div></div>
      </div>
      <div className="pt-4 md:pl-8"><span className="text-xs font-extrabold uppercase tracking-[.2em] text-purple">Why Glassbox?</span><h2 className="font-display mt-3 text-3xl font-extrabold leading-tight tracking-tight text-ink md:text-4xl">Big ideas deserve<br />to be made by hand.</h2><p className="mt-5 max-w-lg text-sm leading-7 text-slate-500">We believe the best things aren’t found on a shelf. They start with you, and come to life through the hands and imagination of a local artisan.</p>
        <ul className="mt-6 space-y-4">{['Turn your ideas into handcrafted reality', 'Empower local artisans and their craft', 'Get beautiful quality at a fair price'].map((x) => <li key={x} className="flex items-center gap-3 text-sm font-bold text-ink"><span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-50 text-emerald-600"><Check size={14} /></span>{x}</li>)}</ul>
        <Button className="mt-8" onClick={() => onAuth('customer')}>Bring your idea to life <ArrowRight size={16} /></Button>
      </div>
    </section>

    <section className="px-5 pb-20 lg:px-8"><div className="relative mx-auto max-w-7xl overflow-hidden rounded-[30px] bg-gradient-to-br from-[#5b45d4] via-[#4f3cc9] to-[#352493] px-7 py-12 text-center text-white md:px-12 md:py-16">
      <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border border-white/10" /><div className="absolute -bottom-40 left-4 h-72 w-72 rounded-full border border-white/10" />
      <Sparkles className="mx-auto mb-4 text-violet-200" size={22} /><h2 className="font-display relative text-3xl font-extrabold md:text-4xl">Your imagination.<br className="sm:hidden" /> Our craftsmanship.</h2><p className="relative mx-auto mt-3 max-w-md text-sm leading-6 text-violet-100">That little idea in your head? Let’s make something wonderful with it.</p><Button variant="white" className="relative mt-7" onClick={() => onAuth('customer')}>Start your custom order <ArrowRight size={16} /></Button>
    </div></section>
    <Footer navigate={navigate} />
  </div>
}

function Footer({ navigate }) {
  return <footer className="border-t border-violet-100 bg-white">  <div id="footer" className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 md:flex-row md:items-center md:justify-between lg:px-8">
    <div><Logo onClick={() => navigate('home')} /><p className="mt-3 text-xs text-slate-500">Share your craft. Get it designed.</p></div>
    <div className="flex flex-wrap gap-x-7 gap-y-3 text-xs font-semibold text-slate-500"><button onClick={() => navigate('home')}>About us</button><button onClick={() => navigate('artisan')}>For artisans</button></div>
    <p className="text-xs text-slate-400">© {new Date().getFullYear()} Glassbox.</p>
  </div></footer>
}

function SideNav({ role, page, navigate }) {
  const links = role === 'customer'
    ? [['customer', 'Overview', Layers3], ['orders', 'My orders', PackageCheck]]
    : [['artisan', 'Overview', Layers3], ['orders', 'Custom requests', Bell]]
  return <aside className="hidden w-60 shrink-0 lg:block">
    <div className="sticky top-[92px] rounded-2xl border border-violet-100 bg-white p-3">
      <p className="px-3 pb-3 pt-2 text-[10px] font-extrabold uppercase tracking-[.18em] text-slate-400">{role === 'customer' ? 'Your workspace' : 'Maker studio'}</p>
      {links.map(([dest, label, Icon]) => <button key={dest} onClick={() => navigate(role === 'customer' ? 'customer' : 'artisan')} className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold transition ${page === dest || (dest === 'customer' && page === 'order') || (role === 'artisan' && page === 'artisan') ? 'bg-lavender text-purple' : 'text-slate-500 hover:bg-slate-50'}`}><Icon size={17} />{label}<ChevronRight size={14} className="ml-auto opacity-50" /></button>)}
      {role === 'artisan' && <button onClick={() => navigate('artisan')} className="mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold text-slate-500 hover:bg-slate-50"><Heart size={17} />My portfolio</button>}
      <div className="my-3 border-t border-slate-100" /><button onClick={() => navigate('home')} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold text-slate-500 hover:bg-slate-50"><LogOut size={17} />Back to home</button>
      <div className="mt-4 rounded-xl bg-lavender p-4"><div className="flex items-center gap-2 text-purple"><Sparkles size={15} /><span className="text-xs font-extrabold">Need help?</span></div><p className="mt-2 text-[11px] leading-5 text-slate-500">Support contact details will be added here.</p></div>
    </div>
  </aside>
}

function PageIntro({ eyebrow, title, copy, action }) {
  return <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-purple">{eyebrow}</p><h1 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{title}</h1><p className="mt-2 text-sm text-slate-500">{copy}</p></div>{action}</div>
}

function RequestForm({ onSubmit, toast }) {
  const [image, setImage] = useState(null)
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Woodwork')
  const [budget, setBudget] = useState('')
  const submit = (event) => {
    event.preventDefault()
    if (!description.trim() && !image) { toast('Add a photo or tell us a little about your idea.'); return }
    if (!budget || Number(budget) <= 0) { toast('Enter a budget greater than ₹0.'); return }
    onSubmit({ name: description.trim() || 'Custom design', category, budget: Number(budget), image: image?.preview })
    setDescription('')
    setImage(null)
    toast('Your idea is out there! We’ll find the right maker.')
  }
  return <form onSubmit={submit} className="glass-card rounded-2xl p-5 sm:p-6">
    <div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-lavender text-purple"><Sparkles size={19} /></span><div><h2 className="font-display font-extrabold text-ink">Your design idea</h2><p className="mt-0.5 text-xs text-slate-500">A few details help us find your perfect maker.</p></div></div>
    <label className="mb-2 block text-xs font-bold text-ink">Show us what you’re imagining <span className="font-normal text-slate-400">(optional if you describe it)</span></label>
    <label className="group relative mb-4 flex min-h-[128px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-violet-200 bg-violet-50/60 text-center transition hover:border-purple/50 hover:bg-violet-50">
      {image ? <><img src={image.preview} alt="Design preview" className="absolute inset-0 h-full w-full object-cover" /><span className="absolute bottom-2 right-2 rounded-lg bg-white/95 px-3 py-1.5 text-[11px] font-bold text-purple shadow">Change image</span></> : <><span className="mb-2 grid h-9 w-9 place-items-center rounded-xl bg-white text-purple shadow-sm"><ImagePlus size={18} /></span><span className="text-xs font-bold text-ink">Drop a photo or sketch here</span><span className="mt-1 text-[10px] text-slate-400">PNG, JPG up to 10 MB</span></>}
      <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; if (file) setImage({ file, preview: URL.createObjectURL(file) }) }} />
    </label>
    <label className="mb-2 block text-xs font-bold text-ink">Or describe your idea</label>
    <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the shape, materials, size, or other details..." rows={3} className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-purple focus:ring-4 focus:ring-purple/10" />
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <label className="text-xs font-bold text-ink">What are we making?
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-medium outline-none focus:border-purple"><option>Woodwork</option><option>Pottery</option><option>Textiles</option><option>Jewellery</option><option>Painting</option><option>Other</option></select>
      </label>
      <label className="text-xs font-bold text-ink">Your comfortable budget <span className="font-normal text-slate-400">up to</span>
        <div className="mt-2 flex h-[46px] items-center gap-2 rounded-xl border border-slate-200 px-3"><IndianRupee size={15} className="text-slate-400" /><input value={budget} min="1" required placeholder="Your maximum budget" onChange={(e) => setBudget(e.target.value)} type="number" className="w-full border-0 text-sm font-bold outline-none placeholder:font-normal placeholder:text-slate-400" /><span className="text-[10px] text-slate-400">INR</span></div>
      </label>
    </div>
    <Button type="submit" className="mt-5 w-full">Find my artisan <ArrowRight size={16} /></Button>
    <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[10px] text-slate-400"><ShieldCheck size={13} /> No payment until you’re happy with your finished piece.</p>
  </form>
}

function OrderCard({ order, onOpen, role, onUpdate, onPay, onReview }) {
  const [quote, setQuote] = useState('')
  return <article className="glass-card overflow-hidden rounded-2xl transition hover:shadow-soft">
    <div className="flex gap-4 p-4 sm:p-5">
      {order.image ? <img src={order.image} alt={order.name} className="h-[90px] w-[90px] shrink-0 rounded-xl object-cover sm:h-[108px] sm:w-[108px]" /> : <span className="grid h-[90px] w-[90px] shrink-0 place-items-center rounded-xl bg-lavender text-purple sm:h-[108px] sm:w-[108px]"><ImagePlus size={24} /></span>}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{order.category}</p><h3 className="font-display mt-1 line-clamp-2 text-sm font-extrabold text-ink sm:text-base">{order.name}</h3></div><StatusPill status={order.status} /></div>
        <p className="mt-2 text-xs text-slate-500">{role === 'artisan' ? 'Customer request' : order.artisan || (order.status === 'New Request' ? 'Finding an artisan' : 'Artisan assigned')}</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-ink">{order.price ? `₹${Number(order.price).toLocaleString('en-IN')} agreed` : `Budget up to ${order.budget}`} <span className="font-normal text-slate-400">· {order.created}</span></p>
          <button onClick={() => onOpen(order)} className="inline-flex items-center gap-1 text-xs font-extrabold text-purple hover:gap-2">View details <ArrowRight size={13} /></button>
        </div>
      </div>
    </div>
    {role === 'artisan' && ['New Request', 'Accepted', 'In Progress', 'Design Approved'].includes(order.status) && <div className="flex gap-2 border-t border-slate-100 px-4 py-3 sm:px-5">
      {order.status === 'New Request' ? <><label className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 text-xs text-slate-500">Quote ₹<input type="number" min="1" value={quote} onChange={(e) => setQuote(e.target.value)} className="w-20 py-2 font-bold text-ink outline-none" aria-label="Your quote in rupees" /></label><Button disabled={!quote || Number(quote) <= 0} onClick={() => onUpdate(order.id, 'Design Approved', Number(quote))} className="px-3 py-2 text-xs">Accept with quote</Button><Button onClick={() => onUpdate(order.id, 'Declined')} variant="secondary" className="px-3 py-2 text-xs">Pass</Button></> :
        <Button onClick={() => onUpdate(order.id, order.status === 'Design Approved' ? 'In Progress' : 'Ready to Deliver')} className="px-3 py-2 text-xs"><Check size={14} />{order.status === 'Design Approved' ? 'Start making' : 'Mark ready'}</Button>}
      <button onClick={() => onOpen(order)} className="ml-auto rounded-lg px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50">Message customer</button>
    </div>}
    {role === 'customer' && order.status === 'Ready to Deliver' && order.price && <div className="flex gap-2 border-t border-slate-100 px-4 py-3 sm:px-5"><Button onClick={() => onPay(order)} className="px-3 py-2 text-xs"><CreditCard size={14} />Make payment</Button></div>}
    {role === 'customer' && order.status === 'Completed' && <div className="flex gap-2 border-t border-slate-100 px-4 py-3 sm:px-5">{!order.reviewed && <Button onClick={() => onReview(order)} variant="secondary" className="px-3 py-2 text-xs"><Star size={14} />Leave a review</Button>}{order.reviewed && <span className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-emerald-700"><Check size={14} />Review shared</span>}</div>}
  </article>
}

function CustomerDashboard({ orders, onSubmit, onOpen, onUpdate, onPay, onReview, toast }) {
  const [filter, setFilter] = useState('All orders')
  const filtered = filter === 'All orders' ? orders : orders.filter((o) => o.status === filter)
  const active = orders.filter((o) => o.status !== 'Completed' && o.status !== 'Declined').length
  return <div className="fade-up">
    <PageIntro eyebrow="Your creative corner" title="Your ideas, made real." copy="Start with an idea and find the right hands to make it." action={<Button onClick={() => document.getElementById('idea-form')?.scrollIntoView({ behavior: 'smooth' })}><Plus size={16} /> New idea</Button>} />
    <div className="mb-7 grid gap-4 sm:grid-cols-3">
      {[['Active orders', active, PackageCheck, 'Orders in progress'], ['Completed orders', orders.filter((o) => o.status === 'Completed').length, Wallet, 'Your finished custom work'], ['Your requests', orders.length, Heart, 'Ideas shared with makers']].map(([label, value, Icon, desc]) => <div key={label} className="glass-card rounded-2xl p-4"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500">{label}</span><span className="grid h-9 w-9 place-items-center rounded-xl bg-lavender text-purple"><Icon size={17} /></span></div><p className="font-display mt-2 text-2xl font-extrabold text-ink">{value}</p><p className="mt-1 text-[11px] text-slate-400">{desc}</p></div>)}
    </div>
    <div className="grid items-start gap-6 xl:grid-cols-[.9fr_1.1fr]">
      <div id="idea-form" className="scroll-mt-24"><RequestForm onSubmit={onSubmit} toast={toast} /></div>
      <div className="space-y-4">
        <div className="flex items-end justify-between gap-3"><div><h2 className="font-display text-lg font-extrabold text-ink">Your orders</h2><p className="mt-1 text-xs text-slate-500">Follow every lovely little detail.</p></div><select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-600 outline-none"><option>All orders</option><option>In Progress</option><option>Design Approved</option><option>Ready to Deliver</option><option>New Request</option></select></div>
        {filtered.length ? filtered.map((order) => <OrderCard key={order.id} order={order} role="customer" onOpen={onOpen} onUpdate={onUpdate} onPay={onPay} onReview={onReview} />) : <div className="rounded-2xl border border-dashed border-violet-200 bg-white p-8 text-center"><PackageCheck className="mx-auto text-violet-300" /><p className="mt-3 text-sm font-bold text-ink">Nothing here just yet</p><p className="mt-1 text-xs text-slate-500">Your custom orders will show up here.</p></div>}
      </div>
    </div>
  </div>
}

function ArtisanDashboard({ orders, onOpen, onUpdate, toast }) {
  const incoming = orders.filter((o) => ['New Request', 'Accepted', 'Design Approved', 'In Progress'].includes(o.status))
  const waiting = orders.filter((o) => o.status === 'New Request').length
  return <div className="fade-up">
    <PageIntro eyebrow="Maker studio" title="Your maker studio" copy="Review custom requests and share your craft with customers." action={<Button variant="secondary" onClick={() => toast('Portfolio editing will be available when storage is connected.')}>Edit portfolio <ArrowUpRight size={15} /></Button>} />
    <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[['New requests', waiting, Bell, 'Requests awaiting your quote'], ['Active orders', incoming.filter((o) => o.status !== 'New Request').length, PackageCheck, 'Orders you are working on'], ['Completed orders', orders.filter((o) => o.status === 'Completed').length, Check, 'Finished custom work'], ['Earnings', `₹${orders.filter((o) => o.status === 'Completed').reduce((total, o) => total + (o.price || 0), 0).toLocaleString('en-IN')}`, IndianRupee, 'From completed orders']].map(([label, value, Icon, desc]) => <div key={label} className="glass-card rounded-2xl p-4"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500">{label}</span><span className="grid h-9 w-9 place-items-center rounded-xl bg-lavender text-purple"><Icon size={17} /></span></div><p className="font-display mt-2 text-2xl font-extrabold text-ink">{value}</p><p className="mt-1 text-[11px] text-slate-400">{desc}</p></div>)}
    </div>
    <div className="grid items-start gap-6 xl:grid-cols-[1.3fr_.7fr]">
      <section><div className="mb-4 flex items-end justify-between"><div><h2 className="font-display text-lg font-extrabold text-ink">Orders to make</h2><p className="mt-1 text-xs text-slate-500">Incoming customer requests.</p></div><span className="rounded-full bg-rose-50 px-3 py-1 text-[11px] font-bold text-rose-600">{waiting} new</span></div>
        <div className="space-y-4">{incoming.length ? incoming.map((order) => <OrderCard key={order.id} order={order} role="artisan" onOpen={onOpen} onUpdate={(id, status, price) => { onUpdate(id, status, price); toast(status === 'Declined' ? 'Request passed along.' : `Order updated: ${status}`) }} />) : <div className="rounded-2xl border border-dashed border-violet-200 bg-white p-8 text-center"><Bell className="mx-auto text-violet-300" /><p className="mt-3 text-sm font-bold text-ink">No custom requests yet</p><p className="mt-1 text-xs text-slate-500">New customer requests will appear here.</p></div>}</div>
      </section>
      <div className="space-y-5">
        <section className="glass-card rounded-2xl p-5"><div className="flex items-center justify-between"><h2 className="font-display font-extrabold text-ink">Your work</h2><button className="text-xs font-bold text-purple" onClick={() => toast('Portfolio editing will be available when storage is connected.')}>See all</button></div><p className="mt-1 text-xs text-slate-500">Showcase your handcrafted work here.</p>
          <div className="mt-4 rounded-xl border border-dashed border-violet-200 bg-violet-50/50 p-5 text-center"><ImagePlus className="mx-auto text-violet-400" size={22} /><p className="mt-2 text-xs font-bold text-ink">Your portfolio is empty</p><p className="mt-1 text-[11px] text-slate-500">Add photos of your own work when portfolio storage is connected.</p></div>
          <Button variant="secondary" className="mt-4 w-full py-2.5 text-xs" onClick={() => toast('Portfolio upload requires connected storage.') }><Plus size={14} />Add to portfolio</Button>
        </section>
        <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#5440cf] to-[#352493] p-5 text-white"><div className="flex items-center gap-2 text-violet-200"><Wallet size={16} /><span className="text-xs font-bold">Your earnings</span></div><p className="font-display mt-3 text-3xl font-extrabold">₹{orders.filter((o) => o.status === 'Completed').reduce((total, o) => total + (o.price || 0), 0).toLocaleString('en-IN')}</p><p className="mt-1 text-[11px] text-violet-200">Based on completed orders</p><Button variant="white" className="mt-4 w-full py-2.5 text-xs" onClick={() => toast('Payout information will be available when payments are connected.')}>Payout information <ArrowRight size={14} /></Button></section>
      </div>
    </div>
  </div>
}

function OrderDetail({ order, role, onBack, onUpdate, onPay, onReview, toast }) {
  const [message, setMessage] = useState('')
  const [progressPhoto, setProgressPhoto] = useState(null)
  const [messages, setMessages] = useState([])
  const timeline = ['Design Approved', 'In Progress', 'Ready to Deliver', 'Completed']
  const current = timeline.indexOf(order.status)
  const send = (e) => { e.preventDefault(); if (!message.trim()) return; setMessages([...messages, { from: role, text: message.trim() }]); setMessage('') }
  return <div className="fade-up">
    <button onClick={onBack} className="mb-5 inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-purple"><ArrowLeft size={15} />Back to your orders</button>
    <PageIntro eyebrow="Custom order" title={order.name} copy={order.category} action={<StatusPill status={order.status} />} />
    <div className="grid items-start gap-5 lg:grid-cols-[1.05fr_.95fr]">
      <div className="space-y-5">
        <section className="glass-card overflow-hidden rounded-2xl">{order.image ? <img src={order.image} alt={order.name} className="h-64 w-full object-cover sm:h-80" /> : <div className="grid h-64 place-items-center bg-lavender text-purple sm:h-80"><ImagePlus size={36} /></div>}<div className="flex flex-wrap items-center justify-between gap-3 p-5"><div><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Design reference</p><p className="mt-1 text-sm font-extrabold text-ink">{order.name}</p><p className="mt-1 text-xs text-slate-500">Customer budget: {order.budget}{order.price ? ` · Agreed price: ₹${Number(order.price).toLocaleString('en-IN')}` : ''}</p></div></div></section>
        <section className="glass-card rounded-2xl p-5"><div className="flex items-center justify-between"><div><h2 className="font-display font-extrabold text-ink">A little progress</h2><p className="mt-1 text-xs text-slate-500">We’ll keep you in the loop at every step.</p></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-lavender text-purple"><Clock3 size={18} /></span></div>
          <div className="mt-6 space-y-0">{timeline.map((step, i) => <div key={step} className="flex gap-3"><div className="flex w-5 shrink-0 flex-col items-center"><span className={`grid h-5 w-5 place-items-center rounded-full ${i <= current ? 'bg-purple text-white' : 'border-2 border-slate-200 bg-white text-slate-300'}`}>{i < current ? <Check size={11} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}</span>{i < timeline.length - 1 && <span className={`my-1 min-h-7 w-px flex-1 ${i < current ? 'bg-purple/40' : 'bg-slate-200'}`} />}</div><div className="pb-5"><p className={`text-xs font-bold ${i <= current ? 'text-ink' : 'text-slate-400'}`}>{step}</p>{i === current && <p className="mt-1 text-[11px] text-slate-500">{step === 'Ready to Deliver' ? 'Your handmade piece is ready for its new home!' : step === 'Completed' ? 'Your handmade piece is on its way. Thank you for supporting a local maker!' : 'Your artisan is working on your custom piece.'}</p>}</div></div>)}</div>
          {role === 'artisan' && !['New Request', 'Ready to Deliver', 'Completed'].includes(order.status) && <Button onClick={() => onUpdate(order.id, order.status === 'Design Approved' ? 'In Progress' : 'Ready to Deliver')} className="w-full py-2.5 text-xs">Update order progress <ArrowRight size={14} /></Button>}
          {role === 'artisan' && <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-violet-200 bg-violet-50/50 px-3 py-2.5 text-xs font-bold text-purple hover:bg-violet-50"><ImagePlus size={15} />Share a progress photo<input type="file" accept="image/*" className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; if (file) setProgressPhoto(URL.createObjectURL(file)) }} /></label>}
          {progressPhoto && <img src={progressPhoto} alt="Work in progress" className="mt-3 h-40 w-full rounded-xl object-cover" />}
        </section>
      </div>
      <div className="space-y-5">
        <section className="glass-card flex min-h-[320px] flex-col rounded-2xl p-5"><div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-lavender text-purple"><UserRound size={18} /></span><div><h2 className="font-display text-sm font-extrabold text-ink">{role === 'customer' ? order.artisan || 'Your artisan' : 'Your customer'}</h2><p className="mt-0.5 text-[11px] text-slate-500">Order messages</p></div><MessageCircle size={17} className="ml-auto text-purple" /></div>
          <div className="flex-1 space-y-3">{messages.length ? messages.map((m, i) => <div key={i} className={`flex ${m.from === role ? 'justify-end' : 'justify-start'}`}><p className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-5 ${m.from === role ? 'rounded-br-sm bg-purple text-white' : 'rounded-bl-sm bg-lavender text-ink'}`}>{m.text}</p></div>) : <p className="py-8 text-center text-xs text-slate-400">Messages about this order will appear here.</p>}</div>
          <form onSubmit={send} className="mt-4 flex gap-2 border-t border-slate-100 pt-4"><input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write a little message..." className="min-w-0 flex-1 rounded-xl bg-slate-50 px-3 py-2.5 text-xs outline-none focus:ring-2 focus:ring-purple/20" /><button aria-label="Send message" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-purple text-white hover:bg-indigo-700"><Send size={15} /></button></form>
        </section>
        <section className="glass-card rounded-2xl p-5"><div className="flex items-center justify-between"><div><h2 className="font-display font-extrabold text-ink">Payment details</h2><p className="mt-1 text-xs text-slate-500">{order.status === 'Completed' ? 'Completed in demo' : order.price ? 'Pay when you’re happy with the result.' : 'Waiting for an artisan quote.'}</p></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><ShieldCheck size={18} /></span></div><div className="my-4 flex justify-between border-t border-slate-100 pt-4 text-sm"><span className="text-slate-500">{order.price ? 'Agreed price' : 'Customer budget'}</span><span className="font-extrabold text-ink">{order.price ? `₹${Number(order.price).toLocaleString('en-IN')}` : order.budget}</span></div><div className="flex justify-between text-xs"><span className="text-slate-500">Payment status</span><span className={`font-bold ${order.status === 'Completed' ? 'text-emerald-600' : 'text-amber-600'}`}>{order.status === 'Completed' ? 'Completed (demo)' : 'Not paid'}</span></div>{order.status === 'Ready to Deliver' && role === 'customer' && order.price && <Button className="mt-4 w-full" onClick={() => onPay(order)}><CreditCard size={15} />Continue to demo checkout</Button>}{order.status === 'Completed' && role === 'customer' && (order.reviewed ? <p className="mt-4 flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-700"><Check size={14} />Review shared</p> : <Button variant="secondary" className="mt-4 w-full" onClick={() => onReview(order)}><Star size={15} />Leave a review</Button>)}</section>
      </div>
    </div>
  </div>
}

function AuthModal({ onClose, onEnter, initialRole }) {
  const [role, setRole] = useState(initialRole || 'customer')
  const [signup, setSignup] = useState(true)
  const [step, setStep] = useState(1)
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm" onClick={onClose}>
    <div onClick={(e) => e.stopPropagation()} className="fade-up relative w-full max-w-md rounded-[26px] bg-white p-6 shadow-2xl sm:p-8">
      <button onClick={onClose} className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-50"><X size={18} /></button>
      <Logo onClick={onClose} /><h2 className="font-display mt-7 text-2xl font-extrabold text-ink">{step === 2 ? 'A little about you' : signup ? 'Make something wonderful.' : 'Welcome back.'}</h2><p className="mt-2 text-sm text-slate-500">{step === 2 ? 'Help us find the right people for your craft.' : 'Join a community that believes in handmade.'}</p>
      {step === 1 && <><div className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-lavender p-1">
        {['customer', 'artisan'].map((r) => <button key={r} onClick={() => setRole(r)} className={`rounded-lg py-2.5 text-xs font-extrabold capitalize ${role === r ? 'bg-white text-purple shadow-sm' : 'text-slate-500'}`}>{r === 'customer' ? 'I have an idea' : 'I make things'}</button>)}
      </div>
      <div className="mt-5 space-y-3"><label className="block text-xs font-bold text-ink">Email address<input type="email" placeholder="Enter your email" className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal outline-none focus:border-purple focus:ring-4 focus:ring-purple/10" /></label><label className="block text-xs font-bold text-ink">Password<input type="password" placeholder="Enter your password" className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal outline-none focus:border-purple focus:ring-4 focus:ring-purple/10" /></label></div>
      <Button className="mt-5 w-full" onClick={() => role === 'artisan' ? setStep(2) : onEnter(role)}>{signup ? 'Create your account' : 'Log in'} <ArrowRight size={15} /></Button></>}
      {step === 2 && <div className="mt-5 space-y-3"><label className="block text-xs font-bold text-ink">Your name<input placeholder="Enter your name" className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal outline-none focus:border-purple" /></label><label className="block text-xs font-bold text-ink">What do you make?<input placeholder="Your craft or skills" className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal outline-none focus:border-purple" /></label><label className="block text-xs font-bold text-ink">Your city<input placeholder="City, state" className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal outline-none focus:border-purple" /></label><Button className="mt-2 w-full" onClick={() => onEnter('artisan')}>Set up my maker profile <ArrowRight size={15} /></Button><button onClick={() => setStep(1)} className="w-full py-2 text-xs font-bold text-slate-400">Back</button></div>}
      {step === 1 && <p className="mt-5 text-center text-xs text-slate-500">{signup ? 'Already part of the community?' : 'New to Glassbox?'} <button onClick={() => setSignup(!signup)} className="font-extrabold text-purple">{signup ? 'Log in' : 'Sign up'}</button></p>}
      <p className="mt-5 text-center text-[10px] leading-4 text-slate-400">Account creation is a preview; authentication is not connected.</p>
    </div>
  </div>
}

function PaymentModal({ order, onClose, onComplete }) {
  const [method, setMethod] = useState('UPI')
  const [complete, setComplete] = useState(false)
  if (complete) return <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"><div className="fade-up w-full max-w-sm rounded-[26px] bg-white p-8 text-center shadow-2xl"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={32} /></span><h2 className="font-display mt-5 text-2xl font-extrabold text-ink">Demo order completed</h2><p className="mt-2 text-sm leading-6 text-slate-500">This demo does not process a real payment. Connect a payment provider to complete a live order.</p><Button className="mt-6 w-full" onClick={() => onComplete(order)}>Continue <ArrowRight size={15} /></Button></div></div>
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm" onClick={onClose}><div onClick={(e) => e.stopPropagation()} className="fade-up w-full max-w-md rounded-[26px] bg-white p-6 shadow-2xl sm:p-8"><div className="flex items-start justify-between"><div><p className="text-[10px] font-extrabold uppercase tracking-widest text-purple">Payment preview</p><h2 className="font-display mt-1 text-2xl font-extrabold text-ink">Make it yours.</h2></div><button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-50"><X size={18} /></button></div>
    <div className="mt-5 flex items-center gap-3 rounded-xl bg-lavender p-3">{order.image ? <img src={order.image} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <span className="grid h-12 w-12 place-items-center rounded-lg bg-white text-purple"><ImagePlus size={18} /></span>}<div className="min-w-0 flex-1"><p className="truncate text-xs font-extrabold text-ink">{order.name}</p><p className="mt-1 text-[10px] text-slate-500">{order.artisan || 'Local artisan'}</p></div><p className="font-display font-extrabold text-ink">₹{Number(order.price).toLocaleString('en-IN')}</p></div>
    <p className="mb-2 mt-6 text-xs font-bold text-ink">Payment method preview</p><div className="space-y-2">{[['UPI', 'UPI', 'Provider integration required'], ['Card', 'Credit / Debit card', 'Card processor integration required']].map(([value, title, sub]) => <button key={value} onClick={() => setMethod(value)} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left ${method === value ? 'border-purple bg-violet-50/60' : 'border-slate-200'}`}><span className={`grid h-9 w-9 place-items-center rounded-lg ${method === value ? 'bg-white text-purple' : 'bg-slate-50 text-slate-400'}`}>{value === 'UPI' ? <Zap size={17} /> : <CreditCard size={17} />}</span><span className="flex-1"><span className="block text-xs font-bold text-ink">{title}</span><span className="mt-0.5 block text-[10px] text-slate-500">{sub}</span></span><span className={`h-4 w-4 rounded-full border ${method === value ? 'border-[5px] border-purple' : 'border-slate-300'}`} /></button>)}</div>
    <div className="my-5 flex justify-between border-t border-slate-100 pt-4 text-sm"><span className="text-slate-500">Total</span><span className="font-extrabold text-ink">₹{Number(order.price).toLocaleString('en-IN')}</span></div><Button className="w-full" onClick={() => setComplete(true)}><ShieldCheck size={16} />Complete demo checkout</Button><p className="mt-3 text-center text-[10px] text-slate-400">Demo checkout · No real payment is processed.</p>
  </div></div>
}

function ReviewModal({ order, onClose, onSubmit }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm" onClick={onClose}><div onClick={(e) => e.stopPropagation()} className="fade-up w-full max-w-sm rounded-[26px] bg-white p-7 shadow-2xl"><button onClick={onClose} className="float-right grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-50"><X size={17} /></button><span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-50 text-amber-500"><Star size={21} fill="currentColor" /></span><h2 className="font-display mt-4 text-xl font-extrabold text-ink">How did it feel?</h2><p className="mt-1 text-xs text-slate-500">Share feedback about your handmade order.</p><div className="mt-5 flex gap-2">{[1, 2, 3, 4, 5].map((n) => <button aria-label={`${n} stars`} key={n} onClick={() => setRating(n)} className={n <= rating ? 'text-amber-400' : 'text-slate-200'}><Star size={27} fill="currentColor" /></button>)}</div><textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Tell us what you loved..." rows={3} className="mt-4 w-full resize-none rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-purple" /><Button disabled={rating === 0} className="mt-4 w-full" onClick={() => onSubmit(order, rating, comment)}>Share my review <Heart size={15} /></Button></div></div>
}

export default function App() {
  const [page, setPage] = useState('home')
  const [role, setRole] = useState('customer')
  const [orders, setOrders] = useState([])
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authRole, setAuthRole] = useState('customer')
  const [paymentOrder, setPaymentOrder] = useState(null)
  const [reviewOrder, setReviewOrder] = useState(null)
  const [toastText, setToastText] = useState('')

  const toast = (text) => { setToastText(text); window.setTimeout(() => setToastText(''), 3000) }
  const navigate = (dest) => { setPage(dest); if (dest === 'artisan') setRole('artisan'); if (dest === 'customer') setRole('customer'); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const openAuth = (preferredRole) => { setAuthRole(preferredRole || role); setAuthOpen(true) }
  const enterApp = (newRole) => { setRole(newRole); setAuthOpen(false); navigate(newRole) }
  const submitRequest = ({ name, category, budget, image }) => {
    const newOrder = { id: crypto.randomUUID(), name, category, budget: `₹${Number(budget).toLocaleString('en-IN')}`, price: null, status: 'New Request', artisan: null, image, created: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) }
    setOrders((current) => [newOrder, ...current])
  }
  const updateOrder = (id, status, price) => setOrders((current) => current.map((order) => order.id === id ? { ...order, status, ...(price ? { price } : {}) } : order))
  const openOrder = (order) => { setSelectedOrder(order); setPage('order'); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const paymentComplete = (order) => { updateOrder(order.id, 'Completed'); setPaymentOrder(null); setSelectedOrder({ ...order, status: 'Completed' }); setPage('order') }
  const reviewComplete = (order, rating) => { setReviewOrder(null); toast(`Thanks for your ${rating}-star review!`); setOrders((current) => current.map((item) => item.id === order.id ? { ...item, reviewed: true } : item)) }
  const ordersForRole = useMemo(() => orders.filter((o) => o.status !== 'Declined'), [orders])

  return <div className="min-h-screen bg-[#f8f7fc] text-ink">
    <Header page={page} navigate={navigate} role={role} setRole={setRole} onAuth={openAuth} />
    {page === 'home' ? <Landing navigate={navigate} onAuth={openAuth} /> :
      <main className="mx-auto flex max-w-7xl gap-7 px-5 py-7 lg:px-8 lg:py-9">
        <SideNav role={role} page={page} navigate={navigate} />
        <div className="min-w-0 flex-1">
          {page === 'customer' && role === 'customer' && <CustomerDashboard orders={ordersForRole} onSubmit={submitRequest} onOpen={openOrder} onUpdate={updateOrder} onPay={setPaymentOrder} onReview={setReviewOrder} toast={toast} />}
          {page === 'artisan' && role === 'artisan' && <ArtisanDashboard orders={ordersForRole} onOpen={openOrder} onUpdate={updateOrder} toast={toast} />}
          {page === 'order' && selectedOrder && <OrderDetail order={orders.find((o) => o.id === selectedOrder.id) || selectedOrder} role={role} onBack={() => navigate(role)} onUpdate={(id, status, price) => { updateOrder(id, status, price); setSelectedOrder((prev) => ({ ...prev, status, ...(price ? { price } : {}) })) }} onPay={setPaymentOrder} onReview={setReviewOrder} toast={toast} />}
        </div>
      </main>}
    {authOpen && <AuthModal initialRole={authRole} onClose={() => setAuthOpen(false)} onEnter={enterApp} />}
    {paymentOrder && <PaymentModal order={paymentOrder} onClose={() => setPaymentOrder(null)} onComplete={paymentComplete} />}
    {reviewOrder && <ReviewModal order={reviewOrder} onClose={() => setReviewOrder(null)} onSubmit={reviewComplete} />}
    {toastText && <div role="status" className="fixed bottom-5 left-1/2 z-[60] flex max-w-[calc(100%-32px)] -translate-x-1/2 items-center gap-2 rounded-xl bg-ink px-4 py-3 text-xs font-semibold text-white shadow-xl fade-up"><CheckCircle2 size={16} className="shrink-0 text-emerald-400" />{toastText}</div>}
  </div>
}
