import { STOCKS, series, today } from './core.js'
import { facts } from './facts.js'

const DAY = 864e5, OPEN = 9.5 * 60, STEPS = 78
export const FRAMES = ['5 min', '15 min', '1 hour', '1 day'], YEAR = 252
let books = {}
const seen = {}, keep = (key, make) => seen[key] ??= make()
export const forget = () => books = {}
export const at = (day, step) => new Date(+day + (OPEN + step * 5) * 6e4)
const cents = n => Math.round(n * 100) / 100, random = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647
const join = list => ({ t: list[0].t, o: list[0].o, c: list.at(-1).c, h: Math.max(...list.map(c => c.h)), l: Math.min(...list.map(c => c.l)), v: list.reduce((n, c) => n + c.v, 0) })
const chunks = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => join(list.slice(i * n, i * n + n)))

const holidays = year => keep('h' + year, () => {
  const nth = (month, weekday, n) => { const d = new Date(year, month, 1); d.setDate(1 + (weekday - d.getDay() + 7) % 7 + (n - 1) * 7); return d }
  const fixed = (month, day) => { const d = new Date(year, month, day); d.setDate(day + ({ 0: 1, 6: -1 }[d.getDay()] || 0)); return d }
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451), friday = new Date(year, 0, 1); friday.setMonth(Math.floor((h + l - 7 * m + 114) / 31) - 1, (h + l - 7 * m + 114) % 31 + 1 - 2)
  return [fixed(0, 1), nth(0, 1, 3), nth(1, 1, 3), friday, nth(4, 1, nth(4, 1, 5).getMonth() === 4 ? 5 : 4), fixed(5, 19), fixed(6, 4), nth(8, 1, 1), nth(10, 4, 4), fixed(11, 25)].map(d => d.toDateString())
})
export const trades = d => d.getDay() % 6 > 0 && !holidays(d.getFullYear()).includes(d.toDateString())
export function tradingDays(n) {
  const now = new Date(new Date().setHours(0, 0, 0, 0))
  return keep(`d${n}${+now}`, () => { const days = []; for (const d = new Date(now); days.length < n; d.setDate(d.getDate() - 1)) if (trades(d)) days.unshift(new Date(d)); return days })
}

const NEWYORK = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
const there = t => { const p = Object.fromEntries(NEWYORK.formatToParts(t).map(x => [x.type, +x.value])); return { day: new Date(p.year, p.month - 1, p.day), minutes: p.hour * 60 + p.minute } }
const bell = d => { const t = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 14, 30); return t - (there(t).minutes - OPEN) * 6e4 }
const later = d => { d = new Date(d); do d.setDate(d.getDate() + 1); while (!trades(d)); return d }
export const nextDay = (t = Date.now()) => bell(later(there(t).day))
export const opens = (t = Date.now()) => { const { day, minutes } = there(t); return trades(day) && minutes < OPEN ? bell(day) : nextDay(t) }
export const dayWord = t => { const n = Math.round((there(t).day - there(Date.now()).day) / DAY); return { [-1]: 'yesterday', 0: 'today', 1: 'tomorrow' }[n] || there(t).day.toLocaleDateString('en-US', { weekday: 'long' }) }

const busy = s => { const f = facts(s); return (f.cap / STOCKS[s].price / 14.8e9) ** .75 * (f.fund ? 4 : 1) }
const bookmark = (list, s, day) => list.map((c, i) => Object.assign(c, { t: at(day, i), v: c.v * busy(s) }))
export function book(s) {
  if (books[s]) return books[s]
  const list = today(s), { rnd } = list, candles = bookmark(list, s, tradingDays(1)[0]), high = Math.max(...candles.map(c => c.h)), low = Math.min(...candles.map(c => c.l)), tape = []
  let p = STOCKS[s].price
  for (let i = 0; i < 41; i++) { tape.push({ p: cents(p), n: 1 + Math.floor(rnd() * 40), ago: i * 7 }); p = Math.min(high, Math.max(low, p * (1 + (rnd() - .5) * .0005))) }
  tape.forEach((x, i) => { x.t = clock(-x.ago); x.up = x.p >= (tape[i + 1] || x).p }); tape.length = 40
  return books[s] = { rnd, candles, seconds: 0, high, low, tape }
}
const clock = seconds => new Date(Date.UTC(2026, 0, 1, 15, 55) + seconds * 1000).toISOString().slice(11, 19)
export const price = s => cents(book(s).candles.at(-1).c)
export const volume = s => book(s).candles.reduce((n, c) => n + c.v, 0)
export function tick(s, still) {
  if (still) return
  const b = book(s), c = b.candles.at(-1), home = STOCKS[s].price, p = cents(Math.min(b.high, Math.max(b.low, c.c * (1 + (b.rnd() - .5) * .0011) + (home - c.c) * .1))), last = b.tape[0]
  Object.assign(c, { c: p, h: Math.max(c.h, p), l: Math.min(c.l, p) })
  b.seconds += Math.min(2, (299 - b.seconds) / 40)
  b.tape.unshift({ p, up: p === last.p ? last.up : p > last.p, n: 1 + Math.floor(b.rnd() * 40), t: clock(b.seconds) }); b.tape.length = 40
}

const past = s => keep(s, () => {
  const list = series(s, YEAR, .026).slice(0, -1), k = today(s)[0].o / list.at(-1).c, days = tradingDays(YEAR), size = busy(s) * STEPS * .625
  const rnd = random([...s].reduce((a, c) => a * 37 + c.charCodeAt(0), 5) % 2147483646 + 1), reach = () => .003 + rnd() * .011
  return list.map((c, i) => ({ t: at(days[i], 0), o: c.o * k, h: Math.max(c.o, c.c) * k * (1 + reach()), l: Math.min(c.o, c.c) * k * (1 - reach()), c: c.c * k, v: (.6 + c.v * .64) * size }))
})
const inside = (s, i) => keep(`${s} ${i}`, () => {
  const day = past(s)[i], rnd = random([...s].reduce((a, c) => a * 31 + c.charCodeAt(0), i * 7919 + 13) % 2147483646 + 1), top = Math.max(day.o, day.c), low = Math.min(day.o, day.c), wild = day.c * .0056
  let v = 0; const walk = [0, ...Array.from({ length: STEPS }, () => v += (rnd() - .5) * wild)], line = walk.map((x, j) => day.o + (day.c - day.o) * j / STEPS + x - walk[STEPS] * j / STEPS), up = Math.max(...line), down = Math.min(...line)
  const fit = p => p > top && up - top > 1e-6 ? top + (p - top) * (day.h - top) / (up - top) : p < low && low - down > 1e-6 ? low - (low - p) * (low - day.l) / (low - down) : p
  const p = [day.o, ...line.slice(1, -1).map(fit), day.c], list = Array.from({ length: STEPS }, (_, j) => { const o = p[j], c = p[j + 1], wick = day.c * .0011; return { t: at(new Date(new Date(day.t).setHours(0, 0, 0, 0)), j), o, c, h: Math.min(day.h, Math.max(o, c) + rnd() * wick), l: Math.max(day.l, Math.min(o, c) - rnd() * wick), v: .4 + rnd() } })
  const sum = list.reduce((n, c) => n + c.v, 0); list.forEach(c => c.v *= day.v / sum)
  const most = (f, x) => list[f(...list.map(x)) === Infinity ? 0 : list.map(x).indexOf(f(...list.map(x)))]
  most(Math.max, c => c.h).h = day.h; most(Math.min, c => c.l).l = day.l
  return list
})
export function cut(s, days, size) {
  const list = size === STEPS ? past(s).slice(YEAR - days) : keep(`${s} ${days} ${size}`, () => past(s).slice(YEAR - days).flatMap((_, i) => chunks(inside(s, YEAR - days + i), size)))
  return [...list, ...size === 1 ? book(s).candles : chunks(book(s).candles, size)]
}
export const candles = (s, frame = '5 min') => cut(s, ...{ '5 min': [1, 1], '15 min': [5, 3], '1 hour': [16, 12], '1 day': [90, STEPS] }[frame])
export const year = s => cut(s, YEAR, STEPS)
export const range = s => { const list = year(s); return { high: Math.max(...list.map(c => c.h)), low: Math.min(...list.map(c => c.l)) } }
