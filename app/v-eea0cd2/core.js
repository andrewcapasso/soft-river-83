import { STOCKS } from './stocks.js'
export const $ = (s, r = document) => r.querySelector(s)
export const $$ = (s, r = document) => [...r.querySelectorAll(s)]
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export const EASE = { enter: 'cubic-bezier(.1,0,0,1)', soft: 'cubic-bezier(.333,0,.667,1)', big: 'cubic-bezier(.78,0,.22,1)', resize: 'cubic-bezier(.719,0,.284,1)' }
export const wait = s => new Promise(r => setTimeout(r, calm ? Math.min(s, .3) * 1000 : s * 1000))
export const usd = n => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
export const cents = n => Math.round(n * 100) / 100 || 0, few = n => n.toLocaleString('en-US', { maximumFractionDigits: 4 })
export const shares = n => `${few(n)} ${few(n) === '1' ? 'share' : 'shares'}`

export function move(x, frames, { duration = 500, delay = 0, easing = EASE.enter } = {}) {
  if (typeof x === 'string') x = $(x)
  const a = x.animate(frames, { fill: 'both', duration: calm ? 1 : duration, delay: calm ? 0 : delay, easing })
  return a.finished.then(() => { try { a.commitStyles() } catch {} a.cancel() }, () => {})
}
export const rise = (list, { delay = 0, gap = 60, y = 22, duration = 700 } = {}) =>
  Promise.all([...list].map((x, i) => move(x, [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], { duration, delay: delay + i * gap })))

export { STOCKS, PICKS, TRENDING, SECTORS, mark } from './stocks.js'
export function series(symbol, n = 72, swing = .011) {
  let seed = [...symbol].reduce((a, c) => a * 31 + c.charCodeAt(0), 7 + n) % 2147483647
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, end = STOCKS[symbol].price
  let p = 1; const c = Array.from({ length: n }, (_, i) => { const o = p; p *= 1 + (rnd() - .485) * swing + Math.sin(i / 7) * swing * .12
    return { o, c: p, h: Math.max(o, p) * (1 + rnd() * .003), l: Math.min(o, p) * (1 - rnd() * .003), v: .25 + rnd() * .75 } })
  c.forEach(x => ['o', 'c', 'h', 'l'].forEach(k => x[k] *= end / p))
  return Object.assign(c, { rnd })
}

export function today(symbol) {
  const { price, day } = STOCKS[symbol], c = series(symbol, 78, .004), tilt = price / (1 + day / 100) / c[0].o, n = c.length
  c.forEach((x, i) => { const at = j => tilt ** (1 - j / n); x.o *= at(i); x.c *= at(i + 1); const top = Math.max(x.o, x.c), low = Math.min(x.o, x.c); x.h = top + Math.max(0, x.h * at(i + .5) - top) * .45; x.l = low - Math.max(0, low - x.l * at(i + .5)) * .45 })
  return c
}
export const LIMIT = 50

const FRESH = { wallet: false, kyc: 0, verified: false, account: 'none', usdc: 0, moving: 0, cash: 0, odd: 0, orders: [], holdings: {}, days: 0, moves: [], flow: 0, began: '', watch: [], known: [0], next: '', shut: 0, paused: null }
const listeners = new Set()
let state = { ...FRESH, ...JSON.parse(sessionStorage.petal || '{}') }
export const store = {
  get: () => state,
  set(patch) { state = { ...state, ...patch }; sessionStorage.petal = JSON.stringify(state); listeners.forEach(f => f(state)) },
  on(f) { listeners.add(f); f(state) },

  reset(patch = {}) { sessionStorage.removeItem('petalBloom'); state = { ...FRESH }; dispatchEvent(new Event('fresh')); store.set(patch) },
}

export const held = s => Object.keys(s.holdings).filter(k => s.holdings[k] > 1e-9)

export const holds = x => x.kind ? x.amount : x.side === 'sell' ? 0 : cents(x.dollars - (x.got?.dollars || 0))
export const asides = (s, what = 'aside') => [...s.orders.filter(o => o.state === 'waiting' && o.why !== 'lost' && holds(o) > 0), ...s.moves.filter(m => m.why)].filter(x => what === 'aside' || what === 'aside:' + x.id || what === (x.kind === 'send' ? 'aside:usdc' : 'aside:cash')).sort((a, b) => b.at - a.at)
export const tied = (s, what) => cents(asides(s, what).reduce((n, x) => n + holds(x), 0))
export const spare = s => cents(s.cash - s.orders.reduce((n, o) => n + (o.state === 'waiting' && o.why === 'lost' ? o.dollars : 0), 0))
export const trades = s => s.orders.flatMap(o => o.state === 'filled' ? o : o.got ? { ...o, ...o.got, state: 'filled' } : [])
export function position(s, symbol, at = STOCKS[symbol].price) {
  const shares = s.holdings[symbol] || 0; let n = 0, cost = 0, made = 0, busy = 0
  for (const o of s.orders) if (o.symbol === symbol && o.state === 'waiting' && o.side === 'sell') busy += o.shares
  for (const o of trades(s)) {
    if (o.symbol !== symbol) continue
    const q = o.shares || o.dollars / (o.price || STOCKS[symbol].price)
    if (o.side !== 'sell') { n += q; cost += o.dollars; continue }
    const left = n > q + 1e-6 ? cents(cost * (1 - q / n)) : 0; made = cents(made + o.dollars - cost + left); cost = left; n = Math.max(0, n - q)
  }
  const known = shares > 1e-9 && n > 1e-9, value = cents(shares * at)
  return { shares, free: Math.max(0, shares - busy), cost: known ? cost : 0, average: known ? cost / shares : 0, value, gain: known ? cents(value - cost) : 0, made }
}
export function earned(s) {
  let into = 0, put = 0
  for (const o of trades(s)) { into += o.side === 'sell' ? -o.dollars : o.dollars; put = Math.max(put, into) }
  const all = [...new Set([...Object.keys(s.holdings), ...s.orders.map(o => o.symbol)])].map(k => position(s, k))
  return { gain: cents(all.reduce((n, p) => n + p.gain + p.made, 0)), made: cents(all.reduce((n, p) => n + p.made, 0)), put }
}

export const rests = o => o.type === 'limit' && (o.rests ?? (o.side === 'sell' ? o.limit > STOCKS[o.symbol].price : o.limit < STOCKS[o.symbol].price))
export const wording = o => `${o.side === 'sell' ? 'Sell' : 'Buy'} ${o.shares ? few(o.shares) : usd(o.dollars)}${o.type === 'limit' ? ` at ${usd(o.limit)}` : ''}`
const waits = (s, id) => s.orders.find(o => o.id === id && o.state === 'waiting'), done = ({ why, due, got, day, tell, next, ...o }) => ({ ...o, filledAt: Date.now() })
export const against = (s, o) => s.orders.filter(x => x.state === 'waiting' && x.symbol === o.symbol && (x.side === 'sell') !== (o.side === 'sell'))
export const FILLS = 5000, SOLD = 2400, SOON = 1310, LOST = 4700, MORE = 1910

export function placed(s, o, quick) {
  const now = Date.now(), sell = o.side === 'sell', shut = s.shut > now, stuck = s.paused?.symbol === o.symbol && s.paused.until > now, wait = rests(o), add = (x, more) => ({ ...more, orders: [...s.orders, { ...o, ...x }] })
  if (against(s, o).length) return add({ state: 'refused', why: sell ? 'buying' : 'selling', tell: true })
  if ((wait || shut || stuck) && (o.until === 'IOC' || o.until === 'FOK')) return add({ state: 'cancelled' })
  if (!sell && !wait && s.next === 'half' && o.until === 'FOK') return add({ state: 'cancelled' }, { next: '' })
  const x = wait ? {} : shut ? { why: 'closed', due: s.shut, tell: true } : stuck ? { why: 'paused', due: s.paused.until, tell: true } : !sell && s.next === 'lost' ? { why: 'lost', due: now + LOST, tell: true } : !sell && s.next === 'half' ? { next: 'half', due: now + SOON } : { due: now + (sell ? SOLD : quick ? MORE : FILLS) }
  return add({ ...x, ...shut && { day: s.shut } }, { ...!sell && !wait && { next: '' }, ...!sell && x.why !== 'lost' && { cash: cents(s.cash - o.dollars) } })
}
export function due(s, back) {
  const now = Date.now(), ends = o => o.until === 'Day' ? new Date(o.day ?? o.at ?? 0).setHours(24, 0, 0, 0) : Infinity
  return s.orders.filter(o => o.state === 'waiting').flatMap(o => {
    const at = rests(o) || o.why === 'half' ? Infinity : !o.why && back ? 0 : o.due ?? (o.at || 0) + FILLS
    return at <= now && (!o.why || at < ends(o)) ? [[o.id, o.next === 'half' ? 'part' : 'fill']] : (rests(o) || o.why) && o.why !== 'lost' && ends(o) <= now ? [[o.id, 'end']] : []
  })
}
export function filled(s, id, price) {
  const o = waits(s, id); if (!o) return
  const own = s.holdings[o.symbol] || 0, holdings = { ...s.holdings }, rest = s.orders.filter(x => x !== o); price ??= o.price ?? STOCKS[o.symbol].price
  if (o.side === 'sell') {
    const shares = Math.min(o.shares, own), exact = shares * price + (s.odd || 0), dollars = cents(exact)
    if (own - shares > 1e-9) holdings[o.symbol] = own - shares; else delete holdings[o.symbol]
    return { holdings, cash: cents(s.cash + dollars), odd: exact - dollars, orders: [...rest, { ...done(o), state: 'filled', shares, dollars, price }] }
  }
  const { got = { shares: 0, dollars: 0 } } = o, dollars = o.shares ? cents(o.shares * price) : o.dollars, shares = o.shares || got.shares + (dollars - got.dollars) / price
  holdings[o.symbol] = own + shares - got.shares
  return { holdings, cash: cents(s.cash + (o.why === 'lost' ? 0 : o.dollars) - dollars), orders: [...rest, { ...done(o), state: 'filled', shares, dollars, price }] }
}
export function partly(s, id, part = .6) {
  const o = waits(s, id); if (!o || o.got) return
  const price = o.price ?? STOCKS[o.symbol].price, n = o.shares ? o.shares % 1 ? o.shares * part : Math.floor(o.shares * part) : 0, dollars = cents(o.shares ? n * price : o.dollars * part), shares = n || dollars / price; if (!(dollars > 0) || dollars >= o.dollars) return filled(s, id)
  const { next, due, ...x } = o, now = { holdings: { ...s.holdings, [o.symbol]: (s.holdings[o.symbol] || 0) + shares }, orders: [...s.orders.filter(y => y !== o), { ...x, why: 'half', got: { shares, dollars }, tell: true }] }
  return o.until === 'IOC' ? { ...now, ...cancelled({ ...s, ...now }, id) } : now
}
export function resumed(s, id) {
  const o = waits(s, id); if (o?.why !== 'half') return
  const { why, tell, ...x } = o; return { orders: s.orders.map(y => y === o ? { ...x, due: Date.now() + MORE } : y) }
}
export function cancelled(s, id) {
  const o = waits(s, id); if (!o || o.why === 'lost') return
  return { cash: cents(s.cash + holds(o)), orders: [...s.orders.filter(x => x !== o), o.got ? { ...done(o), ...o.got, asked: o.dollars, state: 'filled' } : { ...done(o), state: 'cancelled', filledAt: undefined }] }
}
export const told = (s, id) => ({ orders: s.orders.map(o => o.id === id ? { ...o, tell: undefined } : o), moves: s.moves.map(m => m.id === id ? { ...m, tell: undefined } : m) })

const screens = {}
let current, queue = Promise.resolve()
export const route = () => { const [name, ...rest] = location.hash.replace(/^#\/?/, '').split('/'); return { name, place: rest.join('/') } }
export function register(name, screen) {
  const el = document.createElement('section')
  el.id = name; el.className = 'screen'; el.innerHTML = screen.html || ''; el.hidden = !screen.base; el.inert = true
  $('#stage').append(el); screens[name] = { ...screen, name, el }; screen.mount?.(el)
  return el
}
export function go(path) { if (location.hash === '#/' + path) return apply(); location.hash = '#/' + path }
export function out() { addEventListener('arrived', () => store.reset(), { once: true }); go('signin') }
export const swap = path => location.replace('#/' + path)
function apply() {
  return queue = queue.then(async () => {
    const { name, place } = route(), next = screens[name], last = current
    if (!next || !store.get().wallet && !['signin', 'claim'].includes(name)) return name === 'signin' ? console.error('No sign-in screen') : swap('signin')
    current = next; next.el.hidden = false; document.documentElement.dataset.at = name
    dispatchEvent(new CustomEvent('leaving', { detail: { name, place, from: last?.name } }))
    if (last && last !== next) {
      last.el.inert = true
      await Promise.all([last.leave?.({ to: name, place }), next.enter?.(place, { from: last.name })])
      if (!last.base) last.el.hidden = true
    } else await next.enter?.(place, { from: last?.name })
    next.el.inert = false
    dispatchEvent(new CustomEvent('arrived', { detail: { name, place, from: last?.name } }))
  }).catch(e => console.error(e))
}
export function start() { addEventListener('hashchange', apply); return screens[route().name] ? apply() : go('signin') }
