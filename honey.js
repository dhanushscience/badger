/* Honey the honey badger, drawn from the same shapes as in the app: 200 by 200, a face for every mood, and a jar that fills. */
const P = {
  tail: 'M146 172q30 2 32 -20q1 -9 -7 -8q-3 14 -25 12z', tailTip: 'M172 145q8 -2 6 8q-3 10 -11 14q5 -12 5 -22z',
  back: 'M50 160q-4 -50 50 -50t50 50q0 30 -50 30t-50 -30z', belly: 'M59 162q0 -46 41 -46t41 46q0 28 -41 28t-41 -28z',
  jar: 'M78 140h44q7 4 7 13v18q0 11 -11 11H82q-11 0 -11 -11v-18q0 -9 7 -13z', honey: 'M40 140q10 -4 20 0t20 0t20 0t20 0t20 0t20 0v60H40z',
  armL: 'M62 134q-10 20 12 29', clawL: 'M76 157l7 1M75 163l7 3M71 168l5 5', armR: 'M138 134q10 20 -12 29', clawR: 'M124 157l-7 1M125 163l-7 3M129 168l-5 5',
  head: 'M42 78q0 -52 58 -52t58 52q0 44 -58 44t-58 -44z', mantle: 'M43 70q3 -46 57 -46t57 46q-12 -9 -25 -7q-14 2 -22 6q-10 4 -20 0q-8 -4 -22 -6q-13 -2 -25 7z',
  tuft: 'M91 27q3 -11 9 -13q-1 6 1 8q5 -5 11 -4q-5 4 -5 10z', nose: 'M92 92q8 -4 16 0q1 7 -8 9q-9 -2 -8 -9z',
  happy: 'M64 85q10 -13 20 0M116 85q10 -13 20 0', asleep: 'M65 82q9 8 18 0M117 82q9 8 18 0',
  smile: 'M89 105q5 6 11 1q6 5 11 -1', soft: 'M93 108q7 4 14 0', open: 'M88 104q12 5 24 0q-1 14 -12 14t-12 -14z',
  madBrows: 'M58 60l24 11M142 60l-24 11', teeth: 'M88 106h24v9H88zM96 106v9M104 106v9', flat: 'M95 108h10',
  shades: 'M58 72h84v5q-2 19 -19 19q-14 0 -18 -15h-10q-4 15 -18 15q-17 0 -19 -19z', shine: 'M67 78l7 11M118 78l7 11', zed: 'M160 28h10l-10 12h10',
}
const stroke = (d, w, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const eyes = (size, dx = 0, dy = 0) => [74, 126].map(x => `<ellipse cx="${x}" cy="82" rx="11" ry="13" fill="#fff"/><g class="pupil"><circle cx="${x + dx}" cy="${82 + dy}" r="${size}" fill="#1A1C20"/><circle cx="${x + dx + size * .35}" cy="${82 + dy - size * .4}" r="${size * .36}" fill="#fff"/></g>`).join('')
const FACES = {
  idle: `<g class="blink">${eyes(6.8)}</g>` + stroke(P.smile, 3, '#F4EFE4'),
  eager: `<g class="blink">${eyes(9)}</g><path d="${P.open}" fill="#8F2F3F"/>`,
  cheer: stroke(P.happy, 4.5, '#fff') + `<path d="${P.open}" fill="#8F2F3F"/>`,
  kind: `<g class="blink">${eyes(7.6)}</g>` + stroke(P.soft, 3, '#F4EFE4'),
  think: `<g class="blink">${eyes(6.8, 3, -5)}</g>` + stroke(P.flat, 3, '#F4EFE4'),
  angry: eyes(4.6) + stroke(P.madBrows, 7, '#2F323A') + `<path d="${P.teeth}" fill="#F4EFE4" stroke="#121317" stroke-width="1.6"/>`,
  cool: `<path d="${P.shades}" fill="#121317"/>` + stroke(P.shine, 4, 'rgba(255,255,255,.7)') + stroke(P.smile, 3, '#F4EFE4'),
  sleep: stroke(P.asleep, 4, '#fff') + stroke(P.soft, 3, '#F4EFE4'),
}
let born = 0

export class Honey {
  /** Takes the place of what is in [host], which says in words what Honey is there for. */
  constructor(host) {
    const n = ++born, id = name => `h${n}${name}`
    host.innerHTML = `<svg viewBox="0 0 200 204" class="honey" aria-hidden="true"><defs>
      <radialGradient id="${id('b')}" gradientUnits="userSpaceOnUse" cx="84" cy="128" r="78"><stop offset="0" stop-color="#555B69"/><stop offset=".55" stop-color="#2F323A"/><stop offset="1" stop-color="#23262D"/></radialGradient>
      <radialGradient id="${id('h')}" gradientUnits="userSpaceOnUse" cx="76" cy="52" r="92"><stop offset="0" stop-color="#555B69"/><stop offset=".55" stop-color="#2F323A"/><stop offset="1" stop-color="#23262D"/></radialGradient>
      <linearGradient id="${id('m')}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="14" y2="80"><stop stop-color="#fff"/><stop offset="1" stop-color="#C6CDD6"/></linearGradient>
      <linearGradient id="${id('k')}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="110" y2="190"><stop stop-color="#E2E6EA"/><stop offset="1" stop-color="#A7AFB9"/></linearGradient>
      <linearGradient id="${id('y')}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="138" y2="186"><stop stop-color="#FFCB45"/><stop offset="1" stop-color="#EE8A12"/></linearGradient>
      <radialGradient id="${id('c')}"><stop stop-color="#FF8C7A" stop-opacity=".5"/><stop offset="1" stop-color="#FF8C7A" stop-opacity="0"/></radialGradient>
      <clipPath id="${id('j')}"><path d="${P.jar}"/></clipPath></defs>
      <ellipse cx="100" cy="192" rx="56" ry="6.5" opacity=".16"/>
      <g class="body"><path d="${P.tail}" fill="#2F323A"/><path d="${P.tailTip}" fill="#E4E8EA"/><path d="${P.back}" fill="url(#${id('k')})"/><path d="${P.belly}" fill="url(#${id('b')})"/>
      <ellipse cx="74" cy="186" rx="17" ry="8" fill="#454955"/><ellipse cx="126" cy="186" rx="17" ry="8" fill="#454955"/>
      <g clip-path="url(#${id('j')})"><rect x="70" y="138" width="60" height="46" fill="#F6F3EA"/><g class="fill"><path class="wave" d="${P.honey}" fill="url(#${id('y')})"/></g><rect x="78" y="148" width="5" height="22" rx="2.5" fill="#fff" opacity=".65"/></g>
      <rect x="75" y="133" width="50" height="9" rx="4.5" fill="#E4E8EA"/>
      <g class="arm left">${stroke(P.armL, 17, '#454955')}${stroke(P.clawL, 3.4, '#F4EFE4')}</g><g class="arm right">${stroke(P.armR, 17, '#454955')}${stroke(P.clawR, 3.4, '#F4EFE4')}</g>
      <g class="head"><circle cx="48" cy="62" r="12" fill="#2F323A"/><circle cx="152" cy="62" r="12" fill="#2F323A"/><circle cx="49" cy="63" r="5.5" fill="#8A6470"/><circle cx="151" cy="63" r="5.5" fill="#8A6470"/>
      <path d="${P.head}" fill="url(#${id('h')})"/><path d="${P.mantle}" fill="url(#${id('m')})"/><path d="${P.tuft}" fill="#fff"/>
      <circle cx="58" cy="101" r="12" fill="url(#${id('c')})"/><circle cx="142" cy="101" r="12" fill="url(#${id('c')})"/><ellipse cx="100" cy="101" rx="25" ry="17" fill="#454955"/>
      <g class="face"></g><path d="${P.nose}" fill="#121317"/><ellipse cx="98.500" cy="93.800" rx="3.500" ry="1.300" fill="#fff" opacity=".55"/></g>
      <g class="zed">${stroke(P.zed, 2.6, 'currentColor')}</g></g></svg>`
    this.svg = host.firstElementChild
    this.face = this.svg.querySelector('.face')
    this.set(host.dataset.mood || 'idle', +(host.dataset.fill || .5))
  }

  /** [fill] is how full the jar is, from 0 to 1. */
  set(mood = this.mood, fill = this.fill) {
    if (mood !== this.mood) { this.face.innerHTML = FACES[mood]; this.svg.dataset.mood = this.mood = mood }
    this.fill = Math.max(0, Math.min(1, fill))
    this.svg.style.setProperty('--level', `${44 - 42 * this.fill}px`)
    return this
  }

  hop() { this.svg.classList.remove('hop'); void this.svg.getBoundingClientRect(); this.svg.classList.add('hop'); return this }

  /** Lets the eyes go where the visitor points. */
  look(x, y) {
    const r = this.svg.getBoundingClientRect(), dx = x - r.left - r.width / 2, dy = y - r.top - r.height * .4, far = Math.hypot(dx, dy) || 1, by = Math.min(1, far / 260)
    this.svg.style.setProperty('--px', `${dx / far * by * 3.6}px`); this.svg.style.setProperty('--py', `${dy / far * by * 4.4}px`)
  }
}
