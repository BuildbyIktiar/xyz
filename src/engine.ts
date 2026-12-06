export interface Target { x: number; y: number; c: string; s: number }
export interface Scene { dur: number; build: (w: number, h: number) => Target[]; pulse?: boolean }

const PINK = '#ff2e93', HOT = '#ff4fa8', SOFT = '#ff9ccc', WHITE = '#ffe3f1'
const PALETTE = [PINK, HOT, SOFT, WHITE]
const FONT = '"Segoe UI","Helvetica Neue",Arial,sans-serif'
let MAXP = 5000

const meas = document.createElement('canvas').getContext('2d')!
const width = (t: string, size: number, wt: number) => { meas.font = `${wt} ${size}px ${FONT}`; return meas.measureText(t).width }
const fit = (lines: string[], maxW: number, size: number, wt = 800) =>
  Math.min(size, size * maxW / Math.max(...lines.map(l => width(l, size, wt))))

function wrap(text: string, size: number, maxW: number, wt: number) {
  const out: string[] = []; let cur = ''
  for (const word of text.split(' ')) {
    const next = cur ? cur + ' ' + word : word
    if (width(next, size, wt) > maxW && cur) { out.push(cur); cur = word } else cur = next
  }
  return cur ? [...out, cur] : out
}

function scan(lines: string[], size: number, cx: number, cy: number, w: number, h: number,
  cols: string[], cap = MAXP * 0.9, wt = 800): Target[] {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.font = `${wt} ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'
  const lh = 1.25, top = cy - ((lines.length - 1) * size * lh) / 2
  lines.forEach((l, i) => g.fillText(l, cx, top + i * size * lh))
  const d = g.getImageData(0, 0, w, h).data
  for (let step = Math.max(2, Math.round(size / 46)); ; step++) {
    const out: Target[] = []
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step)
      if (d[(y * w + x) * 4 + 3] > 140)
        out.push({ x: x + (Math.random() - .5) * step * .6, y: y + (Math.random() - .5) * step * .6,
          c: cols[(Math.random() * cols.length) | 0], s: step * 0.45 + 0.5 })
    if (out.length <= cap || step > 14) return out
  }
}

function heart(cx: number, cy: number, sc: number, n: number, edgeFrac: number): Target[] {
  const out: Target[] = []; cy -= 2.5 * sc
  for (let i = 0; i < n; i++) {
    const t = Math.random() * Math.PI * 2, edge = Math.random() < edgeFrac
    const r = edge ? 1 + (Math.random() - .5) * 0.015 : Math.sqrt(Math.random()) * 0.97
    out.push({
      x: cx + 16 * Math.sin(t) ** 3 * sc * r,
      y: cy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * sc * r,
      c: edge ? WHITE : [PINK, HOT, SOFT][(Math.random() * 3) | 0], s: edge ? 1.5 : 1.1,
    })
  }
  return out
}

const heartScale = (w: number, h: number) => Math.min(w * 0.9 / 32, h * 0.72 / 30)

export const SCENES: Scene[] = [
  { dur: 4200, build: () => [] },
  { dur: 5200, build: (w, h) => {
      const L = ['HEY MINHA…'], s = fit(L, w * .88, Math.min(w / 5, h / 3))
      return scan(L, s, w / 2, h / 2, w, h, [HOT, PINK, SOFT]) } },
  { dur: 5600, build: (w, h) => {
      const L = ['YOU ARE MY', 'FAVORITE PERSON ❤️'], s = fit(L, w * .9, Math.min(w / 6, h / 5))
      return scan(L, s, w / 2, h / 2, w, h, [HOT, PINK, SOFT]) } },
  { dur: 7000, pulse: true, build: (w, h) => {
      const sc = heartScale(w, h), L = ['I LOVE YOU,', 'MINHA'], s = fit(L, 16 * sc * 1.15, w / 8)
      return [...heart(w / 2, h / 2, sc, MAXP * 0.6, 0.3),
        ...scan(L, s, w / 2, h / 2 - sc, w, h, [WHITE, SOFT], MAXP * 0.35)] } },
  { dur: 9500, build: (w, h) => {
      const txt = 'Minha, you make ordinary moments feel magical. Every little thing reminds me of you. You are truly special to me.'
      let s = Math.min(44, w / 14), lines = wrap(txt, s, w * .86, 600)
      while (lines.length * s * 1.25 > h * .8 && s > 12) { s -= 1; lines = wrap(txt, s, w * .86, 600) }
      return scan(lines, s, w / 2, h / 2, w, h, [SOFT, HOT, WHITE], MAXP * 0.95, 600) } },
  { dur: 7000, pulse: true, build: (w, h) => {
      const L = ['MINHA ❤️'], s = fit(L, w * .6, Math.min(w / 4, h / 3.2)), sc = heartScale(w, h) * 1.02
      return [...heart(w / 2, h / 2, sc, MAXP * 0.35, 1),
        ...scan(L, s, w / 2, h / 2, w, h, [HOT, PINK, WHITE], MAXP * 0.6)] } },
  { dur: 1e9, build: (w, h) => {
      const L = ['FOREVER SPECIAL', 'MY DEAR MINHA ❤️'], s = fit(L, w * .9, Math.min(w / 7, h / 5))
      return scan(L, s, w / 2, h / 2, w, h, [HOT, PINK, SOFT, WHITE]) } },
]

const sprites = PALETTE.map(col => {
  const c = document.createElement('canvas'); c.width = c.height = 32
  const g = c.getContext('2d')!, r = g.createRadialGradient(16, 16, 0, 16, 16, 16)
  r.addColorStop(0, '#fff'); r.addColorStop(.2, col); r.addColorStop(1, 'rgba(255,46,147,0)')
  g.fillStyle = r; g.fillRect(0, 0, 32, 32); return c
})

export class Engine {
  private pc: CanvasRenderingContext2D; private rc: CanvasRenderingContext2D
  private w = 0; private h = 0; private raf = 0; private timer = 0
  private N = 0; private x!: Float32Array; private y!: Float32Array; private vx!: Float32Array; private vy!: Float32Array
  private tx!: Float32Array; private ty!: Float32Array; private sz!: Float32Array; private al!: Float32Array; private ci!: Uint8Array
  private scene = 0; private sceneT = 0; private startT = 0; private started = false
  private fs = 16; private drops: number[] = []; private rainAcc = 0
  private onResize = () => this.resize()

  constructor(private pCanvas: HTMLCanvasElement, private rCanvas: HTMLCanvasElement, private onScene: (i: number) => void) {
    this.pc = pCanvas.getContext('2d')!; this.rc = rCanvas.getContext('2d')!
    this.resize(); window.addEventListener('resize', this.onResize)
    let last = performance.now()
    const loop = (t: number) => { this.frame(t, Math.min(50, t - last)); last = t; this.raf = requestAnimationFrame(loop) }
    this.raf = requestAnimationFrame(loop)
  }

  private resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.5 : 2)
    this.w = window.innerWidth; this.h = window.innerHeight
    for (const c of [this.pCanvas, this.rCanvas]) { c.width = this.w * dpr; c.height = this.h * dpr; c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0) }
    this.rc.fillStyle = '#000'; this.rc.fillRect(0, 0, this.w, this.h)
    const mobile = this.w < 700; MAXP = mobile ? 3200 : 5600; this.fs = mobile ? 14 : 17
    this.drops = Array.from({ length: Math.ceil(this.w / this.fs) }, () => -Math.random() * 40)
    if (MAXP !== this.N) {
      this.N = MAXP; const n = this.N
      this.x = new Float32Array(n).map(() => Math.random() * this.w); this.y = new Float32Array(n).map(() => Math.random() * this.h)
      this.vx = new Float32Array(n); this.vy = new Float32Array(n); this.tx = new Float32Array(n); this.ty = new Float32Array(n)
      this.sz = new Float32Array(n); this.al = new Float32Array(n); this.ci = new Uint8Array(n)
    }
    this.assign(false)
  }

  private assign(burst: boolean) {
    const T = SCENES[this.scene].build(this.w, this.h)
    for (let i = T.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [T[i], T[j]] = [T[j], T[i]] }
    for (let i = 0; i < this.N; i++) {
      const t = T[i]
      if (t) { this.tx[i] = t.x; this.ty[i] = t.y; this.sz[i] = t.s; this.al[i] = 0.9; this.ci[i] = Math.max(0, PALETTE.indexOf(t.c)) }
      else { this.tx[i] = Math.random() * this.w; this.ty[i] = Math.random() * this.h; this.sz[i] = 0.5 + Math.random() * 0.7; this.al[i] = 0.28; this.ci[i] = (Math.random() * 3) | 0 }
      if (burst) { this.vx[i] += (Math.random() - .5) * 50; this.vy[i] += (Math.random() - .5) * 50 }
    }
  }

  start() {
    if (this.started) return
    this.started = true; this.startT = performance.now()
    let idx = 0
    const run = () => {
      this.scene = idx; this.sceneT = performance.now(); this.assign(true); this.onScene(idx)
      if (idx < SCENES.length - 1) this.timer = window.setTimeout(() => { idx++; run() }, SCENES[idx].dur)
    }
    run()
  }

  private frame(t: number, dt: number) {
    const f = dt / 16.67, { w, h, pc } = this
    // rain layer
    const inten = this.started ? Math.min(1, (t - this.startT) / 3500) * (this.scene > 0 ? 0.55 : 0.8) + 0.08 : 0.1
    this.rainAcc += dt
    if (this.rainAcc > 70) {
      this.rainAcc = 0; const r = this.rc
      r.fillStyle = 'rgba(0,0,0,0.13)'; r.fillRect(0, 0, w, h)
      r.font = `${this.fs}px monospace`; r.globalAlpha = inten
      const chars = 'MINHA♥01ｱｲｳｴｵｶｷｸ'
      for (let i = 0; i < this.drops.length; i++) {
        const y = this.drops[i] * this.fs
        r.fillStyle = Math.random() < .08 ? '#ffd0e6' : '#ff2e93'
        if (y > 0) r.fillText(chars[(Math.random() * chars.length) | 0], i * this.fs, y)
        this.drops[i]++
        if (y > h && Math.random() > 0.975) this.drops[i] = -Math.random() * 20
      }
      r.globalAlpha = 1
    }
    // particles
    pc.globalCompositeOperation = 'destination-out'; pc.fillStyle = 'rgba(0,0,0,0.22)'; pc.fillRect(0, 0, w, h)
    pc.globalCompositeOperation = 'lighter'
    const k = 0.006 + 0.05 * Math.min(1, (t - this.sceneT) / 1100), damp = Math.pow(0.9, f)
    const pulse = SCENES[this.scene].pulse ? 1 + 0.035 * Math.sin(t / 260) : 1, cx = w / 2, cy = h / 2
    for (let i = 0; i < this.N; i++) {
      const tx = cx + (this.tx[i] - cx) * pulse, ty = cy + (this.ty[i] - cy) * pulse
      this.vx[i] = (this.vx[i] + (tx - this.x[i]) * k * f + (Math.random() - .5) * 0.12) * damp
      this.vy[i] = (this.vy[i] + (ty - this.y[i]) * k * f + (Math.random() - .5) * 0.12) * damp
      this.x[i] += this.vx[i] * f; this.y[i] += this.vy[i] * f
      const r = this.sz[i] * 2.6, tw = 0.65 + 0.35 * Math.sin(t / 180 + i)
      pc.globalAlpha = this.al[i] * tw
      pc.drawImage(sprites[this.ci[i]], this.x[i] - r, this.y[i] - r, r * 2, r * 2)
    }
    pc.globalAlpha = 1
  }

  destroy() { cancelAnimationFrame(this.raf); clearTimeout(this.timer); window.removeEventListener('resize', this.onResize) }
}
