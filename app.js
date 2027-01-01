import { Honey } from './honey.js'
import { nectar } from './nectar.js'

const $ = (q, from = document) => from.querySelector(q), $$ = (q, from = document) => [...from.querySelectorAll(q)]
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const all = new Map($$('[data-honey]').map(e => [e, new Honey(e)]))
const honey = q => all.get($(q))
const say = (e, text) => { e.textContent = text; e.classList.remove('new'); void e.offsetWidth; e.classList.add('new') }
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t
let drop = null

// What people were going to do. It ends with grandma, whose story this is.
if (!calm.matches) {
  const wishes = ['read more.', 'start on Monday.', 'drink more water.', 'call grandma.'], box = $('#wish')
  let i = 0
  const next = () => { box.classList.remove('in'); void box.offsetWidth; box.textContent = wishes[i]; box.classList.add('in'); if (++i < wishes.length) setTimeout(next, 1500) }
  next()
}

// What a sentence turns into.
const made = [
  [['Reminder', 'Call grandma', 'Today, 18:00']],
  [['Note', 'An app where neighbours swap seeds.', "It's in today's notes"]],
  [['Note', 'I met Asha. She wants the photos by Monday.', "It's in today's notes"], ['Suggested reminder', 'Send Asha the photos', 'Monday, pick a time', 'Add', 'Added']],
]
let hearing = 0
function card([kind, title, when, button, after]) {
  const c = document.createElement('div')
  c.className = 'card'
  for (const [tag, text] of [['small', kind], ['b', title], ['span', when]]) c.append(Object.assign(document.createElement(tag), { textContent: text }))
  if (button) {
    const add = Object.assign(document.createElement('button'), { textContent: button })
    add.onclick = () => { add.textContent = after; add.disabled = true; drop?.gulp(); honey('#ear').set('cheer', .4).hop() }
    c.append(add)
  }
  return c
}
$$('[data-say]').forEach(b => {
  b.setAttribute('aria-pressed', false)
  b.onclick = () => {
    $$('[data-say]').forEach(o => o.setAttribute('aria-pressed', o === b))
    const box = $('.heard'), out = $('.made'), ear = honey('#ear'), mine = ++hearing
    out.replaceChildren(); box.classList.add('hearing'); ear.set('listen')
    setTimeout(() => {
      if (mine !== hearing) return
      box.classList.remove('hearing'); ear.set('proud', ear.fill + .1).hop(); drop?.gulp()
      out.append(...made[b.dataset.say].map(card))
    }, calm.matches ? 0 : 1300)
  }
})

// The one video.
const guard = [
  ['angry', 'Nope. Grandma first.', 'Just five minutes'], ['angry', "That's what you said three weeks ago.", "Okay. I'll call her"],
  ['proud', "That's my human. The video will still be there.", 'Open Videos anyway'],
]
let at = 0
$('#try').onclick = e => {
  const [mood, text, next] = guard[at++ % guard.length]
  honey('#bouncer').set(mood, .2).hop()
  say($('#no'), text)
  e.currentTarget.textContent = next
  if (mood === 'proud') drop?.gulp()
}

// The tick.
let done = false
$('.row').onclick = e => {
  done = !done
  e.currentTarget.setAttribute('aria-pressed', done)
  $('#count').textContent = done ? 'All done!' : '0 of 1 done'
  $('#cheer').textContent = done ? "See? That's how a jar begins." : 'Well? How was she?'
  $('.widget').classList.toggle('all', done)
  honey('#mini').set(done ? 'cheer' : 'idle', done ? .5 : .1)
  if (done) { honey('#mini').hop(); drop?.gulp() }
}

// Whoever scrolls lives through a hundred days.
const days = [[1, 'You called grandma.'], [3, 'Ten pages before bed. You even remember them.'], [7, 'Grandma calls you now.'], [30, 'The book is finished.'], [60, 'Somebody asks how you do it.'], [100, 'You haven\'t said "I was going to" in a while.']]
const stage = $('#days'), hold = $('.hold')
const way = () => clamp((scrollY - stage.offsetTop) / (stage.offsetHeight - innerHeight))
let told = ''
function count() {
  const p = way() * (days.length - 1), i = Math.min(days.length - 2, Math.floor(p))
  // It rests at each of them, and runs in between.
  const part = soft(clamp((p - i - .35) / .6)), n = Math.round(mix(days[i][0], days[i + 1][0], part)), words = days[part > .96 ? i + 1 : i][1]
  $('#day').textContent = n
  hold.style.setProperty('--way', way().toFixed(3))
  if (words !== told) { told = words; say($('#then'), words) }
}

// Somebody's own promise.
$('.ask-me').onsubmit = e => {
  e.preventDefault()
  const words = $('#promise').value.trim(), glad = honey('#glad')
  if (!words) { say($('#deal'), 'One small thing is enough.'); return $('#promise').focus() }
  glad.set('eager', .35).hop()
  drop?.splash()
  const r = $('#deal').getBoundingClientRect()
  if (r.top < 90 || r.bottom > innerHeight) $('#deal').scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' })
  say($('#deal'), `"${words}." Got it. I'll hold you to that, but you'll need me on your phone.`.replace(/([.!?])\.(")/, '$1$2'))
}

// Where the drop is on its way: it goes from one mark on the page to the next, always a little above the middle of the screen.
const marks = $$('[data-way]')
let stops = [], tall = innerHeight, top0 = 0, surface = 0
function measure() {
  tall = innerHeight
  const line = tall * .46
  stops = marks.map(m => {
    const r = m.getBoundingClientRect(), x = r.left + r.width / 2
    if ('stay' in m.dataset) return { x, from: stage.offsetTop, to: stage.offsetTop + stage.offsetHeight - tall, y: m.offsetTop + m.offsetHeight / 2 }
    const s = r.top + scrollY + r.height / 2 - line
    return { x, from: s, to: s, y: line }
  })
  top0 = $('.lid').offsetHeight
  surface = $('#surface').getBoundingClientRect().top + scrollY
  count()
}
function where(s) {
  const narrow = innerWidth < 861, gone = clamp(s / (tall * .25)), first = stops[0]
  const i = Math.max(0, stops.findLastIndex(o => s >= o.from)), a = stops[i], b = stops[i + 1]
  const t = b && s > a.to ? soft(clamp((s - a.to) / Math.max(1, b.from - a.to))) : 0
  const x = b ? mix(a.x, b.x, t) : a.x, y = b ? mix(a.y, b.y, t) : a.y
  const grown = (done ? 1.2 : 1) + (s > stage.offsetTop ? way() * 1.1 : 0)
  return { home: first.x, x, y: mix(tall * (narrow ? .25 : .27), y, soft(gone)), hangs: 1 - gone, back: (gone < 1 ? 0 : (s / (tall * .25) - 1) / .8), grown, size: narrow ? .95 : 1 }
}
/** The small drops that come from all sides while the days go by. */
function more(s, d, w, h) {
  const p = way()
  if (p <= 0 || p >= 1) return []
  return Array.from({ length: 11 }, (_, i) => {
    const t = clamp((p - i * .083) / .15)
    if (t <= 0 || t >= 1) return null
    const a = i * 2.4 + .6, far = Math.max(w, h) * .62, e = t * t
    const x = mix(d.x + Math.cos(a) * far, d.x, e), y = mix(d.y + Math.sin(a) * far * .8, d.y, e), q = Math.atan2(d.y - y, d.x - x)
    return { x, y, r: 8 + 4 * (i % 3), dx: -Math.cos(q) * (16 + 40 * t), dy: -Math.sin(q) * (16 + 40 * t) }
  }).filter(Boolean)
}
const canvas = $('#nectar')
drop = nectar(canvas, {
  where, more, edges: () => ({ top: top0 - scrollY, pool: surface - scrollY }),
  land: down => { honey('#glad').set(down ? 'cheer' : 'idle', down ? 1 : .2); if (down) honey('#glad').hop() },
  // Every Honey on the page has an eye on the drop.
  watch: d => { if (!d.sunk) for (const [host, h] of all) { const r = host.getBoundingClientRect(); if (r.bottom > 0 && r.top < tall) h.look(d.x, d.y) } },
})
document.documentElement.classList.toggle('live', !!drop)
addEventListener('scroll', count, { passive: true })
addEventListener('resize', measure)
new ResizeObserver(measure).observe(document.body)
document.fonts?.ready.then(measure)
measure()
// The edges between the parts begin to drip once they are seen.
const drips = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); drips.unobserve(e.target) } }), { rootMargin: '0px 0px -12% 0px' })
$$('main > section').forEach(s => drips.observe(s))

// Straight to the newest file. Without an answer from GitHub, the buttons lead to its page.
fetch('https://api.github.com/repos/dhanushscience/badger/releases/latest').then(r => r.ok ? r.json() : null).then(o => {
  const file = o?.assets?.find(a => a.browser_download_url?.startsWith('https://github.com/dhanushscience/badger/releases/') && a.name.endsWith('.apk'))
  if (!file) return
  $$('[data-get]').forEach(a => { a.href = file.browser_download_url })
  $$('[data-version]').forEach(e => { e.textContent = `${o.name}, ${Math.round(file.size / 1e6)} MB.` })
}).catch(() => {})
