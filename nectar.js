/* The honey of the page: what hangs under the lid, the one drop that travels down with the reader, the small ones that join it, and the
   surface it falls into. All of it is one soft shape, worked out for every point of the screen, and lit as if it were round. */
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const { min, max, abs, sin, cos, exp, hypot, PI } = Math
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, soft = t => t * t * (3 - 2 * t)
const MOST = 18

const SHAPE = `#version 300 es
precision highp float;
uniform vec2 size; uniform float u, top, pool, time; uniform vec3 ring; uniform int many; uniform vec3 A[${MOST}]; uniform vec3 B[${MOST}];
out vec4 color;
float dot2(vec2 v) { return dot(v, v); }
// A round body from one circle to another. By Inigo Quilez, iquilezles.org/articles/distfunctions
float cone(vec2 p, vec2 a, vec2 b, float r1, float r2) {
  vec2 ba = b - a; float l2 = dot2(ba), rr = r1 - r2;
  if (l2 <= rr * rr + .01) return length(p - (r1 > r2 ? a : b)) - max(r1, r2);
  float a2 = l2 - rr * rr, il2 = 1. / l2; vec2 pa = p - a; float y = dot(pa, ba), z = y - l2, x2 = dot2(pa * l2 - ba * y) * il2, y2 = y * y, z2 = z * z, k = sign(rr) * rr * rr * x2;
  if (sign(z) * a2 * z2 > k) return sqrt((x2 + z2) * il2) - r2;
  if (sign(y) * a2 * y2 < k) return sqrt((x2 + y2) * il2) - r1;
  return (sqrt(x2 * a2) + y * rr) * il2 - r1;
}
// How far it is to the honey, and how round the honey is there.
vec2 melt(vec2 a, vec2 b, float k) { float h = max(k - abs(a.x - b.x), 0.) / k; return vec2(min(a.x, b.x) - h * h * k * .25, mix(b.y, a.y, clamp(.5 + .5 * (b.x - a.x) / k, 0., 1.))); }
vec2 map(vec2 p) {
  float far = abs(p.x - ring.x);
  vec2 d = vec2(p.y - top - 5. * u * sin(p.x / (90. * u) + 1.) - 3. * u * sin(p.x / (37. * u)), 26. * u);
  float w = pool + 3. * u * sin(p.x / (110. * u) + time) + 2. * u * sin(p.x / (47. * u) - time * 1.4) + ring.y * cos(far / (26. * u) - ring.z) * exp(-far / (190. * u));
  d = melt(d, vec2(w - p.y, 34. * u), 46. * u);
  for (int i = 0; i < many; i++) { float r = max(A[i].z, B[i].z); d = melt(d, vec2(cone(p, A[i].xy, B[i].xy, A[i].z, B[i].z), max(r, 5.)), clamp(r * 1.3, 6. * u, 34. * u)); }
  return d;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 m = map(p);
  float body = smoothstep(.8, -.8, m.x), low = 1. - smoothstep(pool + 46. * u, pool + 170. * u, p.y);
  float shade = .26 * smoothstep(20. * u, -14. * u, map(p - vec2(11., 20.) * u).x) * (1. - body) * low;
  if (body < .004) { color = vec4(vec3(.04, .03, .10) * shade, shade); return; }
  // Looked at from a little further away, or a drop would have a crease down its middle.
  float e = max(1.5, m.y * .3);
  vec2 g = vec2(map(p + vec2(e, 0.)).x - map(p - vec2(e, 0.)).x, map(p + vec2(0., e)).x - map(p - vec2(0., e)).x) / (2. * e);
  float s = 1. - clamp(-m.x / m.y, 0., 1.); vec3 n = normalize(vec3(g * s, sqrt(max(1. - s * s, .0009))));
  vec3 deep = vec3(.961, .627, .063), gold = vec3(1., .80, .22), dark = vec3(.74, .33, 0.);
  // Thin honey is lighter, and light that falls in on one side comes out on the other.
  vec3 c = mix(deep, gold, .55 * s * s);
  vec2 from = normalize(vec2(-.5, -.8));
  c = mix(c, dark, .55 * pow(s, 3.) * clamp(.35 + dot(n.xy, from), 0., 1.));
  c += vec3(1., .78, .30) * .55 * pow(clamp(dot(n.xy, -from), 0., 1.), 2.2);
  c = mix(c, dark, .5 * smoothstep(.86, 1., s));
  // A window and a lamp, seen in it.
  vec3 r = reflect(vec3(0., 0., -1.), n);
  float window = smoothstep(.22, .36, -r.x) * smoothstep(.98, .80, -r.x) * smoothstep(.30, .42, -r.y) * smoothstep(1., .86, -r.y);
  c = mix(c, vec3(1.), .82 * window * smoothstep(4. * u, 12. * u, m.y));
  c += pow(max(dot(n, normalize(vec3(.42, .55, .9))), 0.), 46.) * .28 * smoothstep(.05, .3, s);
  float a = body * low;
  color = vec4(c * a + vec3(.04, .03, .10) * shade * (1. - a), a + shade * (1. - a));
}`

/** Starts the honey on [canvas]. [where] says for a scroll position where the drop should be, [more] which others are on their way to it, and [land] is called when it falls in. */
export function nectar(canvas, { where, more, edges, land, watch }) {
  const gl = !calm.matches && canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' })
  if (!gl) return null
  const make = (kind, text) => { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); return s }
  const program = gl.createProgram()
  gl.attachShader(program, make(gl.VERTEX_SHADER, '#version 300 es\nvoid main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0., 1.); }'))
  gl.attachShader(program, make(gl.FRAGMENT_SHADER, SHAPE)); gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(program)); return null }
  gl.useProgram(program)
  const at = Object.fromEntries(['size', 'u', 'top', 'pool', 'time', 'ring', 'many', 'A', 'B'].map(n => [n, gl.getUniformLocation(program, n)]))

  let w = 0, h = 0, k = 1, last = 0, running = false, awake = 0, born = performance.now()
  const drop = { x: 0, y: 0, vx: 0, vy: 0, r: 0, grown: 1, sunk: false, here: false }
  const sparks = [], ring = { x: 0, size: 0, at: 0 }
  const resize = () => {
    w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return
    k = min(devicePixelRatio || 1, w < 700 ? 1.5 : 1.25)
    canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); gl.viewport(0, 0, canvas.width, canvas.height); wake()
  }
  const unit = () => clamp(w / 1200, .62, 1.1)

  function splash(x, y, now) {
    const u = unit()
    Object.assign(ring, { x, size: 24 * u, at: now })
    for (let i = 0; i < 8; i++) sparks.push({ x, y, vx: (i - 3.5) * 70 * u + 40 * sin(i * 9), vy: -(430 + 210 * abs(sin(i * 3.7))) * u, r: (6 + 6 * abs(sin(i * 5))) * u })
  }
  function frame(now) {
    if (!h) { running = false; return }
    const dt = min(.04, (now - last) / 1000 || .016); last = now
    const u = unit(), t = (now - born) / 1000, s = scrollY, { top, pool } = edges(), want = where(s), blobs = []
    const add = (ax, ay, ar, bx, by, br) => { if (blobs.length < MOST && max(ay, by) > -120 && min(ay, by) < h + 120 && max(ar, br) > .6) blobs.push([ax, ay, ar, bx, by, br]) }

    // What hangs under the lid. It runs down when the page opens, and goes on moving a little.
    if (top > -260 * u) for (let i = 0; i < 9; i++) {
      const fx = (i + .5 + .32 * sin(i * 7.3)) / 9, x = fx * w, lazy = soft(clamp((t - .15 * (i * 5 % 9)) / 2.4))
      if (abs(x - want.home) < 62 * u) continue
      const long = (34 + 92 * abs(sin(i * 4.1 + 1))) * (fx < want.home / w - .2 ? .55 : 1) * u * lazy + 7 * u * sin(t * .8 + i), r = (8 + 9 * abs(sin(i * 2.7))) * u
      add(x, top - 10, r * 1.2, x, top + long, r)
    }

    // The drop follows the reader like something heavy: late, and it swings past a little.
    const base = clamp(w * .05, 17, 32) * (want.size || 1)
    // It grows out of what hangs there, unless the page opens further down.
    if (!drop.here) Object.assign(drop, { x: want.x, y: want.hangs ? top : want.y, here: true })
    const out = soft(clamp((t - .5) / 2.2))
    const tx = want.x, ty = mix(top, want.y, want.hangs ? out : 1)
    const pull = want.hangs ? 60 : 38, slow = want.hangs ? 13 : 9
    drop.vx += ((tx - drop.x) * pull - drop.vx * slow) * dt; drop.vy += ((ty - drop.y) * pull - drop.vy * slow) * dt
    drop.x += drop.vx * dt; drop.y = clamp(drop.y + drop.vy * dt, -80, h + 80)
    const sunk = pool < drop.y - 6
    if (sunk && !drop.sunk) {
      splash(drop.x, pool, now)
      land?.(true)
    } else if (!sunk && drop.sunk) land?.(false)
    drop.sunk = sunk
    drop.r = mix(drop.r, sunk ? 0 : base * drop.grown, 1 - exp(-dt * (sunk ? 5 : 7)))
    drop.grown = mix(drop.grown, want.grown || 1, 1 - exp(-dt * 5))
    const fast = clamp(hypot(drop.vx, drop.vy) / 900), long = drop.r * (1.35 + 2.6 * fast), up = hypot(drop.vx, drop.vy) > 30 ? [-drop.vx, -drop.vy - 260] : [0, -1], len = hypot(...up)
    const wob = drop.r * .05 * sin(t * 2.3)
    if (drop.r > 1) add(drop.x, drop.y + wob, drop.r, drop.x + up[0] / len * long, drop.y + up[1] / len * long, drop.r * mix(.16, .07, fast))
    // The thread it hangs on gets thinner, and lets go.
    if (want.hangs > 0) add(want.home, top - 12, 17 * u * mix(.5, 1, want.hangs), drop.x, drop.y - drop.r * .8, mix(1.1, 8 * u, want.hangs) * out)
    else if (top > -260 * u) { const back = soft(clamp(want.back)); add(want.home, top - 12, 17 * u, want.home, top + mix(150, 34, back) * u, mix(3, 11, back) * u) }

    for (const m of more(s, drop, w, h)) add(m.x, m.y, m.r * u, m.x + (m.dx || 0), m.y + (m.dy || -m.r * 1.5 * u), m.r * .2 * u)
    for (const p of sparks) { p.vy += 1150 * u * dt; p.x += p.vx * dt; p.y += p.vy * dt; add(p.x, p.y, p.r, p.x - p.vx * .03, p.y - p.vy * .03, p.r * .4) }
    for (let i = sparks.length; i--;) if (sparks[i].y > h + 60 || sparks[i].y > pool + 20) sparks.splice(i, 1)

    const since = (now - ring.at) / 1000
    gl.uniform2f(at.size, canvas.width, canvas.height); gl.uniform1f(at.u, u * k); gl.uniform1f(at.top, top * k); gl.uniform1f(at.pool, pool * k); gl.uniform1f(at.time, t % 1000)
    gl.uniform3f(at.ring, ring.x * k, ring.size * k * exp(-since * 1.5), since * 9)
    gl.uniform1i(at.many, blobs.length)
    const a = new Float32Array(MOST * 3), b = new Float32Array(MOST * 3)
    blobs.forEach(([ax, ay, ar, bx, by, br], i) => { a.set([ax * k, ay * k, ar * k], i * 3); b.set([bx * k, by * k, br * k], i * 3) })
    gl.uniform3fv(at.A, a); gl.uniform3fv(at.B, b)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    watch?.(drop)
    // Comes to rest some seconds after the last touch: nobody has to pay for a forgotten page with their battery.
    if (document.hidden || now > awake) { running = false; return }
    requestAnimationFrame(frame)
  }
  function wake(ms = 9000) { awake = performance.now() + ms; if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame) } }
  new ResizeObserver(resize).observe(canvas); addEventListener('scroll', () => wake(), { passive: true }); addEventListener('pointermove', () => wake(), { passive: true })
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake() })
  return { wake, drop, gulp() { drop.vy -= 260; drop.r *= 1.35; wake() }, splash() { splash(drop.x, edges().pool, performance.now()); wake() } }
}
