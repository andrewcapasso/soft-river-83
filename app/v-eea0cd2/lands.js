import { register, store, swap, cents, held, position, tied, LIMIT } from './core.js'

const SPEED = 7
function tape(slow) {
  const e = []; let t = .6 * SPEED
  const add = (wait, step) => e.push({ at: t += wait, ...step })
  add(0, { word: 'Sending', send: true }); add(13, { word: 'Confirming', checks: 0 })
  for (let n = 1; n <= 12; n++) {
    if (slow && n === 6) { add(15, { word: 'Still confirming' }); add(70, {}) }
    add(12, { checks: n, word: n < 12 ? `Confirming ${n} of 12` : 'Converting' })
  }
  add(7, { credit: true })
  return e
}

const KEY = 'petalBloom', LINE = 'petalLands'
const load = k => { try { return JSON.parse(sessionStorage[k] || 'null') } catch { return null } }, save = (k, x) => x ? sessionStorage[k] = JSON.stringify(x) : sessionStorage.removeItem(k)
let run = load(KEY), steps = [], word = 'Sending', checks = -1, timer
const tell = page => dispatchEvent(new CustomEvent('lands', { detail: { page } }))
const clock = () => (Date.now() - run.began) / 1000 * SPEED
export const going = () => run && { amount: run.amount, began: run.began, word, checks, simulated: checks === 12 }

export function send(amount, slow) {
  const s = store.get(), n = cents(+amount || 0)
  if (run || !(n > 0) || n > Math.min(LIMIT, s.usdc) || s.account !== 'open') return false
  run = { amount: n, began: Date.now(), slow: !!slow, sent: false, credited: false }; save(KEY, run); begin(); return true
}
function begin(quiet) { steps = tape(run.slow); word = 'Sending'; checks = -1; if (run.credited) steps = [{ at: 0, credit: true }]; tick(quiet) }
function tick(quiet) {
  clearTimeout(timer)
  while (run && steps.length && steps[0].at <= clock()) step(steps.shift(), quiet)
  if (run) timer = setTimeout(tick, Math.max(30, (steps[0].at - clock()) / SPEED * 1000))
  tell()
}
function step(e, quiet) {
  if (e.word) word = e.word; if (e.checks !== undefined) checks = e.checks
  if (e.send && !run.sent) { run.sent = true; save(KEY, run); store.set({ usdc: cents(store.get().usdc - run.amount), moving: cents(store.get().moving + run.amount) }) }
  if (e.credit) {
    const { amount, credited } = run; if (!credited) { run.credited = true; save(KEY, run) }
    run = null; land('cash', amount, credited ? {} : { cash: cents(store.get().cash + amount), moving: cents(store.get().moving - amount) }, quiet || credited); save(KEY)
  }
}

let line = (load(LINE) || []).map(x => ({ ...x, seen: true }))
const keep = () => { const left = line.filter(x => !x.told); save(LINE, left.length && left) }
export function land(kind, amount, patch, quiet, more) {
  const s = store.get(); line.push({ kind, amount, seen: !!quiet, ...more }); keep(); store.set({ ...patch, ...FROM_OUTSIDE.includes(kind) && outside(s, amount, kind) }); tell(true)
}
const FROM_OUTSIDE = ['usdc', 'bank']
export const outside = (s, n, kind) => ({ flow: cents(s.flow + n), began: s.began || kind, ...!s.days && { today: [...s.today || [], total(s)].slice(-8) } })
export const first = () => line[0]
export const took = x => { x.told = true; keep() }
export const release = x => { if (!x.seen) { x.seen = true; tell(true) } }
export const reveal = () => { if (line.some(x => !x.seen)) { line.forEach(x => x.seen = true); tell(true) } }
export const landed = x => { line = line.filter(y => y !== x); keep(); if (!x.seen) tell(true) }

const less = (s, x) => {
  const n = x.amount, usdc = cents(s.usdc - n), cash = cents(s.cash - n), before = { flow: cents(s.flow - n), today: s.days ? s.today : s.today?.slice(0, -1) }, moving = cents(s.moving + n)
  return { ...s, ...{ usdc: { usdc, deposit: s.deposit || { at: 0 }, ...before }, bank: { cash, ...before }, cash: { cash, moving }, sale: x.kind === 'sale' && { cash, holdings: { ...s.holdings, [x.symbol]: (s.holdings[x.symbol] || 0) + x.shares }, orders: s.orders.map(o => o.id === x.id ? { ...o, state: 'waiting' } : o) }, wallet: { usdc, moving, moves: [...s.moves, { kind: 'back', amount: n }] } }[x.kind] }
}
function without(list) { const s = list.reduce(less, store.get()); return s.usdc < 0 || s.cash < 0 ? store.get() : s }
export const shown = () => without(line.filter(x => !x.seen))
export const after = x => without(line.slice(line.indexOf(x) + 1))
export const total = s => cents(held(s).reduce((n, k) => n + position(s, k).value, 0) + tied(s) + s.cash + s.usdc + s.moving)

addEventListener('fresh', () => { clearTimeout(timer); run = null; line = []; save(KEY); save(LINE); tell() })

register('bloom', { enter(place) {
  const [amount, slow] = place.split('/'), s = store.get()
  send(amount, slow); swap(run || s.cash || s.account !== 'open' ? 'app/balance' : 'transfer')
} })
if (run) begin(true)
