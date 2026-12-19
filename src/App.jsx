import { useEffect, useState } from 'react'
import Starfield from './Starfield.jsx'
import { Reveal, CountUp, Typewriter, Cursor } from './effects.jsx'
import { profile, stats, experience, projects, publications, certificates, skills, snapshot } from './data.js'

const ext = { target: '_blank', rel: 'noopener noreferrer' }

// Tracks the pointer so the .spotlight glow follows the mouse inside a card.
function track(e) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`)
}

function Card({ className = '', children }) {
  return (
    <div onMouseMove={track} className={`glow-border spotlight card-surface rounded-2xl p-6 ${className}`}>
      {children}
    </div>
  )
}

function Eyebrow({ children }) {
  return (
    <p className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/80 px-3 py-1 font-mono text-xs text-accent">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent shadow-[0_0_10px_rgba(94,234,212,0.9)]" />
      {children}
    </p>
  )
}

function Section({ id, eyebrow, title, sub, children }) {
  return (
    <section id={id} className="scroll-mt-20 px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          {eyebrow && <p className="mb-4 font-mono text-xs uppercase tracking-[0.25em] text-accent2">{eyebrow}</p>}
          <h2 className="text-4xl font-extrabold tracking-tight text-white md:text-5xl">{title}</h2>
          {sub && <p className="mb-12 mt-3 max-w-2xl text-lg text-slate-400">{sub}</p>}
        </Reveal>
        <Reveal delay={120}>{children}</Reveal>
      </div>
    </section>
  )
}

const btn =
  'inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition duration-300 hover:-translate-y-0.5'
const btnPrimary = `${btn} bg-gradient-to-r from-accent via-accent2 to-accent text-ink bg-[length:200%_100%] hover:bg-[position:100%_0] hover:shadow-[0_10px_40px_-8px_rgba(129,140,248,0.8)]`
const btnGhost = `${btn} border border-line bg-panel/60 text-slate-100 backdrop-blur hover:border-accent/60 hover:text-accent`

const navLinks = [
  ['#experience', 'Experience'],
  ['#projects', 'Projects'],
  ['#publications', 'Research'],
  ['#skills', 'Skills'],
  ['#contact', 'Contact'],
]

function Nav() {
  const [open, setOpen] = useState(false)
  return (
    <nav className="fixed inset-x-0 top-0 z-30 px-4 pt-4">
      <div className="glass mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl px-5">
        <a href="#top" className="flex items-center gap-2 font-extrabold text-white">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-accent to-accent2 font-mono text-xs text-ink">SM</span>
          {profile.name}
        </a>
        <div className="hidden gap-1 md:flex">
          {navLinks.map(([href, label]) => (
            <a key={href} href={href} className="rounded-lg px-3 py-1.5 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white">
              {label}
            </a>
          ))}
        </div>
        <a href={`mailto:${profile.email}?subject=${encodeURIComponent('Shortlisting: Shrimad Mishra, Software Engineer 3')}`} className="hidden rounded-lg bg-gradient-to-r from-accent to-accent2 px-3 py-1.5 text-sm font-semibold text-ink transition hover:brightness-110 md:inline-block">
          Shortlist me
        </a>
        <button className="text-slate-300 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      </div>
      {open && (
        <div className="glass mx-auto mt-2 flex max-w-6xl flex-col gap-1 rounded-2xl p-3 md:hidden">
          {navLinks.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-slate-300 hover:bg-white/5">{label}</a>
          ))}
        </div>
      )}
    </nav>
  )
}

// A live "agent run" console: steps stream in one by one, looping forever.
const trace = [
  { kind: 'user', text: 'Handle a billing call in Hindi, then escalate if needed.' },
  { kind: 'node', text: 'supervisor → route(intent="billing")' },
  { kind: 'tool', text: 'mcp.fetch_account(customer_id)', out: '→ 200 OK · 42ms' },
  { kind: 'node', text: 'stt → pipecat.stream(lang="hi")' },
  { kind: 'tool', text: 'crm.lookup_invoice()', out: '→ 1 open invoice' },
  { kind: 'node', text: 'tts → reply(audio_fill=true)' },
  { kind: 'done', text: 'resolved in 1.8s · no escalation' },
]

function AgentTrace() {
  const [n, setN] = useState(0)
  useEffect(() => {
    const id = setTimeout(() => setN((v) => (v >= trace.length + 3 ? 0 : v + 1)), n === 0 ? 900 : 700)
    return () => clearTimeout(id)
  }, [n])
  const shown = trace.slice(0, Math.min(n, trace.length))
  return (
    <div className="glow-border relative overflow-hidden rounded-2xl bg-panel/90 font-mono text-[13px] shadow-[0_30px_80px_-30px_rgba(94,234,212,0.35)] backdrop-blur">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-green-400/80" />
        <span className="ml-3 text-xs text-slate-500">agent.run · voicebot-supervisor</span>
        <span className="ml-auto text-[11px] text-accent">● live</span>
      </div>
      <ol className="min-h-[248px] space-y-2.5 p-5">
        {shown.map((s, i) => (
          <li key={i} className="animate-[fadeIn_0.4s_ease-out] flex gap-3">
            <span className={
              s.kind === 'user' ? 'text-accent2' :
              s.kind === 'tool' ? 'text-amber-300' :
              s.kind === 'done' ? 'text-accent' : 'text-slate-500'
            }>
              {s.kind === 'user' ? '›' : s.kind === 'tool' ? '⚙' : s.kind === 'done' ? '✔' : '├'}
            </span>
            <span className="text-slate-200">
              {s.text}
              {s.out && <span className="ml-2 text-slate-500">{s.out}</span>}
            </span>
          </li>
        ))}
        {n < trace.length && (
          <li className="flex gap-3 text-slate-500">
            <span className="text-accent">▍</span>
          </li>
        )}
      </ol>
    </div>
  )
}

function Hero() {
  return (
    <header id="top" onMouseMove={track} className="spotlight relative px-5 pb-20 pt-40 md:pt-44">
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <Eyebrow>{profile.role} · {profile.location}</Eyebrow>
          <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-white md:text-7xl">
            I build
            <br />
            <Typewriter
              words={['AI voicebots.', 'multi-agent systems.', 'Generative AI.', 'real-time platforms.']}
              className="bg-gradient-to-r from-accent via-accent2 to-accent bg-[length:200%_100%] bg-clip-text text-transparent animate-[shimmer_6s_linear_infinite]"
            />
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-400">{profile.summary}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a className={btnPrimary} href={profile.resume} {...ext}>View resume →</a>
            <a className={btnGhost} href={profile.linkedin} {...ext}>LinkedIn</a>
            <a className={btnGhost} href={profile.github} {...ext}>GitHub</a>
          </div>
          <div className="mt-10 flex flex-wrap gap-2">
            {profile.tags.map((t) => (
              <span key={t} className="rounded-full border border-line bg-panel/70 px-3 py-1 text-xs text-slate-300 transition hover:border-accent hover:text-accent">
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-10 -z-10 rounded-full bg-accent/20 blur-3xl" />
          <AgentTrace />
        </div>
      </div>
    </header>
  )
}

function Snapshot() {
  return (
    <section className="px-5 pb-10">
      <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-[1fr_1.2fr]">
        <Reveal>
          <Card className="h-full">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">At a glance</p>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5">
              {snapshot.glance.map((g) => (
                <div key={g.k}>
                  <dt className="text-xs text-slate-500">{g.k}</dt>
                  <dd className="mt-1 text-sm font-semibold text-white">{g.v}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </Reveal>
        <Reveal delay={120}>
          <Card className="h-full">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">Why shortlist me</p>
            <ul className="mt-5 space-y-3">
              {snapshot.shortlist.map((p) => (
                <li key={p} className="flex gap-3 text-sm text-slate-300">
                  <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-md bg-accent/15 text-xs text-accent">✓</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <a className={btnPrimary} href={`mailto:${profile.email}?subject=${encodeURIComponent('Shortlisting: Shrimad Mishra, Software Engineer 3')}`}>Shortlist me →</a>
              <a className={btnGhost} href={profile.resume} {...ext}>Download résumé</a>
            </div>
          </Card>
        </Reveal>
      </div>
    </section>
  )
}

function Marquee() {
  const words = [...skills.flatMap((s) => s.items.split(/,|·/).map((i) => i.trim())).filter(Boolean)]
  const row = [...words, ...words]
  return (
    <div className="marquee border-y border-line bg-panel/40 py-5">
      <div className="flex w-max animate-[marquee_40s_linear_infinite] gap-10 whitespace-nowrap font-mono text-sm text-slate-500">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10">
            {w}
            <span className="text-accent/60">◆</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function Stats() {
  return (
    <section className="px-5 py-20">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.value + s.label} delay={i * 100}>
            <Card className="group h-full">
              <CountUp
                value={s.value}
                className="block bg-gradient-to-r from-accent to-accent2 bg-clip-text text-5xl font-extrabold text-transparent"
              />
              <span className="mt-2 block text-sm leading-snug text-slate-400">{s.label}</span>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Experience() {
  return (
    <Section id="experience" eyebrow="// career log" title="Experience" sub="From chatbot NLU to a production voice-AI platform.">
      <div className="relative ml-3 border-l border-dashed border-line pl-10">
        {experience.map((job) => (
          <div key={job.title + job.when} className="group relative mb-12 last:mb-0">
            <span className="absolute -left-[50px] top-1 grid h-5 w-5 place-items-center rounded-full border border-accent bg-ink shadow-[0_0_14px_rgba(94,234,212,0.5)] transition duration-300 group-hover:scale-125">
              <span className="h-2 w-2 rounded-full bg-accent" />
            </span>
            <Card>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xl font-bold text-white transition group-hover:text-accent">{job.title}</h3>
                <span className="rounded-md bg-white/5 px-2 py-1 font-mono text-xs text-slate-400">{job.when}</span>
              </div>
              <p className="mt-1 font-semibold text-accent2">{job.company}</p>
              {job.note && <p className="mt-1 text-sm text-slate-500">{job.note}</p>}
              <ul className="mt-4 space-y-2 text-slate-300">
                {job.points.map((p) => (
                  <li key={p} className="flex gap-3">
                    <span className="mt-2 h-1 w-1 flex-none rounded-full bg-accent" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Projects() {
  return (
    <Section id="projects" eyebrow="// agents & tools" title="Projects" sub="Selected open-source work.">
      <div className="grid gap-4 md:grid-cols-3">
        {projects.map((p) => (
          <Card key={p.title} className="group flex flex-col">
            <div className="relative mb-6 flex h-28 items-center justify-center overflow-hidden rounded-xl border border-line bg-ink/60">
              <div className="grid-dots absolute inset-0 opacity-60" />
              <span className="relative font-mono text-3xl text-accent/80 transition duration-500 group-hover:scale-110">{'{ }'}</span>
            </div>
            <h3 className="text-lg font-bold text-white">{p.title}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">{p.text}</p>
            <p className="mt-4 font-mono text-xs text-accent2">{p.stack}</p>
            <a href={p.link} {...ext} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent">
              {p.cta} <span className="transition duration-300 group-hover:translate-x-1.5">→</span>
            </a>
          </Card>
        ))}
      </div>
    </Section>
  )
}

function Publications() {
  return (
    <Section id="publications" eyebrow="// research" title="Publications & Certificates" sub="Research and continued learning.">
      {publications.map((p) => (
        <Card key={p.title} className="group mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-md bg-accent/10 px-2 py-1 font-mono text-xs text-accent">{p.venue}</span>
          </div>
          <h3 className="mt-3 text-xl font-bold text-white">{p.title}</h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">{p.text}</p>
          <div className="mt-5 flex flex-wrap gap-6 text-sm font-semibold">
            <a href={p.link} {...ext} className="text-accent">Read the paper →</a>
            {p.code && <a href={p.code} {...ext} className="text-accent2">View code →</a>}
          </div>
        </Card>
      ))}
      <div className="grid gap-4 md:grid-cols-3">
        {certificates.map((c) => (
          <Card key={c.title} className="group flex items-center gap-4 !p-5">
            <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-gradient-to-br from-accent to-accent2 font-bold text-ink transition duration-500 group-hover:rotate-[360deg]">
              ✓
            </span>
            <div>
              <b className="block text-sm text-white">{c.title}</b>
              <span className="text-xs text-slate-400">{c.issuer}</span>
            </div>
          </Card>
        ))}
      </div>
    </Section>
  )
}

function Skills() {
  return (
    <Section id="skills" eyebrow="// stack" title="Skills" sub="What I use day to day.">
      <div className="grid gap-4 md:grid-cols-2">
        {skills.map((s) => (
          <Card key={s.title}>
            <h3 className="font-mono text-sm uppercase tracking-wider text-accent">{s.title}</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {s.items.split(/,|·/).map((i) => i.trim()).filter(Boolean).map((i) => (
                <span
                  key={i}
                  className="cursor-default rounded-lg border border-line bg-ink/60 px-3 py-1.5 text-sm text-slate-300 transition duration-200 hover:-translate-y-0.5 hover:border-accent2 hover:text-white"
                >
                  {i}
                </span>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </Section>
  )
}

function Contact() {
  return (
    <Section id="contact" eyebrow="// connect" title="Let's build something.">
      <div className="glow-border card-surface relative overflow-hidden rounded-3xl p-10 md:p-16">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent2/20 blur-3xl" />
        <p className="relative max-w-2xl text-lg text-slate-300">
          Open to conversations about backend, platform and applied-AI engineering: voice agents, multi-agent orchestration and production infrastructure.
        </p>
        <div className="relative mt-8 flex flex-wrap gap-3">
          <a className={btnPrimary} href={`mailto:${profile.email}`}>{profile.email}</a>
          <a className={btnGhost} href={profile.linkedin} {...ext}>LinkedIn</a>
          <a className={btnGhost} href={profile.github} {...ext}>GitHub</a>
        </div>
      </div>
    </Section>
  )
}

export default function App() {
  return (
    <>
      <div className="aurora" aria-hidden="true" />
      <Starfield />
      <Cursor />
      <div className="relative z-10">
        <Nav />
        <Hero />
        <Snapshot />
        <Marquee />
        <Stats />
        <Experience />
        <Projects />
        <Publications />
        <Skills />
        <Contact />
        <footer className="border-t border-line px-5 py-10 text-center font-mono text-xs text-slate-500">
          © {new Date().getFullYear()} {profile.name} · {profile.education}
        </footer>
      </div>
    </>
  )
}
