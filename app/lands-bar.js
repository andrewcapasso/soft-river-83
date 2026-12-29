import { $, calm, usd } from './core.js'
import { spring, mix, win } from './grow.js'
import { numbers, GLSL } from './gradients.js'

const clamp = t => Math.min(1, Math.max(0, t)), WIDE = 520, TALL = 184, LOW = 60, SMALL = 350, ROLL = 1.02, TINY = 15 / 64
const put = (e, x, y, s = 1, o = 1) => { e.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${s.toFixed(4)})`; see(e, o) }
const near = (a, b) => Math.abs(a - b) < .8 ? b : a
const see = (e, o) => { e.style.opacity = o; e.style.visibility = o < .004 ? 'hidden' : 'visible' }

const SPOTS = ['+', '$', 7, 6, 5, ',', 4, 3, 2, '.', 1, 0], MOST = 1e8
function number(parent) {
  const box = document.createElement('div'); box.className = 'lands-num num'; box.ariaHidden = true; parent.append(box)
  return { box, cols: SPOTS.map(p => { const e = document.createElement('i'); if (typeof p === 'number') { e.className = 'd'; e.innerHTML = '<s></s><s></s>' } else e.textContent = p; box.append(e); return { p, e, a: e.children[0], b: e.children[1] } }) }
}
const has = (n, p) => typeof p === 'number' ? p <= 2 || n >= 10 ** p : p !== ',' || n >= 1e5, digit = (n, p) => Math.floor(n / 10 ** p) % 10
const ease = t => t <= 0 ? 0 : Math.min(1, 1 + (-1 + (4.5 - 7.4) * t) * Math.exp(-7.4 * t))
let cell = null
function show({ cols }, from, to, t, plus, seat, k = 0) {
  let x = 0, n = 0
  for (const { p, e, a, b } of cols) {
    const late = typeof p === 'number' ? p * .038 : p === '+' ? 0 : .16, q = t >= 1 ? 1 : ease(t * ROLL - late)
    const was = p === '+' ? plus : has(from, p), will = p === '+' ? 0 : has(to, p), here = p === '+' ? plus * (1 - win(t, 0, .22)) : was && will ? 1 : was ? 1 - q : will ? q : 0, room = p === '+' ? plus * (1 - ease(t * ROLL)) : here
    e.style.transform = `translateX(${(seat && will ? mix(x, seat[n++] ?? x, k) : x).toFixed(2)}px)`; see(e, was ? here : here * here)
    if (typeof p === 'number') {
      const end = digit(to, p), start = was ? digit(from, p) : end - 1, v = start + (end - start + 10) % 10 * q, m = Math.floor(v + 1e-6), f = Math.max(0, v - m)
      const A = (m + 10) % 10 + '', B = (m + 1) % 10 + ''; if (a.textContent !== A) a.textContent = A; if (b.textContent !== B) b.textContent = B
      e.classList.toggle('on', f > .001); a.style.transform = `translateY(${(-f * 62).toFixed(2)}px)`; b.style.transform = `translateY(${((1 - f) * 62).toFixed(2)}px)`; b.style.visibility = f > .001 ? 'inherit' : 'hidden'
    }
    x += (typeof p === 'number' ? cell.d : cell[p]) * room
  }
}
const long = n => SPOTS.reduce((x, p) => x + (p !== '+' && has(n, p) ? typeof p === 'number' ? cell.d : cell[p] : 0), 0)
function measure(all) {
  const num = all[0], e = document.createElement('i'), size = s => { e.textContent = s; return parseFloat(getComputedStyle(e).width) }; e.style.position = 'absolute'; num.box.append(e)
  cell = { d: Math.max(...'0123456789'.split('').map(size)) - 1.6, '+': size('+') - 1, $: size('$') - 1.5, ',': size(',') - 1, '.': size('.') - 1 }; e.remove()
  for (const { cols } of all) for (const c of cols) if (typeof c.p === 'number') c.e.style.width = cell.d + 'px'
}
function place(el, says) {
  const node = [...el.childNodes].find(x => x.nodeType === 3), r = document.createRange(); node ? r.selectNode(node) : r.selectNodeContents(el)
  const box = r.getBoundingClientRect(), style = getComputedStyle(el), big = parseFloat(style.fontSize) / 64
  if (el.lands?.says !== says) {
    const copy = document.createElement('span'); copy.textContent = says; copy.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font-family:${style.fontFamily};font-size:${style.fontSize};letter-spacing:${style.letterSpacing};font-variant-numeric:${style.fontVariantNumeric}`; document.body.append(copy)
    const left = copy.getBoundingClientRect().x, one = document.createRange(); el.lands = { says, seat: [...says].map((_, i) => { one.setStart(copy.firstChild, i); one.setEnd(copy.firstChild, i + 1); const c = one.getBoundingClientRect(); return (c.x - left) / big - (/\d/.test(says[i]) ? Math.max(0, cell.d - (c.width - (parseFloat(style.letterSpacing) || 0)) / big) / 2 : 0) }) }
  }
  return { x: box.x, y: box.y + box.height / 2, big, seat: el.lands.seat }
}

const petal = (at, turn, long, wide, edge, melt, from, reach, colors, stops, drift = {}) => ({ at, turn, long, wide, edge, melt, from, reach, colors, stops, drift: { turn: 9, x: .05, y: .05, grow: .04, flow: .05, late: 0, ...drift } })
const LIGHT = { ground: 'black', petals: [
  petal([.86, .9], 152, 2.4, .8, [.014, .16], 0, [0, 0], [.9, 1.1], ['black', 'blue', 'fuscia', 'fuscia1'], [.08, .4, .68, 1], { turn: 5, x: .06, y: .05 }),
  petal([1.42, .95], 168, 2, .55, [.012, .12], 0, [0, 0], [.9, 1.1], ['black', 'fuscia', 'fuscia1', 'orange2'], [.1, .42, .75, 1], { turn: 6, x: .05, y: .05, late: .4, flow: .07 }),
  petal([0, -9], 0, 1, .3, [.1, .1], 0, [0, 0], [1, 1], ['black', 'black', 'black', 'black'], [0, .3, .6, 1])] }
const SKIN = [10 / 255, 25 / 255, 25 / 255], STARTS = [0, 19, 47]
function wash(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true }); if (!gl) return { size() {}, draw() {} }
  let u
  function build() {
    const pr = gl.createProgram(), add = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); gl.attachShader(pr, o) }
    add(gl.VERTEX_SHADER, 'void main(){ gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1); }')
    add(gl.FRAGMENT_SHADER, `out vec4 o; uniform vec2 uBox; uniform float uReach; ${GLSL}
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 p=(gl_FragCoord.xy-uBox*.5)/uBox.y; vec2 k=vec2(uBox.x/uBox.y*.5,-.5); float d=length((p-k)*vec2(.62,1.)); float a=smoothstep(0.,.55,uReach-d); vec3 c=gradient(p); c+=(h(gl_FragCoord.xy)+h(gl_FragCoord.xy+7.3)-1.)*1.3/255.; o=vec4(c*a,a); }`)
    gl.linkProgram(pr); gl.useProgram(pr); u = Object.fromEntries(['uBox', 'uReach', 'uG[0]'].map(n => [n, gl.getUniformLocation(pr, n)]))
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); u = null }); canvas.addEventListener('webglcontextrestored', build); build()
  return {
    size(w) { const dpr = Math.min(2, devicePixelRatio || 1); canvas.style.width = w + 'px'; canvas.style.height = TALL + 'px'; canvas.width = w * dpr; canvas.height = TALL * dpr; gl.viewport(0, 0, canvas.width, canvas.height) },
    draw(k, t) { if (!u) return; const g = numbers(LIGHT, t); for (const at of STARTS) SKIN.forEach((c, i) => g[at + i] = c); gl.uniform2f(u.uBox, canvas.width, canvas.height); gl.uniform1f(u.uReach, k * 2.3); gl.uniform1fv(u['uG[0]'], g); gl.drawArrays(gl.TRIANGLES, 0, 3) },
  }
}

/* The bar's part. isle: the shape. rest: the words it shows when nothing is on its way. page is what the open page gives (app.js):
   number(kind): the number this money lands on, if it is there. sees(kind): whether it is in view. soon(kind): whether the page has to change first, to have one.
   parts(kind): { out, aside }, what steps out as the new number is made, and what steps aside as it passes. flying: the kind that is in the air */
export function lander({ isle, skin, rest, page }) {
  skin.insertAdjacentHTML('afterbegin', '<div id="i-land" aria-hidden="true"><i></i><canvas></canvas><span class="way num"></span><span class="tag"></span><span class="landed">Just landed<em></em></span></div>')
  document.body.insertAdjacentHTML('beforeend', '<div id="lands" aria-hidden="true"></div>')
  const land = $('#i-land'), layer = $('#lands'), [cover, canvas, way, tag, just] = land.children, white = number(land), ink = number(layer), NONE = { out: [], aside: [] }
  const q = spring(0, wake), w = spring(0, wake)
  let info = null, trip = null, r = 0, roll = null, k = 0, push = 0, lit = 0, light, W, H, words = 0, raf = 0, last = 0, skip = null, aimed = NONE

  function fit() {
    W = innerWidth; H = innerHeight; if (!land.clientWidth) return
    measure([white, ink]); light?.size(Math.min(WIDE, W - 24))
  }
  const paint = () => { if (!light) { light = wash(canvas); fit(); light.draw(.01, 3) } }


  function draw() {
    if (!cell) { fit(); if (!cell) return }
    const u = clamp(q.at), v = clamp(q.at - 1), open = u * (1 - v), full = Math.min(WIDE, W - 24), small = Math.min(SMALL, full), bw = mix(small, full, open), bh = mix(LOW, TALL, open), bx = (W - bw) / 2, by = H - 32 - bh
    const x = trip, gone = !!x && v > .6, soon = win(v, .72, .97)
    const goal = x?.sends && v > 0 && page.number(x.kind), at = goal && place(goal, usd(x.to / 100))
    if (x?.awake) {
      isle.style.width = bw.toFixed(2) + 'px'; isle.style.height = bh.toFixed(2) + 'px'; cover.style.opacity = 1 - open
      canvas.style.visibility = k < .004 ? 'hidden' : 'visible'; if (k >= .004) light.draw(k, 3 + (performance.now() - lit) / 1000 * 2.2)
    }

    const cx = bx + mix(mix(25 + words, 20, w.at), 26, u), cy = by + mix(30 - 38.5 * TINY, TALL - 77 - 22, u), cs = mix(TINY, x ? x.size : 1, u), plus = win(u, .15, .6)
    if (gone || !x) { if (info) { show(white, info.amount, info.amount, 1, 0); put(white.box, gone ? 20 : cx - bx, 30 - 38.5 * TINY, TINY, gone ? soon : win(w.at, .2, .8)) } else see(white.box, 0) }
    else { show(white, x.amount, x.to, r, plus, at?.seat, v); if (!at) put(white.box, cx - bx, cy - by, cs, (x.awake ? 1 : win(w.at, .2, .8)) * (1 - win(v, 0, .35))) }
    if (at) {
      const X = near(mix(cx, at.x, v ** 1.55), at.x), Y = near(mix(cy, at.y - 38.5 * at.big, v), at.y - 38.5 * at.big), S = mix(cs, at.big, v)
      show(ink, x.amount, x.to, r, plus, at.seat, v); put(ink.box, X, Y, S); if (!gone) put(white.box, X - bx, Y - by, S)
    } else see(ink.box, 0)

    const own = gone ? info ? 0 : soon : 1 - win(w.at, 0, .5), on = gone ? info ? soon : 0 : win(w.at, .45, 1) * (1 - win(u, 0, .3)), mine = gone || !x ? info : x
    for (const e of rest.children) e.style.opacity = own
    see(way, on); see(tag, on); if (mine) tag.style.left = 27 + long(mine.amount) * TINY + 'px'; see(just, x ? win(u, .5, .95) * (1 - win(v, 0, .3)) : 0)

    if (x?.sends) {
      const parts = page.parts(x.kind), out = v > 0 ? 1 : win(r, 0, .22); swapParts(parts)
      for (const e of parts.out) { e.style.opacity = 1 - out; e.style.transform = v > 0 ? '' : `translateY(${(16 * out).toFixed(2)}px)` }
      for (const e of parts.aside) e.style.opacity = 1 - win(v, 0, .15) + win(v, .95, .998)
    }
  }
  function swapParts(to) { for (const e of [...aimed.out, ...aimed.aside]) if (!to.out.includes(e) && !to.aside.includes(e)) e.style.opacity = e.style.transform = ''; aimed = to }


  const moving = () => q.at !== q.to || w.at !== w.to || roll || trip && (trip.color || k > .004)
  function wake() { if (calm) return draw(); if (!raf) { last = 0; raf = requestAnimationFrame(frame); land.classList.add('moves'); layer.classList.add('moves') } }
  function frame(now) {
    const dt = last ? Math.min(.034, (now - last) / 1000) : 0; last = now; raf = 0
    if (trip) { const to = +!!trip.color, d = k - to, e = Math.exp(-5 * dt), s = push + 5 * d; k = to + (d + s * dt) * e; push = (push - 5 * s * dt) * e; if (Math.sign(d) && Math.sign(k - to) !== Math.sign(d)) { k = to; push = 0 } }
    if (roll) { roll.t += dt; r = Math.min(1, roll.t / ROLL); if (r === 1) { const { done } = roll; roll = null; done() } }
    draw()
    if (moving()) raf = raf || requestAnimationFrame(frame); else { land.classList.remove('moves'); layer.classList.remove('moves') }
  }
  const go = (s, to, kick) => new Promise(done => { s.done = done; if (s.at === to && s.to === to) return done(); s.go(to, kick); wake() }), rush = (s, to) => { s.done = null; s.stop(); s.at = s.to = to }
  const pause = ms => new Promise(done => { const t = setTimeout(done, ms); skip = () => { clearTimeout(t); done() } })
  const write = () => { if (!info) return; if (way.textContent !== info.way) way.textContent = info.way; if (tag.textContent !== info.tag) tag.textContent = info.tag }

  addEventListener('resize', () => { fit(); draw() }); document.fonts.ready.then(() => { fit(); draw() })

  const api = {
    fit() { fit(); draw() },

    carry(to) {
      if (to) to = { ...to, amount: Math.round(to.amount * 100), way: to.way ?? info?.way ?? 'Just landed' }
      if (to?.amount === info?.amount && to?.tag === info?.tag && to?.way === info?.way) return
      const was = info, seen = isle.checkVisibility() && isle.dataset.state === 'rest'; info = to
      if (trip) return
      write(); if (info && !light) setTimeout(paint, 1200)
      if (info?.amount !== was?.amount) { words = wide(); rush(w, info && !seen ? 1 : 0); if (info && seen) w.go(1) }
      draw()
    },

    async land({ kind, amount, tag: from, now }, release) {
      const me = trip = { kind, amount: Math.round(amount * 100), size: 1 }, off = () => trip !== me, end = () => { const n = now(); return n === null || n * 100 >= MOST ? null : Math.round(n * 100) }, to = end(); me.to = to ?? me.amount
      paint(); just.lastChild.textContent = from; if (w.to !== 1) { words = wide(); rush(w, 0) }
      await go(w, 1, w.to === 1 ? 0 : 7); if (off()) return false
      me.size = Math.min(W < 700 ? .78 : 1, Math.min(WIDE, W - 24) * .62 / Math.max(long(me.to), long(me.amount) + cell['+']))
      isle.dataset.state = 'lands'; me.awake = me.color = true; lit = performance.now(); push = 3; if (calm) k = 1; go(q, 1); await pause(720); if (off()) return false
      if (to !== null) {
        me.sends = page.sees(kind)
        await new Promise(done => { if (calm) { r = 1; done() } else { roll = { t: 0, done }; wake() } }); if (off()) return false
        draw(); await pause(420); if (off()) return false
        me.to = end() ?? me.to; me.sends &&= page.sees(kind)
      }

      if (!me.sends) swapParts(NONE); page.flying = me.sends ? kind : ''; write(); me.color = false; push = -3; if (calm) k = 0; skip = null
      if (me.sends && page.soon(kind)) release()
      const late = setTimeout(release, calm ? 0 : 230); await go(q, 2, 5); clearTimeout(late); if (off()) return false
      release(); api.cut(); return true
    },
    hurry() { skip?.() },

    cut() {
      if (!trip) return
      trip = roll = skip = null; r = k = 0; rush(q, 0); rush(w, +!!info); page.flying = ''; swapParts(NONE); write()
      isle.style.width = isle.style.height = cover.style.opacity = ''; canvas.style.visibility = 'hidden'; draw()
    },
  }
  function wide() { const e = [...rest.children].findLast(x => x.tagName === 'SPAN'); return e ? e.offsetLeft + e.offsetWidth - 20 : 0 }
  return api
}
