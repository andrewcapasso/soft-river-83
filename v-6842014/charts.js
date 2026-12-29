import { calm, STOCKS, held as owned, position, earned, tied, holds, asides, trades } from './core.js'
import { year } from './market.js'

const LOOKS = {
  AAPL: ['#3e4bf3', '#e6ecfd', '#182f2f'], NVDA: ['#e91fff', '#fde7ff', '#3e4bf3'], AMZN: ['#fe9400', '#fff0e8', '#f7704f'], TSLA: ['#8d96fa', '#f6f8ff', '#3e4bf3'],
  MSFT: ['#f7704f', '#ffdecd', '#e91fff'], GOOG: ['#7a3cf5', '#efe6ff', '#182f2f'], META: ['#58a6ff', '#e6f3ff', '#3e4bf3'], NFLX: ['#ff5c9e', '#ffe6f0', '#7a3cf5'],
  cash: ['#ffdb01', '#fff6c4', '#fe9400'], usdc: ['#f7aaff', '#fde7ff', '#e91fff'], way: ['#b9c6ea', '#f6f8ff', '#8d96fa'],
  aside: ['#ffeda3', '#fffbe6', '#ffdb01'], asideusdc: ['#fcdfff', '#fef4ff', '#f7aaff'],
}
const SPARE = [...Object.values(LOOKS).slice(0, 8), ['#1fb6a6', '#dff7f3', '#182f2f'], ['#ffb03c', '#fff3dc', '#fe9400'], ['#b36bff', '#f3e8ff', '#3e4bf3'], ['#2f6f73', '#dcecec', '#182f2f']]
const look = (id, list) => LOOKS[id] || SPARE.find(c => !list.some(x => x.main === c[0])) || SPARE[list.length % SPARE.length]
export const colorOf = (s, id) => LOOKS[id]?.[0] || portfolio({ ...s, holdings: { ...s.holdings, [id]: s.holdings[id] || 1 } }, { stocksOnly: true }).pieces.find(x => x.id === id).main
const POINTS = 220, DAY = 864e5, sum = (list, f) => list.reduce((a, x) => a + f(x), 0)

export function portfolio(s, { stocksOnly = false } = {}) {
  const list = [], moves = stocksOnly ? 0 : s.moves.reduce((n, m) => n + (m.why === 'first' ? m.amount : 0), 0), waiting = stocksOnly ? asides(s).reduce((n, x) => n + (x.kind ? 0 : holds(x)), 0) : tied(s), all = earned(s)
  const add = (id, name, value, gain = 0, short = name) => { if (value > 0 || gain) { const [main, tint, base] = look(id, list); list.push({ id, name, short, value, share: 0, gain: Math.abs(gain) < .005 ? 0 : gain, main, tint, base }) } }

  for (const id of owned(s).sort((a, b) => (b in LOOKS) - (a in LOOKS))) { const { value, gain } = position(s, id); add(id, STOCKS[id].name, value, gain, id) }
  list.sort((a, b) => b.value - a.value)

  add('cash', 'Cash', stocksOnly ? 0 : s.cash, all.made); if (!stocksOnly) add('usdc', 'USDC', s.usdc)
  if (!stocksOnly || !list.length) add(moves > waiting / 2 ? 'asideusdc' : 'aside', 'Set aside', waiting); if (!stocksOnly) add('way', 'On its way', s.moving, 0, 'Moving')
  const total = sum(list, x => x.value), gain = Math.abs(all.gain) < .005 ? 0 : all.gain, exact = list.map(x => x.value / (total || 1) * 100)
  list.forEach((x, i) => x.share = Math.floor(exact[i]))
  exact.map((n, i) => [n % 1, i]).sort((a, b) => b[0] - a[0]).slice(0, list.length && 100 - sum(list, x => x.share)).forEach(([, i]) => list[i].share++)
  return { total, gain, pieces: list, ...history(total, total - gain, s.days || 0, stocksOnly ? bought(s) : s.today || [], stocksOnly ? 0 : s.flow || 0) }
}
function bought(s) { const own = {}, worth = () => sum(Object.keys(own), k => own[k] * STOCKS[k].price); return trades(s).map(o => { const was = worth(); own[o.symbol] = (own[o.symbol] || 0) + (o.side === 'sell' ? -1 : 1) * (o.shares || o.dollars / (o.price || STOCKS[o.symbol].price)); return was }).slice(-8) }
function history(total, paid, days, before, flow = 0) {
  const start = Date.now() - days * DAY, ticks = []
  if (!days) { const today = last => { const was = before.map(b => Math.max(0, b + last - total)); return Array.from({ length: POINTS + 1 }, (_, i) => { const n = was.length - (POINTS - i) / 14, j = Math.floor(n + 1e-9), to = j + 1 >= was.length ? last : was[j + 1]; return n >= was.length ? last : j < 0 ? was[0] ?? last : mix(was[j], to, soft(0, .3, n - j)) }); }; return { worth: today(total), put: today(paid), start, days, ticks } }
  total -= flow; paid -= flow
  const tick = (t, style) => ticks.push({ i: (t - start) / DAY / days * POINTS, name: new Date(t).toLocaleDateString('en-US', style) })
  if (days < 60) for (let i = 0, n = Math.min(4, Math.ceil(days)); i < n; i++) tick(start + i / n * days * DAY, { month: 'short', day: 'numeric' })
  else { const d = new Date(start), every = Math.ceil(days / 370); for (let m = 1; ; m += every) { const t = +new Date(d.getFullYear(), d.getMonth() + m, 1); if (t >= Date.now()) break; tick(t, { month: 'short', ...days > 740 && { year: '2-digit' } }) } }
  const part = Math.min(1, days / 365), first = paid * (1 - .23 * part), steps = ticks.filter(t => t.i > 8), from = first * 1.018, wild = total * .012 * Math.sqrt(part)
  let seed = 7, v = 0; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const walk = Array.from({ length: POINTS + 1 }, (_, i) => v += (rnd() - .5) * 1.05 + .12 * Math.sin(i / 19 + 1))
  const worth = walk.map((q, i) => { const t = i / POINTS; return from + (total - from) * (t * .92 + .08 * t * t) + (q - walk[POINTS] * t) * wild })
  const put = walk.map((_, i) => first + (paid - first) * (steps.length ? steps.filter(t => t.i <= i).length / steps.length : 1))
  worth[POINTS] = total; put[POINTS] = paid; if (flow) for (let i = POINTS - 2; i <= POINTS; i++) { const n = flow * (i - POINTS + 3) / 3; worth[i] += n; put[i] += n }
  return { worth, put, start, days, ticks }
}

const BOUGHT = [['AAPL', 60, 215], ['NVDA', 100, 197], ['AMZN', 61, 107], ['TSLA', 48, 54], ['AAPL', 53, 36], ['NVDA', 62, 35], ['AMZN', 40, 18]].map(([symbol, shares, ago]) => { const { t, c } = year(symbol).at(-1 - ago); return [symbol, shares, Math.round(c * 100) / 100, +t + 6 * 36e5] })
export const SAMPLE_YEAR = {
  wallet: true, kyc: 9, verified: true, account: 'open', usdc: 11255, moving: 0, cash: 14204.33, days: 365,
  orders: BOUGHT.map(([symbol, shares, price, at], i) => ({ id: 'sample-' + (i + 1), symbol, shares, dollars: Math.round(shares * price * 100) / 100, state: 'filled', at, price })),
  holdings: BOUGHT.reduce((all, [symbol, shares]) => ({ ...all, [symbol]: (all[symbol] || 0) + shares }), {}),
}

const INK = '#182f2f', TEXT = '#18202f', MUTE = '#5a6d92', UP = '#14804a', DOWN = '#c0392f', DOTS = '#c9d3ee', FUCHSIA = '#e91fff', BLUE = '#3e4bf3'
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, out = x => 1 - (1 - clamp(x)) ** 4
const ease = x => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10) }, soft = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) }
const cents = n => Math.abs(n) >= .005 && Math.abs(n) < 999.995, whole = n => n.toLocaleString('en-US', { maximumFractionDigits: 0 })
const money = (n, sign, small = cents(n)) => (sign && Math.abs(n) >= .005 ? (n < 0 ? '−' : '+') : '') + '$' + (small ? Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : whole(Math.abs(n)))
const mover = x => x.id === 'cash' && x.gain ? 'Sold' : x.name
const percent = x => x.share ? x.share + '%' : '<1%'
const YEARS = 30, grow = (total, years, add, rate) => total * (1 + rate) ** years + add * 12 * ((1 + rate) ** years - 1) / rate
const spring = (v, k = 60, d = 14, near = .05) => ({ v, to: v, s: 0, k, d, near })
const pull = (p, dt, brisk) => { p.s += ((p.to - p.v) * (brisk ? 132 : p.k) - p.s * (brisk ? 23 : p.d)) * dt; p.v += p.s * dt }
const still = p => Math.abs(p.to - p.v) < p.near && Math.abs(p.s) < p.near * 8
const jump = p => { p.v = p.to; p.s = 0 }
const linear = hex => [1, 3, 5].map(i => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2)
const css = c => `rgb(${c.map(x => Math.round(clamp(x) ** (1 / 2.2) * 255)).join()})`
const blend = (a, b, t) => a.map((x, i) => mix(x, b[i], t)), WHITE = [1, 1, 1]

function shade({ a, b, c }, flat, fade, flip) {
  const pale = blend(WHITE, blend(b, c, .55), .15)
  return Array.from({ length: 13 }, (_, i) => {
    const t = mix(i / 12, 1 - i / 12, flip), g = blend(blend(blend(a, b, soft(-.05, .56, t)), blend(b, c, .9), soft(.46, 1.06, t)), b, flat)
    return css(blend(blend(g, blend(c, WHITE, .5), soft(.86, 1, t) * .35 * (1 - flat)), pale, fade))
  })
}

let made = 0
export function charts({ views = ['Performance', 'Split', 'Movers', 'Future'], stocksOnly = false } = {}) {
  const el = document.createElement('section'), id = 'charts-' + ++made
  el.className = 'charts'
  el.innerHTML = `<header><div><h1 class="big num"></h1><p class="under num"><span></span><small></small></p></div>
    <div class="switch" role="tablist" aria-label="Chart"><i></i>${views.map(v => `<button role="tab" id="${id}-${v}" aria-controls="${id}">${v}</button>`).join('')}</div></header>
    <div class="plot" id="${id}" role="tabpanel"><canvas aria-hidden="true"></canvas><div class="dial" role="slider" tabindex="0" aria-label="Add each month" aria-valuemin="0" hidden></div><p class="say" role="status"></p></div>`
  const at = s => el.querySelector(s), number = at('h1'), under = at('.under'), thumb = at('.switch i'), tabs = [...el.querySelectorAll('.switch button')], plot = at('.plot'), canvas = at('canvas'), dial = at('.dial'), say = at('.say')
  const k = canvas.getContext('2d'), glow = document.createElement('canvas'), g = glow.getContext('2d')
  at('.switch').hidden = views.length < 2

  const BLEED = 32, UNDER = 120, HAZE = 8
  let p, G, view = views[0], pick = '', reading = 1, add = 0, touched = false, held = null, raf = 0, before = 0, watching = false, tabSpots = []
  let hurry = 0, sunk = 0, hidden = '', veil = 0
  let t = 0, since = 0, until = 0, beat = -9, slabs = [], was = null
  const S = {
    curl: spring(0, 34, 10.4, .0005), rise: spring(0, 38, 11), flat: spring(1, 70, 17, .001), reach: spring(1, 220, 28, .0005), named: spring(0, 90, 18, .002),
    add: spring(0, 200, 27), total: spring(0, 60, 15), most: spring(0, 60, 15), low: spring(0, 60, 15), high: spring(1, 60, 15), change: spring(1, 60, 15, .001),
    ...Object.fromEntries(views.map(v => ['on' + v, spring(+(v === view), 70, 17, .001)])),
  }
  const big = { v: 0, to: 0, from: 0, goal: null, began: 0, last: 1.4 }
  const on = v => clamp(S['on' + v]?.v || 0), shown = v => clamp(on(v) * 1.6 - .6)
  const every = () => [...Object.values(S), ...slabs.flatMap(s => [s.x, s.l, s.h, s.y, s.fade, s.flip, s.seen, s.nudge])]
  const step = () => p.total < 10000 ? 5 : 25, most = () => step() * 60
  const alive = () => slabs.filter(s => !s.gone), picked = () => p.pieces.find(x => x.id === pick)
  const worth = i => mix(was ? was.worth[i] : 0, p.worth[i], was ? S.change.v : 1), put = i => mix(was ? was.put[i] : 0, p.put[i], was ? S.change.v : 1)


  const banner = () => parseFloat(getComputedStyle(el).getPropertyValue('--over')) || 0
  const width = (s, size) => { font(size); return k.measureText(s).width }
  function measure() {
    const W = plot.clientWidth || plot.parentElement.clientWidth, H = Math.round(Math.max(190, Math.min(clamp(120 + .32 * W, 420, 500), Math.max(345, innerHeight - 515), innerHeight - 484) - banner())), small = W < 760, list = p.pieces, n = list.length || 1, real = list.filter(x => x.value).length || 1
    const name = small ? 14 : 17, note = small ? 13 : 14, gap = small ? 14 : 28
    const lengths = L => { const least = Math.min(14, L / real / 2), share = list.map(x => x.value / (p.total || 1)), tiny = share.filter(x => x && x * L < least).length, rest = sum(share.filter(x => x * L >= least), x => x)
      let x = -L / 2; return share.map(q => { const l = !q ? 0 : q * L < least ? least : q / rest * (L - tiny * least); x += l; return { x: x - l / 2, l } }) }

    const room = Math.max(0, ...list.filter(x => x.value).map(x => width(x.name, name))) + gap + 4, outer = Math.min((W - 2 * room) / 2, H - 62, 439), u = outer / 439, thick = 102 * u, middle = outer - thick / 2, arch = { u, outer, thick, middle, len: Math.PI * .985 * middle, bottom: H / 2 + (outer + 50) / 2 }

    const order = list.map((x, i) => i).sort((a, b) => list[b].gain - list[a].gain), high = Math.max(0, ...list.map(x => x.gain)), low = Math.max(0, ...list.map(x => -x.gain)), moved = high + low > 0
    const above = small ? 52 : 62, below = low ? above + 4 : 20, tall = Math.min(H - above - below, 300), pitch = Math.min(W / n, 198)
    const bars = { order, moved, pitch, wide: Math.min(118, pitch * .62), per: tall / (high + low || 1), base: moved ? above + (H - above - below - tall) / 2 + tall * high / (high + low) : H * .46, size: small ? 14 : 18, brief: moved && list.some(x => width(x.name, small ? 14 : 18) > pitch - 8), note: Math.min(small ? 13 : 15, 13 * (pitch - 6) / Math.max(1, ...list.map(x => width(money(x.gain, true), 13)))) }
    const slim = H < 330, dialAt = { w: Math.min(480, W), h: slim ? 52 : 68, y: H - (slim ? 58 : 72) }; dialAt.x = (W - dialAt.w) / 2
    G = { W, H, small, name, note, gap, arch, bars, dial: dialAt, top: 38, base: H - 60, strip: H - 8, later: H - (slim ? 134 : 164), laterStrip: H - (slim ? 88 : 112), topLater: slim ? 14 : 38, flat: lengths(W), bent: lengths(arch.len), dpr: devicePixelRatio || 1 }

    const own = G.bent.map(q => q.x / middle), slack = G.bent.map(q => Math.max(.1, q.l / middle * .4)), w = list.map(x => Math.max(width(x.name, name), width(percent(x), note)))
    let kept = list.map((_, i) => i).filter(i => list[i].value), angle
    const box = i => { const q = spot(angle[i], outer); return { x: q.at === 'left' ? q.x : q.at === 'right' ? q.x - w[i] : q.x - w[i] / 2, y: q.y } }
    const clash = (i, j) => { const a = box(i), b = box(j); return a.x < b.x + w[j] + 8 && b.x < a.x + w[i] + 8 && Math.abs(a.y - b.y) < (small ? 40 : 48) }
    const turn = (i, by) => angle[i] = clamp(angle[i] + by, Math.max(-1.54, own[i] - slack[i]), Math.min(1.54, own[i] + slack[i]))
    for (let bad = true; bad;) {
      angle = [...own]
      for (let go = 0; go < 60; go++) kept.forEach((i, n) => { const j = kept[n + 1]; if (j !== undefined && clash(i, j)) { turn(i, -.01); turn(j, .01) } })
      bad = kept.flatMap((i, n) => kept.slice(n + 1).filter(j => clash(i, j)).map(j => list[i].value < list[j].value ? i : j)).sort((a, b) => list[a].value - list[b].value)[0]
      if (bad === undefined) break
      kept = kept.filter(i => i !== bad); bad = true
    }
    G.nudge = angle.map((a, i) => a - own[i]); G.kept = kept

    plot.style.height = H + 'px'
    canvas.width = Math.round((W + 2 * BLEED) * G.dpr); canvas.height = Math.round((H + BLEED + UNDER) * G.dpr)
    canvas.style.width = canvas.width / G.dpr + 'px'; canvas.style.height = canvas.height / G.dpr + 'px'
    glow.width = Math.ceil((W + 2 * BLEED) / HAZE); glow.height = Math.ceil((H + BLEED + UNDER) / HAZE)
    Object.assign(dial.style, { left: dialAt.x + 'px', top: dialAt.y + 'px', width: dialAt.w + 'px', height: dialAt.h + 'px' })
    tabSpots = tabs.map(b => [b.offsetLeft, b.offsetWidth])
  }

  const spot = (a, outer) => { const x = Math.sin(a), up = Math.cos(a); return { x: G.W / 2 + x * (outer + G.gap), y: G.arch.bottom - up * (outer + (G.small ? 20 : 26)) + 5, at: Math.abs(x) < .3 ? 'center' : x < 0 ? 'right' : 'left' } }
  function place(i) {
    const gap = view === 'Split' ? 7.5 * G.arch.u : 5
    if (view === 'Movers' && G.bars.moved) {
      const gain = p.pieces[i].gain, h = Math.max(7, Math.abs(gain) * G.bars.per), n = G.bars.order.indexOf(i)
      return { x: (n - (p.pieces.length - 1) / 2) * G.bars.pitch, l: G.bars.wide, h, y: (gain < 0 ? -1 : 1) * (h / 2 + 3), flip: +(gain < 0) }
    }
    const q = (view === 'Split' ? G.bent : G.flat)[i]
    return { x: q.x, l: q.l ? Math.max(3, q.l - gap) : .02, h: view === 'Split' ? G.arch.thick : 13, y: view === 'Split' && p.pieces[i].id === pick ? 16 * G.arch.u : 0, flip: 0 }
  }


  const edge = id => { const i = p.pieces.findIndex(x => x.id === id); if (i < 0) return -(view === 'Split' ? G.arch.len : G.W) / 2; const q = (view === 'Split' ? G.bent : G.flat)[i]; return q.x + q.l / 2 }


  function aim() {
    for (const s of slabs) {
      if (s.gone) { s.l.to = 0; s.seen.to = 0; if (s.after !== undefined && view !== 'Movers') s.x.to = edge(s.after); continue }
      const i = p.pieces.findIndex(x => x.id === s.id)
      if (t >= s.due) { const q = place(i); for (const a of ['x', 'l', 'h', 'y', 'flip']) s[a].to = q[a]; s.seen.to = 1; s.nudge.to = G.nudge[i] }
      s.fade.to = +(!!pick && pick !== s.id && (view === 'Split' || view === 'Movers'))
    }
    S.curl.to = +(view === 'Split')
    S.rise.to = { Performance: G.strip, Split: G.arch.bottom - G.arch.middle, Movers: G.bars.base, Future: G.laterStrip }[view]
    S.flat.to = +!(view === 'Split' || view === 'Movers' && G.bars.moved)
    for (const v of views) S['on' + v].to = +(v === view)
    S.reach.to = reading; S.add.to = add; S.most.to = most(); S.total.to = p.total; S.change.to = 1; S.named.to = +(view === 'Split' && !!pick)
    S.total.near = S.add.near = Math.max(.01, p.total * 1e-6)
    const { low, high } = p, span = Math.max(high - low, p.total * .02, .01)
    S.low.to = p.days ? low - span * .19 : high - span * 6; S.high.to = p.days ? high + span * .02 : high + span * 5; S.low.near = S.high.near = span / 2000
  }
  const isTotal = () => !stocksOnly && (view === 'Performance' && !now() || view === 'Split' && !picked()), exact = n => cents(n) || isTotal() && n < 1e6
  const now = () => reading < 1 || Math.abs(S.reach.v - 1) > .002, day = () => Math.round(clamp(S.reach.v) * POINTS)
  function count(dt) {
    const x = picked(), m = big
    m.to = view === 'Performance' ? (now() ? worth(day()) : p.total) : view === 'Split' ? (x ? x.value : p.total) : view === 'Movers' ? (x ? x.gain : p.gain) : grow(p.total, YEARS, still(S.add) ? add : S.add.v, .07)
    if (t - since > .5 && (view === 'Performance' && now() || view === 'Future' && !still(S.add))) { m.v = m.from = m.goal = m.to; return }
    if (m.to !== m.goal) { if (m.goal !== null) m.last = t < 1.6 ? m.last : .5; m.from = m.v; m.goal = m.to; m.began = t; until = Math.max(until, t + m.last + .05) }
    m.v = dt ? mix(m.from, m.goal, out((t - m.began) / m.last)) : m.goal
  }
  function tick(dt) { t += dt; aim(); every().forEach(q => pull(q, dt, t < hurry)); slabs = slabs.filter(s => !s.gone || s.l.v > 1); count(dt) }
  function finish() { t = Math.max(t, until) + 5; aim(); every().forEach(jump); slabs = slabs.filter(s => !s.gone); was = null; big.goal = null; count(0); big.from = big.v }
  function frame(time) {
    raf = 0; if (!el.isConnected) return
    const dt = Math.min(.05, (time - (before || time - 16)) / 1000), n = Math.max(1, Math.ceil(dt * 240)); before = time
    for (let i = 0; i < n; i++) tick(dt / n)
    if (t < until || !every().every(still)) raf = requestAnimationFrame(frame); else finish()
    render()
  }
  function wake(seconds) {
    until = Math.max(until, t + seconds); if (!G) return
    if (calm) { finish(); render() } else if (!raf) { before = 0; raf = requestAnimationFrame(frame) }
  }
  function room() {
    if (!p || !plot.clientWidth) return
    const first = !G, old = G; measure()
    if (first) { aim(); for (const a of ['rise', 'low', 'high', 'add', 'most', 'total', 'curl', 'flat']) jump(S[a]); slabs.forEach((s, i) => { s.x.v = G.flat[i].x }); wake(1.7) }
    else if (!raf) { finish(); render() }
    else {
      const by = mix(G.W / old.W, G.arch.len / old.arch.len, clamp(S.curl.v)); slabs.forEach(s => { s.x.v *= by; s.l.v *= by }); S.rise.v *= G.H / old.H; render()
    }
  }


  const font = size => { k.font = `400 ${size}px "PP Mori", Inter, system-ui, sans-serif` }
  function text(s, x, y, size, { c = TEXT, a = 1, at = 'left', track = -.02 } = {}) { if (a <= .004) return; k.globalAlpha = clamp(a); font(size); k.letterSpacing = `${size * track}px`; k.textAlign = at; k.fillStyle = c; k.fillText(s, x, y); k.letterSpacing = '0px'; k.globalAlpha = 1 }
  const bend = () => S.curl.v * Math.PI * .985 / G.arch.len
  function land(x, y) {
    const c = bend(), mid = G.W / 2
    if (Math.abs(c) < 1e-7) return [mid + x, S.rise.v - y]
    return [mid + Math.sin(x * c) * (1 / c + y), S.rise.v + 1 / c - Math.cos(x * c) * (1 / c + y)]
  }
  function outline(s) {
    const a = Math.max(.5, s.l.v / 2), b = Math.max(.5, s.h.v / 2), r = Math.min(13 * mix(1, G.arch.u, S.curl.v), a, b), path = new Path2D(), n = Math.ceil(a / 4) + 1
    const to = (x, y) => path.lineTo(...land(s.x.v + x, s.y.v + y)), corner = (x, y, from) => { for (let i = 1; i < 8; i++) { const q = from - i / 8 * Math.PI / 2; to(x + Math.cos(q) * r, y + Math.sin(q) * r) } }
    for (let i = 0; i <= n; i++) to(mix(r - a, a - r, i / n), b)
    corner(a - r, b - r, Math.PI / 2); to(a, b - r); to(a, r - b); corner(a - r, r - b, 0)
    for (let i = 0; i <= n; i++) to(mix(a - r, r - a, i / n), -b)
    corner(r - a, r - b, -Math.PI / 2); to(-a, r - b); to(-a, b - r); corner(r - a, b - r, Math.PI); path.closePath()
    return path
  }
  function pieces() {
    const deep = 1 - clamp(S.flat.v), drawn = slabs.filter(s => s.l.v > .6 && (s.id !== hidden || veil > 0)).map(s => ({ s, path: outline(s) })), scale = mix(1, G.arch.u, clamp(S.curl.v))

    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, glow.width, glow.height); g.setTransform(1 / HAZE, 0, 0, 1 / HAZE, BLEED / HAZE - 4000, BLEED / HAZE); g.shadowOffsetX = 4000; g.shadowBlur = 100 / HAZE * scale; g.fillStyle = '#000'
    for (const { s, path } of drawn) { g.shadowColor = css(blend(s.average, WHITE, clamp(s.fade.v) * .75)); g.fill(path) }
    k.globalAlpha = mix(.08, .3, deep); k.imageSmoothingQuality = 'high'; k.drawImage(glow, -BLEED, mix(6, 22, deep) * scale - BLEED, glow.width * HAZE, glow.height * HAZE); k.globalAlpha = 1
    const c = bend(), round = Math.abs(c) > 1e-5
    for (const { s, path } of drawn) {
      const low = s.y.v - s.h.v / 2, high = s.y.v + s.h.v / 2, y = S.rise.v + 1 / c
      const fill = round ? k.createRadialGradient(G.W / 2, y, Math.max(0, 1 / c + low), G.W / 2, y, Math.max(1, 1 / c + high)) : k.createLinearGradient(0, S.rise.v - low, 0, S.rise.v - high)
      shade(s, clamp(S.flat.v), clamp(s.fade.v), clamp(s.flip.v)).forEach((x, i) => fill.addColorStop(i / 12, x))
      k.fillStyle = fill; if (s.id === hidden) k.globalAlpha = veil; k.fill(path); k.globalAlpha = 1
    }
  }
  function grid(a, base, lines) {
    k.strokeStyle = DOTS; k.lineWidth = 1; k.setLineDash([2, 4]); k.globalAlpha = a * .8
    for (const [x] of lines) { k.beginPath(); k.moveTo(x, G.top); k.lineTo(x, base); k.stroke() }
    k.setLineDash([]); k.globalAlpha = 1
    for (const [x, name, side] of lines) if (name) { const w = width(name, 12) / 2; text(name, side ? x : clamp(x, w, G.W - w), base + 26, 12, { c: MUTE, a, at: side || 'center', track: 0 }) }
  }
  function spark(x, y, a) {
    const pulse = 1 + .5 * Math.sin(Math.PI * clamp((t - beat) / .8)); k.save(); k.translate(x, y); k.scale(pulse, pulse); k.translate(-x, -y)
    const f = k.createRadialGradient(x, y, 0, x, y, 34); f.addColorStop(0, 'rgba(233,31,255,.42)'); f.addColorStop(.4, 'rgba(233,31,255,.14)'); f.addColorStop(1, 'rgba(233,31,255,0)')
    k.globalAlpha = a; k.fillStyle = f; k.fillRect(x - 34, y - 34, 68, 68)
    for (const [r, c] of [[7, '#fff'], [4.6, FUCHSIA]]) { k.fillStyle = c; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill() }
    k.restore(); k.globalAlpha = 1
  }

  function performance(a, drawn) {
    const { W, top, base } = G, X = i => i / POINTS * W, Y = v => mix(mix(base - 10, top + 20, (v - S.low.v) / (S.high.v - S.low.v || 1)), G.strip, sunk); a *= 1 - clamp((sunk - .35) / .6)
    const skip = Math.ceil(34 * p.ticks.length / W) || 1
    grid(a, base, p.days ? [...p.ticks.filter(q => X(q.i) < W - 12).map((q, i) => [X(q.i), i % skip ? '' : q.name]), [W]] : [...Array.from({ length: 13 }, (_, i) => [W * i / 12, i === 12 && 'Today', 'right'])])
    const n = drawn * POINTS, end = Math.min(n, clamp(S.reach.v) * POINTS); if (end < .5) return
    const height = q => { const j = Math.floor(q); return mix(worth(j), worth(Math.min(POINTS, j + 1)), q - j) }
    const line = (from, to) => { k.moveTo(X(from), Y(height(from))); for (let i = Math.ceil(from + .001); i < to; i++) k.lineTo(X(i), Y(worth(i))); k.lineTo(X(to), Y(height(to))) }
    const stairs = (from, to) => { k.lineTo(X(from), Y(put(Math.floor(from)))); for (let i = Math.floor(from) + 1; i <= to; i++) { k.lineTo(X(i), Y(put(i - 1))); k.lineTo(X(i), Y(put(i))) } k.lineTo(X(to), Y(put(Math.floor(to)))) }
    const x = X(end), y = Y(height(end))
    if (!p.days) {
      k.save(); k.beginPath(); line(0, end); k.lineTo(x, base); k.lineTo(0, base); k.clip()
      const deep = Math.max(1, base - y), f = k.createLinearGradient(0, y, 0, base), h = k.createRadialGradient(0, 0, 0, 0, 0, deep)
      f.addColorStop(0, 'rgba(62,75,243,.09)'); f.addColorStop(1, 'rgba(62,75,243,0)'); h.addColorStop(0, 'rgba(233,31,255,.17)'); h.addColorStop(1, 'rgba(233,31,255,0)')
      k.globalAlpha = a; k.fillStyle = f; k.fillRect(0, 0, x, base); k.save(); k.translate(x, y); k.scale(Math.min(3, x / deep), 1); k.fillStyle = h; k.fillRect(-deep, 0, deep, deep); k.restore(); k.restore()
    }

    const tint = k.createLinearGradient(0, 0, x, 0); tint.addColorStop(0, 'rgba(230,236,253,.4)'); tint.addColorStop(.55, 'rgba(62,75,243,.16)'); tint.addColorStop(1, 'rgba(233,31,255,.34)')
    k.globalAlpha = a; k.fillStyle = tint; k.beginPath(); line(0, end)
    for (let i = Math.floor(end); i >= 0; i--) { k.lineTo(X(i === Math.floor(end) ? end : i + 1), Y(put(i))); k.lineTo(X(i), Y(put(i))) }
    k.closePath(); k.fill()
    const stroke = (draw, from, to, style, w, alpha) => { if (to - from < .2) return; k.globalAlpha = alpha; k.strokeStyle = style; k.lineWidth = w; k.lineJoin = 'round'; k.lineCap = w > 2 ? 'round' : 'butt'; k.beginPath(); draw(from, to); k.stroke(); k.globalAlpha = 1 }
    const ink = k.createLinearGradient(0, 0, Math.max(1, x), 0); ink.addColorStop(0, INK); ink.addColorStop(.35, BLUE); ink.addColorStop(1, FUCHSIA)
    if (p.days || p.gain) { stroke(stairs, 0, end, TEXT, 1.25, a * .75); stroke(stairs, end, n, TEXT, 1.25, a * .16) } stroke(line, end, n, '#8d96fa', 2, a * .35); stroke(line, 0, end, ink, 2.5, a)
    const last = Y(put(POINTS)), clear = last > Y(worth(POINTS)) - 8
    text('Put in', W, clear ? Math.max(last + 20, Y(worth(POINTS)) + (p.days ? 0 : 28)) : last - 9, 13, { c: MUTE, at: 'right', a: a * clamp(drawn * 6 - 5) * (1 - clamp((1 - S.reach.v) * 30)), track: 0 })
    const read = clamp((1 - S.reach.v) * 40) * a
    if (read > .01) {
      const l = k.createLinearGradient(0, top - 14, 0, base); l.addColorStop(0, 'rgba(24,32,47,0)'); l.addColorStop(.15, 'rgba(24,32,47,.55)'); l.addColorStop(1, 'rgba(24,32,47,0)')
      k.globalAlpha = read; k.fillStyle = l; k.fillRect(x - .6, top - 14, 1.2, base - top + 14)
      text(p.days ? new Date(p.start + end / POINTS * p.days * DAY).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Today', clamp(x, 24, W - 24), 14, 14, { a: read, at: 'center' })
    }
    spark(x, y, a)
  }
  function split(a) {
    const settled = clamp((S.curl.v - .82) * 6) * a, { u, middle, bottom } = G.arch
    for (const s of alive()) {
      const i = p.pieces.findIndex(x => x.id === s.id), x = p.pieces[i]; if (!G.kept.includes(i)) continue
      const q = spot(s.x.v / middle + s.nudge.v, G.arch.outer + s.y.v), al = settled * clamp(s.seen.v) * mix(1, .35, clamp(s.fade.v)), row = G.small ? 17 : 20
      text(x.name, q.x, q.y + 2 - row, G.name, { a: al, at: q.at }); text(percent(x), q.x, q.y + 2, G.note, { a: al, at: q.at, c: MUTE, track: 0 })
    }
    const x = picked() || named; if (!x) return; named = x
    text(percent(x), G.W / 2, bottom - 80 * u, Math.max(48, 96 * u), { at: 'center', a: settled * S.named.v, track: -.04 }); text(x.name, G.W / 2, bottom - 36 * u, Math.max(15, 24 * u), { at: 'center', c: MUTE, a: settled * S.named.v })
  }
  let named = null
  function movers(a, age) {
    const { order, moved, brief, pitch, size, note } = G.bars, mid = G.W / 2
    if (moved) { k.globalAlpha = a; k.strokeStyle = DOTS; k.lineWidth = 1.6; k.setLineDash([2, 4]); k.beginPath(); k.moveTo(0, S.rise.v); k.lineTo(G.W, S.rise.v); k.stroke(); k.setLineDash([]); k.globalAlpha = 1 }
    for (const s of alive()) {
      const i = p.pieces.findIndex(x => x.id === s.id), x = p.pieces[i], n = moved ? order.indexOf(i) : i, late = clamp((age - .42 - n * .06) / .4), al = (view === 'Movers' ? a : a ** 3) * late * clamp(s.seen.v) * mix(1, .35, clamp(s.fade.v)), wide = moved ? pitch - 8 : s.l.v
      const says = moved ? (brief && mover(x) === x.name ? x.short : mover(x)) : [x.name, x.short].find(q => width(q, size) <= wide) || '', fits = Math.min(size, size * wide / width(says || ' ', size)), row = G.small ? 18 : 22, tip = S.rise.v - s.y.v - (x.gain < 0 ? -1 : 1) * s.h.v / 2, y = x.gain < 0 ? tip + row * 1.5 : tip - row * (moved ? 2 : 1)
      if (says) text(says, mid + s.x.v, y, fits, { at: 'center', a: al })
      if (moved && note >= 10) text(money(x.gain * out(late), true, cents(x.gain)), mid + s.x.v, y + row, note, { at: 'center', c: x.gain ? x.gain < 0 ? DOWN : UP : MUTE, a: al, track: 0 })
    }
  }
  function future(a, drawn) {
    const { W, topLater: top, later: base } = G, plus = Math.max(0, S.add.v), worthIn = (y, r) => grow(S.total.v, y, plus, r), first = new Date().getFullYear()
    const scale = worthIn(YEARS, .1) ** .65 * grow(S.total.v, YEARS, S.most.v, .1) ** .35 || 1, Y = v => mix(base, top - 10, v / scale)
    grid(a, base, Array.from({ length: 7 }, (_, i) => [W * i / 6, String(first + i * 5), i ? i === 6 ? 'right' : '' : 'left']))
    const n = Math.round(W / 12.5)
    for (let j = 0; j <= n; j++) {
      const q = j / n, s = clamp(drawn * 1.5 - q * .5); if (s <= 0) continue
      const low = Y(worthIn(q * YEARS, .035)), high = Y(worthIn(q * YEARS, .1)), mid = (low + high) / 2, y = mix(mid, high, s), bottom = mix(mid, low, s), f = k.createLinearGradient(0, Math.min(base, bottom + 1), 0, Math.min(y, bottom - 1))
      f.addColorStop(0, INK); f.addColorStop(.38, BLUE); f.addColorStop(.8, FUCHSIA); f.addColorStop(1, '#f7aaff')
      k.globalAlpha = a * s * mix(.22, .92, q ** 1.4); k.fillStyle = f; k.beginPath(); k.roundRect(W * q - 2.6, y, 5.2, Math.max(2.5, bottom - y), 2.6); k.fill()
    }
    const line = new Path2D(); for (let j = 0; j <= 80; j++) { const q = j / 80 * drawn; line.lineTo(W * q, Y(worthIn(q * YEARS, .07))) }
    k.globalAlpha = a; k.lineCap = 'round'; k.lineJoin = 'round'; for (const [c, w] of [['#fff', 5], [INK, 2]]) { k.strokeStyle = c; k.lineWidth = w; k.stroke(line) }
    spark(W * drawn, Y(worthIn(drawn * YEARS, .07)), a)

    a *= clamp((G.dial.y - 8 - S.rise.v) / 22)
    const { x, w, h } = G.dial, y = G.dial.y + (1 - out(a)) * 40, mid = x + w / 2, one = step(), half = h < 60 ? 23 : 28
    k.save(); k.globalAlpha = a; k.fillStyle = '#f3f6ff'; k.beginPath(); k.roundRect(x, y, w, h, h / 2); k.fill(); k.clip(); k.fillStyle = BLUE
    for (let q = 0; q <= 60; q++) { const m = mid + (q - plus / one) * 15.5, far = Math.abs(m - mid) / (w / 2), long = q % 4 === 0; if (far > 1) continue; k.globalAlpha = a * (1 - far ** 2) * (long ? .8 : .4) * clamp((Math.abs(m - mid) - 66) / 16); k.fillRect(m - .6, y + h / 2 - (long ? 11 : 6), 1.2, long ? 22 : 12) }
    k.globalAlpha = a; k.shadowColor = 'rgba(62,75,243,.16)'; k.shadowBlur = 14 * G.dpr; k.shadowOffsetY = 3 * G.dpr; k.fillStyle = '#fff'; k.beginPath(); k.roundRect(mid - 62, y + h / 2 - half, 124, half * 2, half); k.fill(); k.restore()
    text('$' + (Math.round(plus / one) * one).toLocaleString('en-US'), mid, y + h / 2 + 2, 22, { at: 'center', a, track: -.01 }); text('a month', mid, y + h / 2 + 18, 12, { at: 'center', c: MUTE, a, track: 0 })
  }

  let line = ''
  function caption() {
    const x = picked(), i = day(), gain = view === 'Performance' && now() ? worth(i) - put(i) : p.gain, year = p.days >= 360 ? 'This year' : 'So far'
    const [says, tone = '', small = ''] = view === 'Performance' ? (Math.abs(gain) < .005 ? ['No change yet'] : [money(gain, true), gain < 0 ? 'down' : 'up']) : view === 'Split' ? [x ? x.name : stocksOnly ? 'Your stocks' : 'Everything']
      : view === 'Movers' ? [x ? mover(x) : G.bars.moved ? year : 'Nothing has moved yet'] : ['If you keep adding', '', 'Estimate at 7% a year, not a promise']
    if (line === says + tone) return
    if (!calm && line && t - since < .1) under.animate([{ opacity: 0 }, { opacity: 1 }], 400)
    line = says + tone; under.dataset.tone = tone; under.firstChild.textContent = says; under.lastChild.textContent = small
  }
  function render() {
    const age = t - since, says = money(big.v, view === 'Movers', exact(big.goal))
    if (number.textContent !== says) number.textContent = says
    caption()
    const weight = sum(views, on) || 1, mean = n => sum(views, v => on(v) * tabSpots[views.indexOf(v)][n]) / weight; thumb.style.transform = `translateX(${mean(0)}px)`; thumb.style.width = mean(1) + 'px'
    k.setTransform(G.dpr, 0, 0, G.dpr, BLEED * G.dpr, BLEED * G.dpr); k.clearRect(-BLEED, -BLEED, G.W + 2 * BLEED, G.H + BLEED + UNDER)
    pieces()
    for (const [v, draw, value] of [['Performance', performance, ease((age - .1) / 1.35)], ['Split', split], ['Movers', movers, age], ['Future', future, ease((age - .15) / 1.3)]]) { const a = shown(v); if (a > 0) draw(a, v === view ? value : v === 'Movers' ? 9 : 1) }
  }


  function speak() {
    const x = picked(), list = p.pieces.filter(q => q.value).map(q => `${q.name} ${percent(q)}`).join(', ')
    say.textContent = view === 'Performance' ? `Balance ${money(p.total)}, ${p.gain ? money(p.gain, true) : 'no change yet'}` : view === 'Split' ? (x ? `${x.name}, ${percent(x)}` : list)
      : view === 'Movers' ? (G?.bars.moved ? G.bars.order.map(i => `${mover(p.pieces[i])} ${money(p.pieces[i].gain, true)}`).join(', ') : 'Nothing has moved yet') : `$${add} a month could be ${money(grow(p.total, YEARS, add, .07))} in 30 years. Estimate at 7% a year, not a promise`
  }
  const mark = () => { tabs.forEach((b, i) => { const me = views[i] === view; b.ariaSelected = me; b.tabIndex = me ? 0 : -1 }); plot.setAttribute('aria-labelledby', `${id}-${view}`); dial.hidden = view !== 'Future' }
  function show(v) {
    if (v === view) return
    view = v; since = t; pick = ''; reading = 1; drop(); mark()
    if (p) { slabs.forEach(s => { const i = p.pieces.findIndex(x => x.id === s.id); s.due = t + (v === 'Movers' && G ? G.bars.order.indexOf(i) : i) * .045 }); wake(1.7); speak() }
  }
  tabs.forEach((b, i) => {
    b.onclick = () => show(views[i])
    b.onkeydown = e => { const n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: views.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); const next = (n + views.length) % views.length; tabs[next].focus(); show(views[next]) }
  })
  function over(x, y) {
    const near = (at, slack) => alive().find(s => (view === 'Movers' && G.bars.moved || p.pieces.find(x => x.id === s.id).value) && Math.abs(at - s.x.v) <= s.l.v / 2 + slack)?.id || ''
    if (view === 'Movers') return near(x - G.W / 2, G.bars.moved ? (G.bars.pitch - G.bars.wide) / 2 : 3)
    const { middle, thick, outer, bottom } = G.arch, dx = x - G.W / 2, dy = bottom - y, r = Math.hypot(dx, dy)
    return r < middle - thick / 2 - 40 || r > outer + 60 || dy < -20 ? '' : near(clamp(Math.atan2(dx, dy), -1.546, 1.546) * middle, 4)
  }
  function point(e) {
    if (!G || held || e.target === dial) return
    const r = plot.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
    if (view === 'Performance') { const to = y > 0 && y < G.base + 30 ? clamp(x / G.W) : 1; if (to !== reading) { reading = to; wake(.1) } }
    else if (view !== 'Future') { const to = over(x, y); if (to !== pick) { pick = to; wake(.1); if (to) speak() } }
  }
  plot.addEventListener('pointermove', point); plot.addEventListener('pointerdown', point)
  plot.addEventListener('pointerleave', e => { const keep = e.pointerType === 'touch' && view !== 'Performance'; if (!G || keep || reading === 1 && !pick) return; reading = 1; pick = ''; wake(.1) })
  const turn = (n, whole = true) => { add = clamp(whole ? Math.round(n / step()) * step() : n, 0, most()); touched = true; value(); wake(.1); if (whole) speak() }
  const value = () => { const n = Math.round(add / step()) * step(); dial.ariaValueMax = most(); dial.ariaValueNow = n; dial.ariaValueText = `$${n.toLocaleString('en-US')} a month` }
  function drop() { if (!held) return; const { from, last, moved } = held; held = null; turn(moved ? add : from + (last - dial.getBoundingClientRect().left - G.dial.w / 2) / 15.5 * step()) }
  dial.addEventListener('pointerdown', e => { if (e.button) return; dial.setPointerCapture(e.pointerId); held = { x: e.clientX, last: e.clientX, from: add, moved: false } })
  dial.addEventListener('pointermove', e => { if (!held) return; if (Math.abs(e.clientX - held.x) > 3) held.moved = true; if (held.moved) turn(held.from + (held.x - e.clientX) / 15.5 * step(), false) })
  dial.addEventListener('pointerup', drop); dial.addEventListener('pointercancel', () => { if (held) { held.moved = true; drop() } })
  dial.addEventListener('keydown', e => { const n = { ArrowRight: add + step(), ArrowUp: add + step(), ArrowLeft: add - step(), ArrowDown: add - step(), PageUp: add + 4 * step(), PageDown: add - 4 * step(), Home: 0, End: most() }[e.key]; if (n === undefined) return; e.preventDefault(); turn(n) })


  const size = new ResizeObserver(room), zoomed = () => { if (G) room() }
  function watch() { if (watching) return; watching = true; size.observe(plot); addEventListener('resize', zoomed); document.fonts.load('400 20px "PP Mori"').then(() => { if (G && watching) { measure(); wake(.1) } }) }

  function update(state, { landed, only = stocksOnly, tab } = {}) {
    const turned = only !== stocksOnly; stocksOnly = only; if (tab) hurry = t + 1.2
    const next = portfolio(state, { stocksOnly }), old = p, fresh = !old
    if (old && !turned && JSON.stringify([old.pieces, old.days]) === JSON.stringify([next.pieces, next.days])) return watch()
    if (old) { was = { worth: old.worth.map((_, i) => worth(i)), put: old.put.map((_, i) => put(i)) }; S.change.v = 0; S.change.s = 0 }
    p = next; const all = [...p.worth, ...p.put]; p.low = Math.min(...all); p.high = Math.max(...all)
    if (!p.pieces.some(x => x.id === pick)) pick = ''
    if (!touched) add = p.total < 10000 ? 50 : 500; else add = clamp(Math.round(add / step()) * step(), 0, most())
    value()
    if (fresh) { big.v = big.from = p.total * .69; if (calm) S.reach.v = 1 }
    if (landed && isTotal()) { big.v = big.from = big.goal = big.to = p.total; beat = t }
    if (tab) { big.v = big.from = big.goal = big.to = view === 'Movers' ? p.gain : view === 'Future' ? grow(p.total, YEARS, add, .07) : p.total; number.textContent = money(big.v, view === 'Movers', exact(big.v)) }
    const by = Object.fromEntries(slabs.map(s => [s.id, s]))
    slabs = [...p.pieces.map((x, i) => by[x.id] ? Object.assign(by[x.id], { gone: false }) : { id: x.id, x: spring(0), l: spring(.02), h: spring(.02), y: spring(0), fade: spring(0, 90, 18, .002), flip: spring(0, 90, 18, .002), seen: spring(0, 90, 18, .002), nudge: spring(0, 60, 15, .0005), due: t + (fresh ? .15 + i * .05 : 0), born: !fresh,
      a: linear(x.base), b: linear(x.main), c: linear(x.tint), average: [0, 1, 2].map(j => linear(x.base)[j] * .25 + linear(x.main)[j] * .5 + linear(x.tint)[j] * .25) }), ...slabs.filter(s => !p.pieces.some(x => x.id === s.id)).map(s => Object.assign(s, { gone: true }))]

    const beside = (list, i, others) => list.slice(0, i).reverse().find(x => others.some(y => y.id === x.id))?.id || '', slides = tab && !fresh && view !== 'Movers'
    if (G) {
      measure()
      slabs.forEach(s => {
        const i = p.pieces.findIndex(x => x.id === s.id)
        if (s.born && !s.gone) { const q = place(i), n = slides && slabs.find(x => x.id === beside(p.pieces, i, old.pieces)); s.x.v = !slides ? q.x : n ? n.x.v + n.l.v / 2 : -(view === 'Split' ? G.arch.len : G.W) / 2; if (slides) s.h.v = q.h }
        s.after = !s.gone ? undefined : slides ? beside(old.pieces, old.pieces.findIndex(x => x.id === s.id), p.pieces) : s.after; s.born = false
      })
      wake(.9); if (turned && !tab) { finish(); render() }
    } else room()
    speak(); watch()
  }
  function leave() { cancelAnimationFrame(raf); raf = 0; watching = false; size.disconnect(); removeEventListener('resize', zoomed); if (held) held = null; if (G) { finish(); render() } }
  mark()

  function where(id, final) {
    const i = p ? p.pieces.findIndex(x => x.id === id) : -1, s = slabs.find(x => x.id === id); if (!G || i < 0 || !s) return null
    if (final) {
      const q = place(i); if (view === 'Performance' || view === 'Future') return { x: G.W / 2 + q.x - q.l / 2, y: (view === 'Future' ? G.laterStrip : G.strip) - 6.5, w: q.l, h: 13 }
      const [x, y] = land(q.x, q.y), a = Math.min(q.l, q.h); return { x: x - a / 2, y: y - a / 2, w: a, h: a, melts: true }
    }
    const [x, y] = land(s.x.v, s.y.v), w = mix(s.l.v, Math.min(s.l.v, s.h.v), clamp(S.curl.v)); return { x: x - w / 2, y: y - s.h.v / 2, w, h: s.h.v }
  }
  const hide = (id, shows = 0) => { if (hidden === id && veil === shows) return; hidden = id; veil = shows; if (!raf && G && p) render() }
  const sink = v => { sunk = v; canvas.style.opacity = 1 - soft(.3, .95, v); if (!raf && G && p) render() }
  return { el, update, leave, sink, where, hide, strip: () => G ? G.strip : 0, total: () => p && isTotal() ? number : null }
}
