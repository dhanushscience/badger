import { Honey } from './honey.js'

const $ = (q, from = document) => from.querySelector(q), $$ = (q, from = document) => [...from.querySelectorAll(q)]
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const all = new Map($$('[data-honey]').map(e => [e, new Honey(e)]))
const honey = q => all.get($(q))
const say = (e, text) => { e.textContent = text; e.classList.remove('new'); void e.offsetWidth; e.classList.add('new') }

/** Drops of honey fly out of [from]. */
function splash(from, many = 12) {
  if (calm.matches) return
  const r = from.getBoundingClientRect()
  for (let i = 0; i < many; i++) {
    const d = document.createElement('i'), side = (i / (many - 1) - .5) * r.width * 1.7, up = 90 + Math.random() * 190
    d.className = 'drop'
    d.style.left = `${r.left + r.width / 2 - 8}px`
    d.style.top = `${r.top + r.height * .62}px`
    document.body.append(d)
    d.animate([
      { transform: 'scale(.3)' },
      { transform: `translate(${side * .55}px, ${-up}px) scale(${.7 + Math.random() * .7})`, offset: .38, easing: 'ease-in' },
      { transform: `translate(${side}px, 170px) scale(.6)`, opacity: 0 },
    ], { duration: 950 + Math.random() * 350, easing: 'ease-out' }).onfinish = () => d.remove()
  }
}

// Honey can be poked.
const pokes = [
  ['cheer', 'Hey! That tickles.'], ['cool', 'You again. I like you.'], ['think', "Don't you have something to do?"],
  ['angry', 'One more and I put you on the list.'], ['kind', 'Fine. You are on the list.'], ['cheer', "Let's go, then!"],
]
$$('.poke').forEach(b => {
  const h = all.get($('[data-honey]', b)), words = $('.says', b.parentElement)
  let n = 0
  b.onclick = () => {
    const [mood, text] = pokes[n++ % pokes.length]
    h.set(mood, h.fill + .12).hop()
    splash(b)
    if (words) say(words, text)
  }
})
if (matchMedia('(hover: hover)').matches && !calm.matches) {
  let waits = false
  addEventListener('pointermove', e => {
    if (waits) return
    waits = true
    requestAnimationFrame(() => {
      waits = false
      for (const [host, h] of all) { const r = host.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) h.look(e.clientX, e.clientY) }
    })
  }, { passive: true })
}

// 06:30, how somebody feels.
const feelings = {
  great: ['sun', "Good. Let's use it before it wears off."], okay: ['idle', 'Okay is plenty. One small thing first.'],
  low: ['lonely', 'Then we do one thing today, and it counts.'], stressed: ['think', "Breathe. I've got the list. You only need the first line."],
}
$$('[data-feel]').forEach(b => {
  b.setAttribute('aria-pressed', false)
  b.onclick = () => {
    $$('[data-feel]').forEach(o => o.setAttribute('aria-pressed', o === b))
    const [mood, text] = feelings[b.dataset.feel]
    honey('#feeler').set(mood, .45).hop()
    say($('#feel'), text)
  }
})

// 09:10, what a sentence turns into.
const made = [
  [['Reminder', 'Call the dentist', 'Tomorrow, 10:00']],
  [['Note', 'An app where neighbours swap seeds.', "It's in today's notes"]],
  [['Note', 'I met Asha. She wants the photos by Monday.', "It's in today's notes"], ['Suggested reminder', 'Send Asha the photos', 'Monday, pick a time', 'Add']],
  [['Cancel this?', 'Call the dentist', 'Tomorrow, 10:00', 'Yes, cancel it', 'Cancelled']],
]
let hearing = 0
function card([kind, title, when, button, after = 'Added']) {
  const c = document.createElement('div')
  c.className = 'card'
  for (const [tag, text] of [['small', kind], ['b', title], ['span', when]]) c.append(Object.assign(document.createElement(tag), { textContent: text }))
  if (button) {
    const add = Object.assign(document.createElement('button'), { textContent: button })
    add.onclick = () => { add.textContent = after; add.disabled = true; splash(add, 7); honey('#ear').set('cheer', 1).hop() }
    c.append(add)
  }
  return c
}
$$('[data-say]').forEach(b => {
  b.setAttribute('aria-pressed', false)
  b.onclick = () => {
    $$('[data-say]').forEach(o => o.setAttribute('aria-pressed', o === b))
    const box = $('.heard'), out = $('.made'), ear = honey('#ear'), mine = ++hearing
    out.replaceChildren()
    box.classList.add('hearing')
    ear.set('listen')
    setTimeout(() => {
      if (mine !== hearing) return
      box.classList.remove('hearing')
      ear.set('proud', ear.fill + .1).hop()
      out.append(...made[b.dataset.say].map(card))
    }, calm.matches ? 0 : 1300)
  }
})

// 12:40, the widget.
const rows = $$('.row')
rows.forEach(r => {
  let got = 0
  const of = +(r.dataset.of || 1), ring = $('.ring', r)
  r.onclick = () => {
    got = got === of ? 0 : got + 1
    const done = got === of
    r.setAttribute('aria-pressed', done)
    if (of > 1) {
      $('small', r).textContent = `${got} of ${of} glasses`
      ring.textContent = done || !got ? '' : got
      ring.style.setProperty('--part', got / of)
    }
    const n = rows.filter(o => o.getAttribute('aria-pressed') === 'true').length, everything = n === rows.length
    $('#count').textContent = everything ? 'All done!' : `${n} of ${rows.length} done`
    $('#cheer').textContent = everything ? 'Look at you go.' : n ? 'Good going. The jar is filling.' : 'Pick one. Any one.'
    $('.widget').classList.toggle('all', everything)
    honey('#mini').set(everything ? 'cheer' : n ? 'proud' : 'idle', n / rows.length)
    if (done) { honey('#mini').hop(); splash(everything ? $('.widget') : ring, everything ? 22 : 7) }
  }
})

// 14:20, the guard.
const guard = [
  ['red', 'Nope. First: read ten pages.', "I'll read, okay?"], ['kind', "Take your time. I'm not going anywhere.", 'Done! Ten pages'],
  ['cheer', 'See? Go on, enjoy your videos.', 'Open Videos again'], ['cool', "Now it's your time. Well earned.", 'Open Videos anyway'],
]
let at = 0
$('#try').onclick = e => {
  const [mood, text, next] = guard[at++ % guard.length], h = honey('#bouncer').set(mood, mood === 'cheer' ? 1 : .6).hop()
  say($('#no'), text)
  e.currentTarget.textContent = next
  if (mood === 'cheer') splash(h.svg)
}

// 22:00, a plan that ends with a question.
$('.learn').onsubmit = e => {
  e.preventDefault()
  const words = $('#learned').value.trim(), h = honey('.asleep')
  if (!words) { say($('#kept'), 'One word is enough.'); return $('#learned').focus() }
  h.set('cheer', 1).hop()
  splash(h.svg, 16)
  $('#kept').textContent = `Done! "${words}" stays with today.`
  setTimeout(() => h.set('sleep'), 3200)
}

// Day 1 to 365, with five things done a day. The goals, names and points are the ones in the app.
const ways = [
  [n => Math.ceil(n / 5), n => n === 1 ? 'The first thing is done. It begins!' : `${n} things done.`, { 1: 'First drop', 10: 'Sweet tooth', 50: 'Half a jar', 100: 'Full jar', 250: 'Honey cellar', 500: 'Busy paws', 1000: 'A thousand drops' }],
  [n => Math.ceil(n / 10) * 7, n => `${n} things done on weekends.`, { 10: 'Weekend digger', 50: 'Weekend hero' }],
  [n => n, n => n === 1 ? 'Everything done, a whole day long.' : `Everything done on ${n} days.`, { 1: 'Clean sweep', 10: 'Spotless', 50: 'Polished', 100: 'Golden days' }],
  [() => 1, n => `${n} things done in a single day.`, { 5: 'Big appetite' }],
  [n => n, n => `${n} days in a row.`, { 3: 'Warm paws', 7: 'One whole week', 14: 'Fortnight', 30: 'Full moon', 60: 'Stubborn', 100: 'Unstoppable', 200: 'Thick skin', 365: 'Around the sun' }],
]
const won = ways.flatMap(([when, how, names]) => Object.entries(names).map(([n, name]) => ({ day: when(+n), name, how: how(+n) }))).sort((a, b) => a.day - b.day)
const ranks = [[30, 'Legend'], [23, 'Guardian'], [17, 'Fearless badger'], [12, 'Night prowler'], [8, 'Honey hunter'], [5, 'Digger'], [3, 'Sniffer'], [0, 'Curious cub']]
let last
function ahead() {
  const d = +$('#days').value, got = won.filter(w => w.day <= d), new_ = got.at(-1), points = d * 50 + got.length * 50
  let level = 1
  while (50 * (level + 1) * level <= points) level++
  $('#day').textContent = d
  $('#rank').textContent = ranks.find(([from]) => level >= from)[1]
  $('#level').textContent = `Level ${level}`
  $('#sums').textContent = `${(d * 5).toLocaleString('en')} things done, ${got.length} achievements`
  $('#badge').textContent = new_.name
  $('#how').textContent = new_.how
  const run = d >= 100 ? 'gold' : d >= 30 ? 'star' : d >= 14 ? 'cool' : d >= 7 ? 'crown' : 'proud'
  if (honey('#star').wanted !== run) honey('#star').set(run).hop()
  if (last && last !== new_.name) honey('#star').hop()
  last = new_.name
}
$('#days').oninput = ahead
ahead()
$$('[data-wall]').forEach(b => b.onclick = () => {
  $$('[data-wall]').forEach(o => o.setAttribute('aria-pressed', o === b))
  $('#poster').className = `poster ${b.dataset.wall}`
})
const looks = ['cheer', 'crown', 'cool', 'star', 'gold', 'ghost', 'kind']
let look = 0
$('[data-face]').onclick = () => honey('#star').set(looks[look++ % looks.length]).hop()

// Every face of the icon has a whole badger behind it.
$$('[data-try]').forEach(b => b.onclick = () => {
  $$('[data-try]').forEach(o => o.setAttribute('aria-pressed', o === b))
  honey('#actor').set(b.dataset.try).hop()
  say($('#mood'), b.dataset.words)
  const r = $('#actor').getBoundingClientRect()
  if (r.bottom < 80 || r.top > innerHeight - 80) $('#actor').scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' })
})

// The jar at the top fills while the day goes by.
const jar = $('.jar'), clock = $('.clock'), day = $$('[data-time], [data-day]'), path = $('.path'), walker = $('.walker')
const minutes = t => { const [h, m] = t.split(':'); return h * 60 + +m }
function scroll() {
  const mid = scrollY + innerHeight / 2, end = $('#get').offsetTop
  jar.classList.toggle('on', scrollY > innerHeight * .5)
  jar.style.setProperty('--day', Math.min(1, scrollY / (end - innerHeight * .2)).toFixed(3))
  // Honey walks along underneath, and is there when the page asks for the first day.
  const from0 = $('#why').offsetTop, way = Math.max(0, Math.min(1, (mid - from0) / (end - from0)))
  path.classList.toggle('on', mid > from0 && mid < end)
  path.style.setProperty('--way', way.toFixed(4))
  if (!calm.matches) walker.style.setProperty('--step', `${(Math.sin(scrollY / 34) * 7).toFixed(1)}deg`)
  const filled = Math.round(way * 10) / 10
  if (honey('#walker').fill !== filled) honey('#walker').set('ahead', filled)
  const i = day.reduce((last, s, n) => s.offsetTop <= mid ? n : last, -1), here = day[Math.max(0, i)], next = day[i + 1], from = here.dataset.time ? minutes(here.dataset.time) : 0
  // It stands still while somebody reads, and runs on towards the next part.
  const part = i < 0 || !next ? 0 : Math.max(0, (mid - here.offsetTop) / here.offsetHeight * 3 - 2)
  if (here.dataset.day || next?.dataset.day) {
    const a = +(here.dataset.day || 1), b = +(next?.dataset.day || a), d = Math.round(a + (b - a) * part)
    clock.textContent = d === 1 ? here.dataset.time : `Day ${d}`
    return
  }
  const now = Math.round((from + (next ? (minutes(next.dataset.time) - from) * part : 0)) / 5) * 5
  clock.textContent = `${`${Math.floor(now / 60)}`.padStart(2, '0')}:${`${now % 60}`.padStart(2, '0')}`
}
addEventListener('scroll', scroll, { passive: true })
addEventListener('resize', scroll)
scroll()

// Straight to the newest file. Without an answer from GitHub, the buttons lead to its page.
fetch('https://api.github.com/repos/dhanushscience/badger/releases/latest').then(r => r.ok ? r.json() : null).then(o => {
  const file = o?.assets?.find(a => a.browser_download_url?.startsWith('https://github.com/dhanushscience/badger/releases/') && a.name.endsWith('.apk'))
  if (!file) return
  $$('[data-get]').forEach(a => { a.href = file.browser_download_url })
  $$('[data-version]').forEach(e => { e.textContent = `${o.name}, ${Math.round(file.size / 1e6)} MB.` })
}).catch(() => {})
