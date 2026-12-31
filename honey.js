/* Honey the honey badger as a puppet, the same as in the app (ui/Puppet.kt): pictures of the parts from docs/design/honey, put together
   and moved on a canvas. Pupils, eyelids and the honey in the jar are drawn on the spot. The units are those of that drawing. */
const { PI, sin, cos, abs, min, max, round } = Math
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const spots = fetch('honey/parts.txt').then(r => r.text()).then(t => new Map(t.trim().split('\n').map(l => l.split(' ')).map(([name, ...box]) => [name, box.map(Number)])))
let where = new Map()
const pictures = new Map()
const load = name => pictures.get(name) || pictures.set(name, new Promise(done => { const i = new Image(); i.onload = () => { i.ready = true; done(i) }; i.onerror = () => done(i); i.src = `honey/${name}.webp`; load[name] = i })).get(name)
const wave = (t, times = 1) => sin(t * times * 2 * PI)
const clamp = (v, a = 0, b = 1) => max(a, min(b, v))

const CASTS = {
  idle: {}, cheer: { eyes: 'happy', tilt: -4, left: 1, right: 1 }, proud: { eyes: 'happy', tilt: 6 }, kind: { tilt: -5, look: [9, -3], right: 1 },
  sleep: { coat: 'night', eyes: 'asleep', mouth: 'smile', tilt: 11 }, eager: { look: [8, -4], pupil: 1.19, big: 1.07 }, think: { mouth: 'flat', tilt: 5, look: [11, -13] },
  lonely: { mouth: 'sad', tilt: 9, look: [2, 11], lids: [-9, -6] }, cool: { eyes: 'shades', mouth: 'smirk', tilt: -8, arms: 'crossed' },
  angry: { mouth: 'grit', tilt: 4, look: [6, 8], arms: 'fists', lids: [-6, 11], pupil: .76 }, crown: { mouth: 'smirk', look: [8, -1], arms: 'hip', small: .92 },
  star: { coat: 'star', eyes: 'star', tilt: -4, left: 1, right: 1, jar: false }, gold: { coat: 'gold', tilt: -5, look: [9, -3], right: 1 },
  list: { look: [6, 4], arms: 'paper', prop: 'paper' }, write: { mouth: 'smirk', tilt: -5, look: [9, -5], arms: 'hip' }, clock: { mouth: 'smile', look: [3, 8], arms: 'clock', prop: 'clock' },
  ring: { tilt: 5, look: [3, -2], arms: 'clock', prop: 'clock', pupil: 1.19, big: 1.07 }, listen: { tilt: -9, look: [7, -3], arms: 'listen', pupil: 1.19, big: 1.07 },
  hello: { tilt: -6, look: [8, -1], arms: 'hip' }, sun: { eyes: 'happy', tilt: -5, left: 1, right: 1, jar: false }, back: { mouth: 'smile', tilt: 0 }, ahead: {},
  red: { coat: 'red', mouth: 'grit', tilt: 4, look: [6, 8], arms: 'fists', lids: [-6, 11], pupil: .76, small: .97 }, pale: { coat: 'ill', mouth: 'sad', tilt: 9, look: [4, 9], arms: 'belly', lids: [-1, -5] },
  dusty: { coat: 'dusty', mouth: 'flat', tilt: 7, look: [12, 9], arms: 'hang', lids: [-4, 1.5] }, bones: { coat: 'bones', eyes: 'own', tilt: -4, jar: false }, ghost: { coat: 'ghost', eyes: 'own', tilt: -4, jar: false, small: .9 },
}
for (const m in CASTS) CASTS[m] = { coat: 'grey', eyes: 'open', mouth: 'open', tilt: -3, look: [8, 2], left: 0, right: 0, pupil: 1, big: 1, small: 1, jar: !CASTS[m].arms, ...CASTS[m] }
const TINTS = { red: ['#2A0605', '#F2501C', '#FF9A3A', '#D9381F', '#FF6A3A'], ill: ['#150C1E', '#8E3A9A', '#D07ADA', '#8FB07A', '#B9D3A0'], dusty: ['#0B0C10', '#F08A1C', '#FFC25A', '#857E74', '#ABA498'], gold: ['#0B0C10', '#F08A1C', '#FFC25A', '#F9B01C', '#FFD65A'], grey: ['#0B0C10', '#F08A1C', '#FFC25A', '#3B3E4C', '#5A5F73'] }
const EYES = [[188, 168, 28, 34, -4], [268, 165, 22, 32, 4]]
const view = (name, y, snout, near = 164, far = 244, k = 1) => ({ name, snout, eyes: [[near, y, 27 * k, 34 * k, -3], [far, y, 27 * k, 34 * k, 3]] })
const VIEWS = { front: view('front', 170, 0), up: view('up', 147, -27.5, 168, 240, .9), down: view('down', 187, 21) }
const GLASS = new Path2D('M-42,-36Q-52,-26 -52,-10V34Q-52,56 -30,56H30Q52,56 52,34V-10Q52,-26 42,-36Z')

/** Draws [mood] with [pose] on [c], where [put] places a part. */
function puppet(c, put, mood, fill, pose) {
  const a = CASTS[mood], own = part => put(`${a.coat}_${part}`), t = pose.t
  const at = (x, y, turn, f, k = 1, ky = k) => { c.save(); c.translate(x, y); c.rotate(turn * PI / 180); c.scale(k, ky); c.translate(-x, -y); f(); c.restore() }
  const moved = (x, y, f) => { c.save(); c.translate(x, y); f(); c.restore() }
  const faint = (alpha, f) => { const was = c.globalAlpha; c.globalAlpha = was * clamp(alpha); f(); c.globalAlpha = was }
  const thing = (name, x, y, k = 1, alpha = 1, turn = 0) => faint(alpha, () => moved(x - 210, y - 200, () => at(210, 200, turn, () => put(name), k)))
  const line = (points, width, color) => { c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = width; c.lineCap = 'round'; c.strokeStyle = color; c.stroke() }
  const oval = (x, y, w, h, color) => { c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 2 * PI); c.fillStyle = color; c.fill() }
  const fade = (g, ...stops) => { stops.forEach(([at, color]) => g.addColorStop(at, color)); return g }

  function jar() {
    at(210, 318, -3, () => {
      moved(0, 118, () => put('jarback'))
      if (fill > .02) moved(210, 318, () => {
        c.save(); c.clip(GLASS)
        const y = 50 - 76 * fill
        at(0, y, clamp(pose.slosh, -14, 14), () => {
          c.fillStyle = fade(c.createLinearGradient(-52, 0, 52, 0), [0, '#FFC936'], [.45, '#FFB412'], [1, '#E07F00']); c.fillRect(-80, y, 160, 140)
          oval(-8, 48, 46, 34, fade(c.createRadialGradient(-8, 48, 0, -8, 48, 46), [0, 'rgba(255,226,122,.55)'], [1, 'rgba(255,226,122,0)']))
          oval(0, y, 56, 8, fade(c.createLinearGradient(-50, 0, 50, 0), [0, '#FFE79A'], [1, '#FFC23A']))
          c.beginPath(); c.moveTo(-38, y - 3); c.quadraticCurveTo(-10, y - 8, 18, y - 6); c.lineWidth = 2.4; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke()
        })
        c.restore()
      })
      moved(0, 118, () => put('jarfront'))
    })
  }
  function arm(side, up, turn) {
    const step = clamp(up) * 9, i = where.has(`${a.coat}_${side}${round(step)}`) ? round(step) : where.has(`${a.coat}_${side}9`) ? 9 : 0, left = side === 'l'
    at(left ? 152 : 264, 255, (step - i) * (left ? 9 : -9.5) + (up > .5 ? turn : 0), () => own(side + i))
  }
  function eyes(set, from) {
    const [dark, amber, light, lid, low] = TINTS[a.coat] || TINTS.grey
    set.forEach(([x, y, w, h, turn], n) => {
      const far = n === 1
      at(x, y, 0, () => {
        put(`${from}_${far ? 'far' : 'near'}`)
        at(x, y, turn, () => {
          c.save(); c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 2 * PI); c.clip()
          const px = x + (a.look[0] + pose.look[0]) * (far ? .8 : 1), py = y + a.look[1] + pose.look[1], pw = w * .57 * a.pupil, ph = h * .6 * a.pupil
          oval(px, py, pw, ph, fade(c.createRadialGradient(px, py + ph * 1.05, 0, px, py + ph * 1.05, ph * 1.35), [0, light], [.32, amber], [.8, dark], [1, dark]))
          oval(x, y, w, h, fade(c.createLinearGradient(0, y - h, 0, y - h * .45), [0, 'rgba(58,53,96,.36)'], [1, 'rgba(58,53,96,0)']))
          oval(px + pw * .42, py - ph * .48, pw * .42, pw * .44, '#fff'); oval(px - pw * .36, py + ph * .45, pw * .19, pw * .2, 'rgba(255,255,255,.85)')
          if (a.lids || pose.lid) {
            const edge = side => { const y0 = a.lids ? y + a.lids[0] + side * (far ? -1 : 1) * a.lids[1] : y - h - 6; return y0 + (y + h + 1 - y0) * pose.lid }, l = edge(-1), r = edge(1)
            const shut = d => { c.beginPath(); c.moveTo(x - w - 9, y - h - 9); c.lineTo(x + w + 9, y - h - 9); c.lineTo(x + w + 9, r + d); c.lineTo(x - w - 9, l + d); c.fill() }
            c.fillStyle = 'rgba(0,0,0,.16)'; [8, 5, 2.5].forEach(shut)
            c.fillStyle = fade(c.createLinearGradient(0, y - h, 0, max(l, r)), [0, lid], [1, low]); shut(0)
            line([[x - w - 9, l - 1.5], [x + w + 9, r - 1.5]], 2, 'rgba(255,255,255,.25)')
          }
          c.restore()
        })
      }, a.big)
    })
  }
  function head(gaze) {
    const turns = a.coat === 'grey' && (a.eyes === 'open' || a.eyes === 'happy') && mood !== 'crown', v = turns && VIEWS[gaze], shake = mood === 'red' || mood === 'angry' ? 1.6 * wave(t, 5) : mood === 'pale' ? .9 * wave(t, 6) : mood === 'bones' ? 2.5 * wave(t, 2) : 0
    moved(0, -2.2 * pose.breath - (mood === 'bones' ? 5 * abs(wave(t, 2)) : 0), () => at(210, 236, v ? pose.lean : a.tilt + pose.lean + shake, () => {
      const draw = () => {
        v ? put(`${v.name}_head`) : own('head')
        const e = pose.joy && a.eyes === 'open' && a.coat === 'grey' ? 'happy' : a.eyes
        if (e === 'open') eyes(v ? v.eyes : EYES, v ? v.name : a.coat)
        else if (e === 'happy') v ? moved(v.eyes[0][0] - 188, v.eyes[0][1] - 166, () => own('happy')) : own('happy')
        else if (e === 'asleep') own('asleep')
        else if (e === 'star') own('eyes')
        if (e !== 'own') { const m = pose.joy && a.coat === 'grey' && !a.arms ? 'open' : a.mouth; v ? moved(-37, v.snout, () => own(m)) : own(m) }
        if (!v) at(128, 122, pose.ear, () => own('ear'))
        if (mood === 'cool') put('shades')
        if (mood === 'crown') at(212, 70, pose.ear * .3, () => put('crown'))
        if (mood === 'pale') { at(262, 230, 2 * wave(t, 2), () => put('thermo')); thing('sweat', 300, 92 + 8 * wave(t), .9); thing('sweat', 150, 140 - 6 * wave(t), .62) }
        if (mood === 'lonely') thing('sweat', 170, 212 + 36 * t, .5, 3 * (1 - t))
        if (mood === 'dusty') put('dust')
      }
      turns && gaze === 'left' ? at(209, 0, 0, draw, -1, 1) : draw()
    }))
  }
  function aside(mirrored) {
    const draw = () => {
      put('side_body')
      moved(-98, -6, () => at(210, 318, -1, jar, .94))
      put('side_arm'); moved(0, -2.2 * pose.breath, () => at(206, 236, pose.lean, () => put('side_head')))
    }
    mirrored ? at(206, 0, 0, draw, -1, 1) : draw()
  }

  const floats = mood === 'ghost', lift = 28 * max(0, pose.hop) + (floats ? 8 + 7 * wave(t) : mood === 'star' ? 10 : 0), turn = pose.spin > 0 && pose.spin < 1 ? Math.floor(pose.spin * 7) : 0
  at(206, 384, 0, () => {
    faint(floats ? .6 : 1 - lift * .008, () => at(206, 384, 0, () => put('ground'), 1 - lift * .007))
    moved(0, -lift, () => at(206, 384, mood === 'ring' ? 1.8 * wave(t, 12) : 0, () => {
      if (mood === 'ahead' || turn === 3 || turn === 5) return aside(turn !== 3)
      if (mood === 'back' || turn === 4) {
        put('back_body'); at(214, 366, pose.tail, () => put('back_tail'))
        return turn ? put('back_head') : at(209, 0, 0, () => head('right'), -1, 1)
      }
      if (mood === 'dusty') put('web')
      if (mood === 'sun') for (const d of [-150, -125, -100, -78, -52, -28]) { const r = d * PI / 180, far = 168 + 6 * wave(t, 2); line([[212 + cos(r) * 150, 150 + sin(r) * 150], [212 + cos(r) * far, 150 + sin(r) * far]], 7, '#fff') }
      mood === 'hello' || mood === 'write' ? at(136, 342, -pose.tail, () => put('taill')) : floats || mood === 'bones' || at(276, 340, pose.tail, () => own('tail'))
      if (mood === 'crown' || mood === 'write') at(262, 262, pose.wave * .4, () => { put(mood === 'crown' ? 'dipper' : 'pencil'); put('scepter') })
      if (mood === 'hello') at(270, 258, pose.wave, () => put('wavefar'))
      own('body')
      if (a.jar) jar()
      if (a.prop) put(a.prop)
      if (a.prop === 'clock') moved(210, 316, () => {
        const now = new Date()
        for (const [part, long] of [[now.getMinutes() / 60, 29], [(now.getHours() % 12 + now.getMinutes() / 60) / 12, 19]]) line([[0, 0], [sin(part * 2 * PI) * long, -cos(part * 2 * PI) * long]], 5.5, '#1B1E26')
        oval(0, 0, 5, 5, '#E8890C')
      })
      if (a.arms) own(a.arms); else if (!floats && mood !== 'bones') { arm('l', max(a.left && pose.left, pose.up), pose.wave); arm('r', max(a.right && pose.right, pose.up, pose.pump), -pose.wave) }
      head(turn === 1 ? 'front' : turn === 2 ? 'left' : pose.gaze)
      if (mood === 'red' || mood === 'angry') for (const [x, y, k] of [[104, 62, 1.05], [78, 30, .72], [316, 52, .95], [342, 24, .66]]) { const u = (t * 2 + k) % 1, s = x < 200 ? -1 : 1; t ? thing('puff', x + s * 16 * u, y + 14 - 26 * u, k * (.6 + .6 * u), 1.6 * (1 - u)) : thing('puff', x, y, k) }
      if (mood === 'dusty') { const y = 150 + 16 * wave(t); line([[316, 4], [316, y - 12]], 1.8, 'rgba(255,255,255,.9)'); moved(0, y - 150, () => put('spider')) }
      if (mood === 'sleep') for (let i = 0; i < 3; i++) { const u = (.17 + i / 3 + t) % 1; thing('zed', 316 + 58 * u, 78 - 74 * u, 1.05 - .55 * u, 2.6 * sin(PI * u), 5 * wave(u)) }
      if (['cheer', 'star', 'gold', 'crown'].includes(mood)) [[72, 60, .9], [356, 74, .75], [380, 210, .6], [36, 236, .55]].forEach(([x, y, k], i) => thing(i % 2 ? 'twinkle' : 'spark', x, y, k * (.8 + .3 * wave(t + i * .27)), 1, 12 * wave(t + i * .27)))
      if (mood === 'ring' && wave(t, 6) >= 0) for (const [x, y, d] of [[84, 270, -22], [80, 300, -22], [344, 262, 22], [348, 292, 24]]) line([[x, y], [x + d, y + (y < 280 ? -9 : 1)]], 6, '#1B1E26')
      if (mood === 'listen') {
        put('ear_paw')
        ;[34, 12].forEach((x, i) => { for (const [w, color] of [[10, 'rgba(255,255,255,.6)'], [5.5, 'rgba(27,30,38,.7)']]) faint((1 - .35 * i) * (.7 + .3 * wave(t * 3 + i * .35)), () => { c.beginPath(); c.moveTo(x + 6, 92 - 14 * i); c.quadraticCurveTo(x - 6 - 6 * i, 118, x + 6, 144 + 14 * i); c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = color; c.stroke() }) })
      }
      if (floats) moved(0, 4 * wave(t - .12), () => put('halo'))
    }, 1 + .012 * pose.breath - .05 * pose.hop, 1 - .015 * pose.breath + .06 * pose.hop))
  }, a.small)
}

/** Every part a mood can need, found by drawing it on nothing. */
const nothing = new Proxy({}, { get: (_, k) => k === 'globalAlpha' ? 1 : () => ({ addColorStop() {} }), set: () => true })
const still = { t: 0, breath: 0, hop: 0, lean: 0, left: 1, right: 1, up: 0, pump: 0, wave: 0, tail: 0, ear: 0, look: [0, 0], lid: 0, slosh: 0, spin: 0, gaze: 'right', joy: false }
const parts = mood => { const all = new Set(); puppet(nothing, n => all.add(n), mood, 1, still); return [...all].filter(n => where.has(n)) }
/** What a hop, a turn of the head and a spin need besides. Fetched once everything else is there. */
const EXTRA = ['front', 'up', 'down'].flatMap(v => [`${v}_head`, `${v}_near`, `${v}_far`]).concat('grey_happy', 'grey_open', [1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(i => [`grey_l${i}`, `grey_r${i}`]), 'side_body', 'side_arm', 'side_head', 'back_body', 'back_tail', 'back_head')

/** The way of a value over time: pairs of a moment and a value, glided through. */
const track = (keys, ms) => { if (ms >= keys.at(-1)[0]) return 0; const i = keys.findIndex(([at]) => at > ms), [t0, v0] = keys[i - 1] || [0, 0], [t1, v1] = keys[i], u = (ms - t0) / (t1 - t0); return v0 + (v1 - v0) * u * u * (3 - 2 * u) }
const HOP = [[130, -.7], [330, 1.15], [520, -.55], [630, .12], [720, 0]]

export class Honey {
  /** Takes the place of what is in [host], which says in words what Honey is there for. */
  constructor(host) {
    const canvas = document.createElement('canvas')
    canvas.className = 'honey'; canvas.setAttribute('aria-hidden', 'true'); host.replaceChildren(canvas)
    Object.assign(this, { svg: canvas, c: canvas.getContext('2d'), fill: +(host.dataset.fill || .5), shown: 0, up: 0, tilt: 0, late: 0, speed: 0, gaze: 'right', eyes: [0, 0], born: performance.now() - Math.random() * 4000, hopped: -9999, wanted: host.dataset.mood || 'idle' })
    new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.wake() }, { rootMargin: '80px' }).observe(canvas)
    new ResizeObserver(() => { const w = round(canvas.clientWidth * min(2, devicePixelRatio || 1)); if (w && w !== canvas.width) { canvas.width = w; canvas.height = round(w * 1.02); this.draw(performance.now()) } }).observe(canvas)
    this.set()
  }

  /** [fill] is how full the jar is, from 0 to 1. */
  set(mood = this.wanted, fill = this.fill) {
    this.wanted = mood; this.fill = clamp(fill)
    // The old face stays until every part of the new one is there.
    spots.then(all => { where = all; return Promise.all(parts(mood).map(load)) }).then(() => { if (this.wanted === mood && this.mood !== mood) { this.mood = mood; this.up = 0; this.wake() } })
    this.wake()
    return this
  }
  hop() { this.hopped = performance.now(); this.wake(); return this }

  /** Lets the head and the eyes go where the visitor points. */
  look(x, y) {
    const r = this.svg.getBoundingClientRect(), dx = (x - r.left - r.width / 2) / r.width, dy = (y - r.top - r.height * .4) / r.height, far = Math.hypot(dx, dy) || 1, by = min(1, far)
    this.gaze = abs(dx) < .75 && dy < -.75 ? 'up' : abs(dx) < .6 && dy > .85 ? 'down' : dx < -.45 ? 'left' : dx < .2 ? 'front' : 'right'
    this.eyes = [dx / far * by * (this.gaze === 'left' ? -8 : 8) - 3, dy / far * by * 9]
    this.wake()
  }

  wake() {
    if (this.running || !this.mood) return
    if (calm.matches) return this.draw(performance.now())
    this.running = true
    const frame = now => { if (!this.seen || document.hidden) { this.running = false; return } this.draw(now); requestAnimationFrame(frame) }
    requestAnimationFrame(frame)
  }

  draw(now) {
    if (!this.mood || !this.svg.width) return
    const { c, svg } = this, quiet = calm.matches, ms = now - this.born, since = quiet ? 1e9 : now - this.hopped, cheers = CASTS[this.mood].left || CASTS[this.mood].right
    const step = quiet ? 1 : clamp((now - (this.last || now)) / 1000, 0, .05); this.last = now
    const glide = (from, to, speed) => quiet ? to : from + (to - from) * (1 - Math.exp(-speed * step))
    this.shown = glide(this.shown, this.fill, 4); this.up = glide(this.up, cheers ? 1 : 0, 9)
    const hop = since < 720 ? track(HOP, since) : 0, blink = ms % 4700
    // Ears, tail and honey are late for everything, and swing back.
    this.speed += ((hop - this.late) * 170 - this.speed * 7.3) * step; this.late += this.speed * step
    const swing = quiet ? 0 : this.late - hop, t = quiet ? 0 : ms / 2400 % 1, breath = quiet ? 0 : .5 - .5 * cos(ms / 1900 * PI)
    const extra = EXTRA.every(n => load[n]?.ready)
    if (!extra && this.seen) EXTRA.forEach(load)
    const pose = {
      t, breath, hop, lean: 0, left: this.up * (1 - .09 * (1 - cos(t * 4 * PI))), right: this.up, up: extra ? .45 * max(0, hop) : 0, pump: 0, wave: (this.mood === 'kind' || this.mood === 'hello' || this.mood === 'gold' ? 9 : 5) * wave(t, 2),
      tail: 13 * swing + 3 * breath, ear: 16 * swing + (ms % 9000 < 700 ? 12 * wave(ms % 9000 / 700, 3) * (1 - ms % 9000 / 700) : 0), look: this.eyes, lid: blink < 40 ? .5 : blink < 110 ? 1 : blink < 155 ? .45 : 0, slosh: 12 * swing,
      spin: extra && this.mood === 'cheer' && since > 130 && since < 750 ? (since - 130) / 620 : 0, gaze: extra ? this.gaze : 'right', joy: extra && since < 720 && since > 60,
    }
    if (quiet) { pose.lid = 0; pose.wave = 0; pose.ear = 0 }
    const k = svg.width / 400
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, svg.width, svg.height); c.setTransform(k, 0, 0, k, -12 * k, 2 * k); c.imageSmoothingQuality = 'high'
    puppet(c, name => { const i = load[name], s = where.get(name); if (i?.ready && s) c.drawImage(i, ...s); else if (s) load(name) }, this.mood, this.shown, pose)
  }
}
