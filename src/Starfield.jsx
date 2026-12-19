import { useEffect, useRef } from 'react'

// Background: an agent-orchestration graph where the agents actually move.
// - The supervisor (centre) links to worker agents and sends them packets.
// - Idle agents drift around their station.
// - Assigned agents fly to a task point, leaving a fading trail, then work
//   (a rotating ring) and fly back to their station.
// - Clicking assigns the nearest agents to that spot; the cursor draws idle
//   agents toward it.
export default function Starfield() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const LINK_MAX = 300
    const CURSOR_R = 200
    let w, h, dpr, agents, edges, packets, raf
    const pointer = { x: -9999, y: -9999, active: false }
    const tasks = []

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const cols = w < 768 ? 4 : 7
      const rows = Math.max(3, Math.round((cols * h) / w))
      agents = [{ supervisor: true, x: w / 2, y: h / 2, hx: w / 2, hy: h / 2, r: 6, ph: 0, state: 'idle', trail: [] }]
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hx = ((c + 0.5 + (Math.random() - 0.5) * 0.5) / cols) * w
          const hy = ((r + 0.5 + (Math.random() - 0.5) * 0.5) / rows) * h
          agents.push({
            x: hx, y: hy, hx, hy,
            r: 2.4 + Math.random() * 1.2,
            ph: Math.random() * Math.PI * 2,
            speed: 0.8 + Math.random() * 0.6,
            state: 'idle', // idle | moving | working | returning
            tx: hx, ty: hy,
            workUntil: 0,
            trail: [],
            flash: 0,
          })
        }
      }

      // Supervisor links only to its nearest workers, so long lines don't cut across the content.
      edges = []
      const byDist = agents
        .map((a, i) => ({ i, d: i === 0 ? Infinity : Math.hypot(a.hx - w / 2, a.hy - h / 2) }))
        .filter((n) => n.i !== 0)
        .sort((p, q) => p.d - q.d)
        .slice(0, 12)
      for (const n of byDist) edges.push([0, n.i])
      for (let i = 1; i < agents.length; i++) {
        for (let j = i + 1; j < agents.length; j++) {
          const d = Math.hypot(agents[i].hx - agents[j].hx, agents[i].hy - agents[j].hy)
          if (d < LINK_MAX * 0.32 && Math.random() < 0.35) edges.push([i, j])
        }
      }
      packets = []
      tasks.length = 0
    }

    // Send an agent to a point; it works there, then returns home.
    function assign(a, x, y, t) {
      a.state = 'moving'
      a.tx = x
      a.ty = y
      a.workUntil = t // reused: time to start working is set on arrival
      a.workFor = 1400 + Math.random() * 1200
    }

    function spawnPacket(from, to) {
      packets.push({ a: from, b: to, t: 0, speed: 0.01 + Math.random() * 0.012 })
    }

    let lastSpawn = 0
    let lastTask = 0
    function autoActivity(t) {
      if (reduced) return
      if (t - lastSpawn > 300) {
        lastSpawn = t
        const e = edges[Math.floor(Math.random() * edges.length)]
        spawnPacket(e[0], e[1])
      }
      // Every few seconds, a random idle worker takes a new task somewhere on the page.
      if (t - lastTask > 2600) {
        lastTask = t
        const idle = agents.filter((a) => a.worker && a.state === 'idle')
        if (idle.length) {
          const a = idle[Math.floor(Math.random() * idle.length)]
          assign(a, Math.random() * w * 0.9 + w * 0.05, Math.random() * h * 0.85 + h * 0.07, t)
        }
      }
    }

    function onMove(e) {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.active = true
    }
    function onLeave() {
      pointer.active = false
    }
    function onClick(e) {
      const nearest = agents
        .map((a, i) => ({ a, d: Math.hypot(a.x - e.clientX, a.y - e.clientY) }))
        .filter((n) => n.a.worker)
        .sort((p, q) => p.d - q.d)
        .slice(0, 5)
      const t = performance.now()
      nearest.forEach((n, k) => {
        // Spread the agents slightly around the click point so they don't stack.
        const ang = (k / nearest.length) * Math.PI * 2
        assign(n.a, e.clientX + Math.cos(ang) * 26, e.clientY + Math.sin(ang) * 26, t)
        spawnPacket(0, agents.indexOf(n.a))
      })
    }

    function frame(t) {
      ctx.clearRect(0, 0, w, h)
      autoActivity(t)

      for (const a of agents) {
        if (a.supervisor) continue
        // Cursor draws idle agents toward it, so the pointer visibly "recruits" them.
        let tx = a.tx
        let ty = a.ty
        if (a.state === 'idle') {
          const wob = reduced ? 0 : Math.sin(t / 1400 + a.ph) * 6
          tx = a.hx + wob
          ty = a.hy + Math.cos(t / 1700 + a.ph) * 6
          if (pointer.active) {
            const d = Math.hypot(pointer.x - a.hx, pointer.y - a.hy)
            if (d < CURSOR_R) {
              const k = (1 - d / CURSOR_R) * 0.5
              tx += (pointer.x - a.hx) * k
              ty += (pointer.y - a.hy) * k
            }
          }
        }

        if (a.state === 'moving' || a.state === 'returning' || a.state === 'idle') {
          const dx = tx - a.x
          const dy = ty - a.y
          const d = Math.hypot(dx, dy)
          const step = a.state === 'idle' ? Math.min(d, 0.6) : a.speed * (a.state === 'returning' ? 1.4 : 1)
          if (d > 0.5) {
            a.x += (dx / d) * Math.min(step, d) * (reduced ? 0 : 1)
            a.y += (dy / d) * Math.min(step, d) * (reduced ? 0 : 1)
          }
          if (a.state !== 'idle') {
            a.trail.push({ x: a.x, y: a.y })
            if (a.trail.length > 28) a.trail.shift()
          }
          if (a.state === 'moving' && d < 3) {
            a.state = 'working'
            a.workStart = t
            a.flash = 1
          } else if (a.state === 'returning' && d < 3) {
            a.state = 'idle'
            a.trail.length = 0
          }
        } else if (a.state === 'working') {
          // Stay put, then head home.
          if (t - a.workStart > a.workFor) {
            a.state = 'returning'
            a.tx = a.hx
            a.ty = a.hy
          }
        }
        if (a.flash) a.flash *= 0.94
      }

      // Links from supervisor and between stations.
      for (const [i, j] of edges) {
        const a = agents[i]
        const b = agents[j]
        const mx = (a.x + b.x) / 2
        const my = (a.y + b.y) / 2
        const cur = pointer.active ? Math.max(0, 1 - Math.hypot(mx - pointer.x, my - pointer.y) / CURSOR_R) : 0
        const busy = a.state !== 'idle' || b.state !== 'idle' ? 0.12 : 0
        const base = (i === 0 ? 0.14 : 0.06) + busy
        ctx.strokeStyle = cur > 0.15 ? `rgba(129,140,248,${base + cur * 0.5})` : `rgba(148,163,184,${base})`
        ctx.lineWidth = i === 0 ? 1.1 : 0.8
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }

      // Agent trails: fading paths showing where agents have been travelling.
      for (const a of agents) {
        if (a.trail.length < 2) continue
        for (let k = 1; k < a.trail.length; k++) {
          const p = a.trail[k - 1]
          const q = a.trail[k]
          ctx.strokeStyle = `rgba(94,234,212,${(k / a.trail.length) * 0.5})`
          ctx.lineWidth = 1.4
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(q.x, q.y)
          ctx.stroke()
        }
      }

      // Packets from the supervisor.
      for (let k = packets.length - 1; k >= 0; k--) {
        const p = packets[k]
        p.t += p.speed
        const a = agents[p.a]
        const b = agents[p.b]
        if (!a || !b || p.t >= 1) {
          if (b && p.t >= 1) b.flash = 1
          packets.splice(k, 1)
          continue
        }
        const x = a.x + (b.x - a.x) * p.t
        const y = a.y + (b.y - a.y) * p.t
        ctx.beginPath()
        ctx.arc(x, y, 2.2, 0, Math.PI * 2)
        ctx.shadowBlur = 10
        ctx.shadowColor = 'rgba(94,234,212,0.9)'
        ctx.fillStyle = 'rgba(94,234,212,0.95)'
        ctx.fill()
        ctx.shadowBlur = 0
      }

      // Agents, drawn last so they sit on top of trails and links.
      for (const a of agents) {
        const pulse = reduced ? 0 : Math.sin(t / 900 + (a.ph || 0)) * 0.5 + 0.5
        if (a.supervisor) {
          ctx.beginPath()
          ctx.arc(a.x, a.y, 18 + pulse * 6, 0, Math.PI * 2)
          ctx.strokeStyle = 'rgba(94,234,212,0.25)'
          ctx.lineWidth = 1
          ctx.stroke()
          ctx.beginPath()
          ctx.arc(a.x, a.y, a.r + 2, 0, Math.PI * 2)
          ctx.fillStyle = 'rgba(94,234,212,0.9)'
          ctx.shadowBlur = 18
          ctx.shadowColor = 'rgba(94,234,212,0.9)'
          ctx.fill()
          ctx.shadowBlur = 0
          continue
        }

        const working = a.state === 'working'
        const moving = a.state === 'moving' || a.state === 'returning'
        const color = working ? '94,234,212' : moving ? '129,140,248' : '148,163,184'

        // Working agents get a rotating dashed ring.
        if (working) {
          ctx.save()
          ctx.translate(a.x, a.y)
          ctx.rotate(t / 500)
          ctx.setLineDash([4, 5])
          ctx.beginPath()
          ctx.arc(0, 0, 11, 0, Math.PI * 2)
          ctx.strokeStyle = 'rgba(94,234,212,0.8)'
          ctx.lineWidth = 1.2
          ctx.stroke()
          ctx.restore()
        }

        // Flash on arrival.
        if (a.flash > 0.05) {
          ctx.beginPath()
          ctx.arc(a.x, a.y, 6 + (1 - a.flash) * 22, 0, Math.PI * 2)
          ctx.strokeStyle = `rgba(129,140,248,${a.flash * 0.6})`
          ctx.lineWidth = 1.2
          ctx.stroke()
        }

        ctx.beginPath()
        ctx.arc(a.x, a.y, a.r * (moving || working ? 1.5 : 1), 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${color},${moving || working ? 0.95 : 0.35 + pulse * 0.25})`
        if (moving || working) {
          ctx.shadowBlur = 12
          ctx.shadowColor = `rgba(${color},0.9)`
        }
        ctx.fill()
        ctx.shadowBlur = 0
      }

      raf = requestAnimationFrame(frame)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    document.addEventListener('pointerleave', onLeave)
    window.addEventListener('click', onClick)
    if (reduced) {
      frame(0)
      cancelAnimationFrame(raf)
    } else {
      raf = requestAnimationFrame(frame)
    }
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('click', onClick)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />
}
