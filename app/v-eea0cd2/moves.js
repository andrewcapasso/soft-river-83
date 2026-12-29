import { store, cents, usd, LIMIT, spare, trades } from './core.js'
import { nextDay, dayWord } from './market.js'
import * as lands from './lands.js'

export const BANKS = [['Checking', 'Sample bank, ending 4021'], ['Savings', 'Sample bank, ending 7730']], PEOPLE = [['Rowan Sample', 'Sample wallet, ending 9fQe'], ['Mira Sample', 'Sample wallet, ending t1Lm'], ['Theo Sample', 'Sample wallet, ending 4kWz']]
export const MOST = 25000
const LEAST = 1, coins = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), floor = n => Math.floor(n * 100 + 1e-6) / 100
const LASTS = { usdc: 6000, bank: 3800, back: 8000, send: 2600 }
const A_DAY = 864e5, now = () => Date.now(), tomorrow = () => { const d = new Date(now()); return d.setDate(d.getDate() + 1) }

const when = o => o.filledAt ?? o.at, settles = o => nextDay(when(o)), fresh = s => trades(s).filter(o => o.side === 'sell' && when(o) > now() - 12 * A_DAY && settles(o) > now())
export function leaves(s = store.get()) {
  const kept = s.moves.reduce((n, m) => n + (m.why === 'settle' ? m.amount : 0), 0), sales = fresh(s); if (!sales.length) return Math.max(0, spare(s))

  const buys = trades(s).filter(o => o.side !== 'sell'), stuck = [...sales.map(o => [when(o), o.dollars]), ...buys.map(o => [o.at || 0, -o.dollars])].sort((a, b) => a[0] - b[0]).reduce((n, [, d]) => Math.max(0, n + d), 0) - kept
  return Math.max(0, cents(spare(s) - Math.max(0, stuck)))
}

export function limits(kind) {
  const s = store.get(), has = kind === 'back' ? spare(s) : floor(s.usdc), most = kind === 'bank' ? MOST : Math.min(LIMIT, has), own = kind === 'back' ? usd(s.cash) : `${coins(s.usdc)} USDC`
  const least = kind === 'out' ? Math.max(.01, cents(LEAST - s.cash)) : LEAST, what = { bank: 'Deposits start', out: 'Orders start', back: 'Transfers start', send: 'Sends start' }[kind]
  return { least, most, capped: has > LIMIT, says: n => !(n > 0) ? '' : n > most ? kind === 'bank' || has > LIMIT ? `Up to ${usd(kind === 'bank' ? MOST : LIMIT)} at a time` : `You have ${own}` : n < least ? `${what} at $${LEAST}` : '' }
}
const open = kind => kind === 'send' || store.get().account === 'open'
export const going = kind => { const { moves } = store.get(), run = lands.going(); return kind === 'out' || kind === 'back' ? run && { kind: 'out', ...run } || moves.find(m => m.kind === 'back' && !m.why) : moves.find(m => m.kind === kind && !m.why) }

export function start(kind, amount, more = {}) {
  const s = store.get(), n = cents(+amount || 0), { says } = limits(kind); if (!(n > 0) || says(n) || !open(kind) || going(kind)) return false
  if (kind === 'out') return lands.send(n)
  const add = (...list) => [...s.moves, ...list.map(x => ({ id: crypto.randomUUID(), kind, at: now(), ...more, ...x }))]
  if (kind === 'back') {
    const can = Math.min(n, leaves(s)), did = can < LEAST ? 0 : can, left = cents(n - did), sales = fresh(s), part = crypto.randomUUID()
    store.set({ moves: add(...did ? [{ id: part, amount: did }] : [], ...left ? [{ amount: left, n, did, part, why: 'settle', due: Math.max(...sales.map(settles)), sold: { stocks: [...new Set(sales.map(o => o.symbol))], at: new Set(sales.map(o => dayWord(when(o)))).size === 1 ? Math.max(...sales.map(when)) : 0 }, tell: true }] : []), cash: cents(s.cash - n), moving: cents(s.moving + did) })
  } else if (kind === 'send' && !s.known.includes(more.to)) store.set({ moves: add({ amount: n, why: 'first', due: tomorrow(), tell: true }), usdc: cents(s.usdc - n) })
  else store.set({ moves: add({ amount: n }), ...kind === 'send' && { usdc: cents(s.usdc - n), ...lands.outside(s, -n) } })
  return true
}
export function stop(id) {
  const s = store.get(), m = s.moves.find(x => x.id === id && x.why); if (!m) return false
  store.set({ moves: s.moves.filter(x => x !== m), ...m.kind === 'back' ? { cash: cents(s.cash + m.amount) } : { usdc: cents(s.usdc + m.amount) } }); return true
}
function leave({ why, due, tell, sold, n, did, part, ...m }) {
  const s = store.get(), moves = s.moves.map(x => x.id === m.id ? { ...m, at: due, waited: true } : x)
  store.set({ moves, ...m.kind === 'back' ? { moving: cents(s.moving + m.amount) } : lands.outside(s, -m.amount) })
}
export function receive() { if (store.get().deposit) return false; store.set({ deposit: { at: Date.now() } }); return true }

function finish(m, quiet) {
  const s = store.get(), n = m.amount, moves = s.moves.filter(x => x.id !== m.id); if (moves.length === s.moves.length) return
  if (m.kind === 'bank') lands.land('bank', n, { moves, cash: cents(s.cash + n) }, quiet)
  if (m.kind === 'back') lands.land('wallet', n, { moves, moving: cents(s.moving - n), usdc: cents(s.usdc + n) }, quiet)
  if (m.kind === 'send') { store.set({ moves, known: [...new Set([...s.known, m.to])] }); dispatchEvent(new CustomEvent('sent', { detail: m })) }
}

export function progress(m) {
  if (m.kind === 'out') return { word: m.word, part: m.checks < 0 ? 0 : m.checks < 12 ? 1 : 2, tag: m.simulated ? 'cash' : 'usdc' }
  const t = (Date.now() - m.at) / 1000, n = Math.min(12, Math.floor((t - 2.2) / .45))
  if (m.kind === 'usdc') { const k = Math.min(12, Math.floor((t - 1.6) / .36)); return { word: t < .8 ? 'Waiting' : k < 1 ? 'Seen' : `Confirming ${k} of 12`, part: Math.max(0, k), tag: 'usdc' } }
  if (m.kind === 'bank') return { word: 'On its way', part: t < 1.4 ? 0 : 1, tag: 'cash' }
  const way = Math.min(1, (Date.now() - m.at) / LASTS[m.kind])
  if (m.kind === 'send') return { word: 'Pretend send', part: 0, tag: 'usdc', way }
  return { way, ...t < 1.3 ? { word: 'Converting', part: 0, tag: 'cash' } : n < 1 ? { word: 'Sending', part: 1, tag: 'usdc' } : { word: `Confirming ${n} of 12`, part: 2, tag: 'usdc' } }
}
export function latest() {
  const s = store.get(), run = going('out'), all = s.moves.filter(m => !m.why); if (run?.kind === 'out') all.push({ ...run, at: run.began }); if (s.deposit) all.push({ kind: 'usdc', amount: 20, at: s.deposit.at })
  return all.sort((a, b) => b.at - a.at)[0]
}

const busy = s => !!s.deposit || s.moves.some(m => !m.why)
let clock = null, pace = 0
function tick(now) {
  store.get().moves.filter(m => m.why && Date.now() >= m.due).forEach(leave)
  const s = store.get()
  if (s.deposit && (now === true || Date.now() - s.deposit.at >= LASTS.usdc)) lands.land('usdc', 20, { deposit: null, usdc: cents(s.usdc + 20) }, now === true)
  for (const m of s.moves) if (!m.why && Date.now() - m.at >= LASTS[m.kind] && (now !== true || m.kind !== 'send')) finish(m, now === true)
  if (busy(store.get())) dispatchEvent(new CustomEvent('lands', { detail: {} }))
}
tick(true)
store.on(s => { const next = busy(s) ? 120 : s.moves.length ? 1000 : 0; if (next === pace) return; clearInterval(clock); pace = next; clock = next && setInterval(tick, next) })
