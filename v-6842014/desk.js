import { $, $$, STOCKS, mark, move, rise, store, usd, cents, LIMIT, position, held, tied, asides, holds, trades, rests, earned, calm, few } from './core.js'
import { book, price, volume, range, year, dayWord } from './market.js'
import { facts, short } from './facts.js'
import { portfolio } from './charts.js'
import { card, pills } from './panel.js'
import { BANKS, PEOPLE, MOST } from './moves.js'
import { waiting as waitsFor } from './fates.js'

const KINDS = { Tech: 'tech stocks', Chips: 'chip makers', Money: 'finance stocks', Shopping: 'shopping stocks', Food: 'food and drink stocks', Play: 'entertainment stocks', Health: 'health stocks', Travel: 'travel stocks', Cars: 'car makers', Energy: 'energy stocks', Industry: 'industrial stocks', Crypto: 'crypto stocks', Funds: 'funds' }
const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], PLACE = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth']
const ALL = Object.keys(STOCKS), FIRMS = ALL.filter(k => STOCKS[k].sector !== 'Funds'), fund = k => STOCKS[k].sector === 'Funds'
const name = k => fund(k) ? k : STOCKS[k].name.replace("'", '’')
const opened = k => STOCKS[k].price / (1 + STOCKS[k].day / 100), change = k => (price(k) / opened(k) - 1) * 100
const pc = (n, d = 2) => Math.abs(n).toFixed(d) + '%', signed = n => (n < 0 ? '−' : '+') + pc(n), way = n => `${n < 0 ? 'down' : 'up'} ${pc(n)}`
const plus = n => (n < 0 ? '−' : '+') + usd(Math.abs(n)), shares = n => `${few(n)} ${few(n) === '1' ? 'share' : 'shares'}`
const and = list => list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list.at(-1), sum = (list, f) => list.reduce((n, x) => n + f(x), 0)
const kin = k => ALL.filter(x => STOCKS[x].sector === STOCKS[k].sector), byDay = list => [...list].sort((a, b) => change(b) - change(a)), byCap = list => [...list].sort((a, b) => facts(b).cap - facts(a).cap)
const day = d => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }), clock = d => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
const last = f => f.quarters.filter(q => q.past).at(-1), next = f => f.quarters.find(q => !q.past), nearest = k => { const cap = facts(k).cap; return kin(k).filter(x => x !== k).sort((a, b) => Math.abs(Math.log(facts(a).cap / cap)) - Math.abs(Math.log(facts(b).cap / cap)))[0] }
const verdict = (got, hoped, say) => say(got) === say(hoped) ? 'Met' : got > hoped ? 'Beat' : 'Missed'
const ratio = n => n.toLocaleString('en-US', { minimumFractionDigits: n < 100 ? 1 : 0, maximumFractionDigits: n < 100 ? 1 : 0 }), coins = n => n < .995 ? `${Math.round(n * 100)} ${Math.round(n * 100) === 1 ? 'cent' : 'cents'}` : usd(n), month = m => new Date(`${m} 1, 2000`).toLocaleDateString('en-US', { month: 'long' })
const lately = k => sum(facts(k).quarters.slice(5, 9), q => q.eps.actual), pe = k => !fund(k) && lately(k) > 0 ? price(k) / lately(k) : null
const perShare = n => (n < 0 ? '−' : '') + usd(Math.abs(n))

const holding = (s, k) => { const p = position(s, k, price(k)), gain = cents(p.gain); return { k, ...p, gain, made: cents(p.made), by: p.cost ? gain / p.cost * 100 : 0 } }
const mine = s => held(s).map(k => holding(s, k)), did = s => trades(s).length > 0, sold = s => [...new Set(trades(s).filter(o => o.side === 'sell').map(o => o.symbol))].map(k => holding(s, k))
function worth(s) {
  const parts = [['Stocks', cents(sum(mine(s), x => cents(x.value)))], ['Cash', s.cash], ['USDC', s.usdc], ['On its way', s.moving], ['Set aside', tied(s)]].filter(x => x[1] >= .005)
  return { total: cents(sum(parts, x => x[1])), parts }
}
const coming = s => { const moves = s.moves.filter(m => !m.why), back = sum(moves.filter(m => m.kind === 'back'), m => m.amount), out = cents(s.moving - back); return [out > 0 && `${usd(out)} is on its way to your cash.`, ...moves.map(m => m.kind === 'back' ? `${usd(m.amount)} is on its way to your wallet, as USDC.` : m.kind === 'bank' ? `${usd(m.amount)} is on its way from ${BANKS[m.from][0].toLowerCase()}. It counts once it lands.` : `A pretend send of ${usd(m.amount)} in USDC is on its way to ${PEOPLE[m.to][0]}.`), s.deposit && '20 USDC is on its way to your wallet. It counts once it lands.'].filter(Boolean) }
const what = o => `${o.side === 'sell' ? shares(o.shares) : usd(o.dollars)} of {${o.symbol}}`, bell = o => dayWord(o.due) === 'today' || dayWord(o.due) === 'tomorrow' ? 'at 9:30' : `${dayWord(o.due)} at 9:30`
const heldFor = x => x.why === 'settle' ? `${usd(x.amount)} leaves for your wallet ${dayWord(x.due)}, because it comes from a sale.` : x.why === 'first' ? `${usd(x.amount)} in USDC leaves for ${PEOPLE[x.to][0]} ${dayWord(x.due)}. A first send waits a day. It is pretend.`
  : x.why === 'closed' ? `${usd(holds(x))} for {${x.symbol}} waits for the market to open ${bell(x)}.` : x.why === 'paused' ? `${usd(holds(x))} for {${x.symbol}} waits, because the stock is paused.` : x.why === 'half' ? `${usd(holds(x))} for {${x.symbol}} is still looking for a seller. You got ${usd(x.got.dollars)} of it.`
  : rests(x) ? `${usd(holds(x))} for {${x.symbol}} waits for a price of ${usd(x.limit)}.` : `${usd(holds(x))} for {${x.symbol}} is going through now.`
const refusal = o => `because you were already ${o.side === 'sell' ? 'buying' : 'selling'} {${o.symbol}}. You can’t do both at once. Nothing moved.`
const went = o => o.state === 'refused' ? `No. It was turned down, ${refusal(o)}` : o.state === 'cancelled' ? `No. It was canceled: ${o.side === 'sell' ? 'sell' : 'buy'} ${what(o)}.` : o.asked ? `Some of it. You got ${usd(o.dollars)} of {${o.symbol}}, and the rest of the ${usd(o.asked)} was canceled.` : o.state === 'filled' ? `Yes. You ${o.side === 'sell' ? 'sold' : 'bought'} ${shares(o.shares)} of {${o.symbol}} for ${usd(o.dollars)}.`
  : o.why === 'lost' ? 'We don’t know yet. The connection dropped, and we are finding out. No need to order again.' : o.why === 'half' ? `Some of it. You got ${usd(o.got.dollars)} of {${o.symbol}}, and ${usd(holds(o))} is still looking for a seller.` : o.why === 'closed' ? `Not yet. The market opens ${bell(o)}, and your order for ${what(o)} waits until then.` : o.why === 'paused' ? `Not yet. {${o.symbol}} is paused, and your order waits.`
  : rests(o) ? `Not yet. Your order for ${what(o)} waits for ${usd(o.limit)}.` : `It is going through now: ${what(o)}.`
function moved(s, k) {
  const { value, shares } = holding(s, k), start = opened(k), now = new Date().toDateString()
  return cents(trades(s).filter(o => o.symbol === k && o.at && new Date(o.at).toDateString() === now).reduce((n, o) => n + (o.side === 'sell' ? 1 : -1) * (o.dollars - o.shares * start), value - shares * start))
}

const fill = (text, logos) => { const seen = new Set(); return text.replace(/\{(\w+)\}(’s)?/g, (_, k, s = '') => { const n = name(k), own = s && (n.endsWith('’s') ? '' : n.endsWith('s') ? '’' : s), first = !seen.has(k); seen.add(k); return logos === 'all' || logos && first ? `<span class="d-co">${mark(k)}${n}${own}</span>` : n + own }) }
const turn = (k, ...ways) => ways[ALL.indexOf(k) % ways.length]
const named = text => [...new Set([...text.matchAll(/\{(\w+)\}/g)].map(m => m[1]))]

const SAY = {
  kind(k) {
    const list = byDay(kin(k)), n = list.length, at = list.indexOf(k), me = change(k), others = list.filter(x => x !== k), kinds = KINDS[STOCKS[k].sector], all = `the ${COUNT[n]} ${kinds} here`, near = at ? list[at - 1] : list[1]
    if (n === 2) return `{${k}} is ${way(me)} today. {${near}}, the other of ${all}, is ${way(change(near))}.`
    if (me > 0 && others.every(x => change(x) < 0)) return `{${k}} is ${way(me)} today while the other ${COUNT[n - 1]} ${kinds} here are all down. {${near}} has slipped least, by ${pc(change(near))}.`
    if (!at) return `{${k}} ${me < 0 ? 'has fallen least' : 'is doing best'} of ${all} today, ${way(me)}. {${near}} is next, ${way(change(near))}.`
    if (at === n - 1) return `{${k}} has ${me < 0 ? 'fallen furthest' : 'risen least'} of ${all} today, ${way(me)}. {${near}} is next, ${way(change(near))}.`
    return `{${k}} is ${way(me)} today, ${PLACE[at + 1]} of ${all}. ${change(list[0]) < 0 ? `They are all down, {${list[0]}} least, by ${pc(change(list[0]))}, and {${list.at(-1)}} most, by ${pc(change(list.at(-1)))}.` : `{${list[0]}} leads, ${way(change(list[0]))}, and {${list.at(-1)}} is last, ${way(change(list.at(-1)))}.`}`
  },
  range(k) {
    const { high, low, candles } = book(k), p = price(k), at = (p - low) / (high - low), when = side => clock(candles.find(c => side === 'high' ? c.h === high : c.l === low).t)
    if (at < .12) return `{${k}} is ${p - low < .005 ? 'at' : `${coins(p - low)} above`} today’s low of ${usd(low)}. It opened at ${usd(candles[0].o)} and got as high as ${usd(high)}.`
    if (at > .88) return `{${k}} is ${high - p < .005 ? 'at' : `${coins(high - p)} below`} today’s high of ${usd(high)}. It opened at ${usd(candles[0].o)} and got as low as ${usd(low)}.`
    const where = at > .6 ? 'nearer the top' : at < .4 ? 'nearer the bottom' : 'about halfway'
    return k.charCodeAt(1) % 2 ? `{${k}} has moved between ${usd(low)} and ${usd(high)} today and is now ${where}.` : `Today’s low for {${k}} was ${usd(low)} at ${when('low')}, the high ${usd(high)} at ${when('high')}. It is now ${where}${where.endsWith('way') ? ' between the two' : ''}.`
  },
  year(k) { const { high, low } = range(k), from = year(k)[0].o, p = price(k); return `Over the past year {${k}} has gone from ${usd(from)} to ${usd(p)}, ${way((p / from - 1) * 100)}. It got as high as ${usd(high)} and as low as ${usd(low)}.` },
  results(k) {
    const q = last(facts(k)), r = q.revenue, e = q.eps, took = verdict(r.actual, r.avg, short), made = verdict(e.actual, e.avg, usd), loss = e.actual < 0
    if (ALL.indexOf(k) % 3 === 1) return `{${k}}’s revenue in ${q.name} was ${short(r.actual)}, ${took === 'Met' ? 'what was expected' : `against ${short(r.avg)} expected`}. Each share ${loss ? 'lost' : 'earned'} ${usd(Math.abs(e.actual))}, ${made === 'Met' ? `${took === 'Met' ? 'also ' : ''}as expected` : `against ${loss && e.avg < 0 ? 'a loss of ' : ''}${perShare(loss ? Math.abs(e.avg) : e.avg)} expected`}.`
    return `{${k}} took in ${short(r.actual)} in ${q.name}, ${took === 'Met' ? 'as expected' : `${took === 'Beat' ? 'more' : 'less'} than the ${short(r.avg)} expected`}. `
      + (loss ? `It lost ${usd(-e.actual)} a share, ${made === 'Met' ? 'also in line' : `${made === 'Beat' ? 'less' : 'more'} than the ${usd(-e.avg)} expected`}.` : `It earned ${usd(e.actual)} a share, ${made === 'Met' ? 'just what was expected' : `${made === 'Beat' ? 'ahead of' : 'short of'} the ${usd(e.avg)} expected`}.`)
      .replace('also in line', took === 'Met' ? 'also as expected' : 'as expected')
  },
  estimates(k) { const q = next(facts(k)), e = q.eps.avg; return `For ${q.name}, {${k}} is expected to take in ${short(q.revenue.avg)} and ${e < 0 ? 'lose' : 'earn'} ${usd(Math.abs(e))} a share. Revenue estimates run from ${short(q.revenue.low)} to ${short(q.revenue.high)}.` },
  target(k) {
    const { low, avg, high } = facts(k).target, by = (avg / price(k) - 1) * 100
    const from = `${Math.abs(by) < 1 ? 'almost the same as' : `${pc(by, 0)} ${by > 0 ? 'above' : 'below'}`} today’s price`
    return turn(k, `The average target for {${k}} is ${usd(avg)}, ${from}. The lowest is ${usd(low)} and the highest ${usd(high)}.`,
      `Price targets for {${k}} run from ${usd(low)} to ${usd(high)}. The average is ${usd(avg)}, ${from}.`,
      `Analysts’ guesses for {${k}} a year from now average ${usd(avg)}, ${from}. The lowest says ${usd(low)}, the highest ${usd(high)}.`)
  },
  ratings(k) { const r = facts(k).ratings, old = facts(k).was[0], n = x => x.strongBuy + x.buy + x.hold + x.sell + x.strongSell; const buy = r.strongBuy + r.buy, sell = r.sell + r.strongSell, then = old.strongBuy + old.buy, when = month(old.name)
    return turn(k, `Of ${n(r)} analyst ratings on {${k}}, ${buy} say buy, ${r.hold} neutral and ${sell} sell. In ${when} it was ${then} buys out of ${n(old)}.`,
      `{${k}} has ${buy} buy ratings from analysts, ${r.hold} neutral and ${sell} sell. In ${when} it had ${then} buy, ${old.hold} neutral and ${old.sell + old.strongSell} sell.`,
      `${buy} of ${n(r)} analysts rate {${k}} a buy, ${r.hold} neutral and ${sell} a sell. In ${when} ${then} of ${n(old)} rated it a buy.`)
  },
  dividend(k) {
    const d = facts(k).dividends, own = store.get().holdings[k] || 0; if (!d) return `{${k}} doesn’t pay a dividend.`
    if (own > 0) return `{${k}} pays its next dividend on ${day(d.next)}, ${usd(d.yearly / 4)} a share. On your ${shares(own)} that comes to ${usd(own * d.yearly / 4)}.`
    return turn(k, `{${k}} pays its next dividend on ${day(d.next)}, ${usd(d.yearly / 4)} a share. Over a year it pays ${pc(d.yield * 100)} of its price.`, `On ${day(d.next)} {${k}} pays ${usd(d.yearly / 4)} for each share. A year of dividends comes to ${usd(d.yearly)}, or ${pc(d.yield * 100)} of its price.`)
  },
  own(k) {
    const s = store.get(), me = holding(s, k), share = portfolio(s).pieces.find(x => x.id === k)?.share, up = me.gain
    if (me.shares > 1e-9) return `Your ${shares(me.shares)} of {${k}} ${few(me.shares) === '1' ? 'is' : 'are'} worth ${usd(me.value)}${me.cost ? up ? `, ${up > 0 ? 'up' : 'down'} ${usd(Math.abs(up))} on what you paid` : ', the same as you paid' : ''}. That is ${share ? share + '%' : 'under 1%'} of everything you have here.`
    const via = held(s).filter(fund).map(f => [f, facts(f).inside.find(x => x[0] === k)?.[1]]).filter(x => x[1]).sort((a, b) => b[1] - a[1])[0]
    return via ? `You don’t own {${k}} by itself, but it is ${via[1]}% of {${via[0]}}, which you do own.` : ''
  },
  size(k) {
    const list = byCap(fund(k) ? kin(k) : FIRMS), at = list.indexOf(k), cap = facts(k).cap, top = byCap(kin(k))[0], other = at ? list[at - 1] : list[1], times = facts(top).cap / cap
    if (fund(k)) return `{${k}} looks after ${short(cap)}, ${at ? `${at === list.length - 1 ? 'the least' : `${PLACE[at + 1]}`} of the ${COUNT[list.length]} funds here. {${other}} is ${at === 1 ? 'the biggest, with' : 'next up, with'}` : `the most of the ${COUNT[list.length]} funds here. {${other}} is next with`} ${short(facts(other).cap)}.`
    if (at < 10) return `All the shares of {${k}} together are worth ${short(cap)}. That makes it the ${at ? PLACE[at + 1] + '-' : ''}biggest company here, ${at ? 'after' : 'ahead of'} {${other}} at ${short(facts(other).cap)}.`
    return top === k ? `All the shares of {${k}} together are worth ${short(cap)}, the most of the ${COUNT[kin(k).length]} ${KINDS[STOCKS[k].sector]} here.` : `All the shares of {${k}} together are worth ${short(cap)}. {${top}} is worth ${times < 10 ? times.toFixed(1) : Math.round(times).toLocaleString()} times as much.`
  },
  pe(k) {
    const pays = pe(k)
    return pays ? `At ${usd(price(k))} a share, you pay ${usd(pays)} for every $1 {${k}} earned over the last year. That is a P/E of ${ratio(pays)}.` : `{${k}} lost ${usd(-lately(k))} a share over its last four quarters, so it has no P/E.`
  },
  inside(k) {
    const list = facts(k).inside; if (!list.length) return `{${k}} holds gold bars in vaults, not companies. Its price follows gold.`
    return `{${list[0][0]}}, {${list[1][0]}} and {${list[2][0]}} make up ${sum(list.slice(0, 3), x => x[1]).toFixed(1)}% of what {${k}} holds.`
  },
  parts(k) {
    const list = byDay(facts(k).inside.map(x => x[0])); if (!list.length) return ''
    const up = list.filter(x => change(x) > 0).length, best = list[0], worst = list.at(-1), n = COUNT[list.length]
    return `${up === list.length ? `All ${n}` : up ? COUNT[up].replace(/^./, c => c.toUpperCase()) : 'None'} of the ${up === list.length ? '' : n + ' '}{${k}} companies here ${up < 2 ? 'is' : 'are'} up today. {${best}} has done best, ${way(change(best))}, and {${worst}} worst, ${way(change(worst))}.`
  },
  fee(k) {
    if (!fund(k)) return `Buying or selling {${k}} here has no fee.`
    const fee = facts(k).fee, low = kin(k).filter(x => x !== k).sort((a, b) => facts(a).fee - facts(b).fee)[0], than = facts(low).fee, cost = x => usd(x * 10)
    return `{${k}} charges ${cost(fee)} a year for every $1,000 you keep in it. ` + (than < fee ? `The cheapest fund here is {${low}}, at ${cost(than)}.` : than === fee ? `No fund here charges less, and {${low}} charges the same.` : `No fund here charges less.`)
  },
}

const WHEN = { results: k => last(facts(k)).name, dividend: k => { const n = Math.round((facts(k).dividends?.next - new Date().setHours(0, 0, 0, 0)) / 864e5); return !n ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days` }, pe: () => 'Last four quarters', fee: () => 'Every year', year: () => 'Past year', ratings: k => month(facts(k).was.at(-1).name) }
function choose(k) {
  const f = facts(k), list = byDay(kin(k)), at = list.indexOf(k), b = book(k), spot = (price(k) - b.low) / (b.high - b.low), own = store.get().holdings[k] > 1e-9
  const worth = { kind: 3 + (!at || at === list.length - 1 ? 2 : 0), own: own ? 4 : 2.6, range: 2 + (spot < .12 || spot > .88 ? 2.5 : 0), dividend: f.dividends ? 1.8 + Math.min(f.dividends.yield * 40, 2) : 0, size: 1.4 + (byCap(FIRMS).indexOf(k) < 3 && !f.fund ? 1.3 : 0),
    ...f.fund ? { inside: 3.6, parts: 3.1, fee: 2.5, year: 1.6 } : { results: 3.5 + (verdict(last(f).revenue.actual, last(f).revenue.avg, short) === verdict(last(f).eps.actual, last(f).eps.avg, usd) ? 1 : 0), target: 2.5 + Math.min(Math.abs(f.target.avg / price(k) - 1) * 4, 1.5), pe: !f.pe ? 3 : f.pe > 100 || f.pe < 12 ? 2.8 : 1, ratings: 1.5 } }
  return Object.keys(worth).filter(x => worth[x] && SAY[x](k)).sort((a, b) => worth[b] - worth[a]).slice(0, 6)
}
const story = (what, k) => { const text = SAY[what](k); return `<article data-k="${what}"><i class="d-logos" aria-hidden="true">${named(text).slice(0, 4).map(mark).join('')}</i><p>${fill(text)}</p><small>${WHEN[what]?.(k) || 'Today'}</small></article>` }

let moments = {}
function live(k) {
  const b = book(k); if (moments[k]?.b === b) return moments[k]
  const c = b.candles, done = c.slice(0, -1), most = f => done.reduce((a, x, i) => f(x) > f(done[a]) ? i : a, 0), start = c[0].o, list = []
  const add = (i, words, p = c[i].c, note = usd(p)) => list.push({ i, at: clock(c[i].t), words, p, note })
  add(0, 'Opened', start)
  add(c.findIndex(x => x.h === b.high), 'High of the day', b.high); add(c.findIndex(x => x.l === b.low), 'Low of the day', b.low)
  const sharp = most(x => Math.abs(x.c - x.o)), by = c[sharp].c - c[sharp].o; add(sharp, `Sharpest five minutes`, c[sharp].c, `${plus(by)}, to ${usd(c[sharp].c)}`)
  const busy = most(x => x.v); add(busy, 'Busiest five minutes', c[busy].c, `${c[busy].v.toFixed(2)}M shares`)
  const cross = done.findLastIndex((x, i) => i && (x.c > start) !== (done[i - 1].c > start)); if (cross > 0) add(cross, `Went ${done[cross].c > start ? 'above' : 'below'} its opening price`)
  return moments[k] = { b, was: price(k), list: list.map((x, n) => [x, n]).sort(([a, m], [z, n]) => z.i - a.i || n - m).map(x => x[0]) }
}
function watch(k) {
  const m = live(k), { b, was } = m, p = price(k), now = b.tape[0].t, start = b.candles[0].o; m.was = p; if (p === was) return
  const said = [], pct = x => (x / start - 1) * 100
  if ((p > start) !== (was > start)) said.push(['open', `Went ${p > start ? 'above' : 'below'} its opening price`])
  if (p >= b.high) said.push(['high', 'Back at the day’s high']); if (p <= b.low) said.push(['low', 'Back at the day’s low'])
  const whole = Math.trunc(pct(p)), before = Math.trunc(pct(was)); if (whole !== before) { const n = Math.abs(whole) > Math.abs(before) ? whole : before; said.push([`${n}%`, Math.abs(whole) > Math.abs(before) ? `Now more than ${Math.abs(n)}% ${n < 0 ? 'down' : 'up'}` : `Back to less than ${Math.abs(n)}% ${n < 0 ? 'down' : 'up'}`]) }
  let fresh = false
  m.beat = (m.beat || 0) + 1
  for (const [id, words] of said) { if (m[id] && m.beat - m[id] < 32) continue; m[id] = m.beat; m.list.unshift({ i: b.candles.length - 1, at: now, words, p, note: usd(p), fresh: true }); fresh = true }
  if (m.list.length > 40) m.list.length = 40
  return fresh
}
const spark = k => { const { candles: c, high, low } = book(k); return 'M' + c.map((x, i) => `${(i / (c.length - 1) * 100).toFixed(1)} ${((high - x.c) / (high - low) * 20 + 2).toFixed(1)}`).join('L') }
function moment(k, x, d) {
  const { candles: c, high, low } = book(k)
  return `<li><time>${x.at.slice(0, 5)}</time><p>${x.words}<b>${x.note}</b></p><span aria-hidden="true"><svg viewBox="0 0 100 24" preserveAspectRatio="none"><path d="${d}"/></svg><i style="left:${x.i / (c.length - 1) * 100}%;top:${((high - Math.min(high, Math.max(low, x.p))) / (high - low) * 20 + 2) / 24 * 100}%"></i></span></li>`
}

const chip = v => `<span class="chip ${v === 'Beat' ? 'up' : v === 'Missed' ? 'down' : ''}">${v}</span>`
function against(label, x, say) {
  const lo = Math.min(x.low, x.actual), hi = Math.max(x.high, x.actual), at = n => ((n - lo) / (hi - lo || 1) * 100).toFixed(1) + '%'
  return `<tr><th scope="row">${label}</th><td>${say(x.actual)}</td><td>${say(x.avg)} expected</td><td aria-hidden="true"><i style="--lo:${at(x.low)};--hi:${at(x.high)};--avg:${at(x.avg)};--got:${at(x.actual)}"></i></td><td>${chip(verdict(x.actual, x.avg, say))}</td></tr>`
}
const quarter = (q, head) => `<section>${head}<table class="num"><tbody>${against('Revenue', q.revenue, short)}${against('EPS', q.eps, perShare)}</tbody></table></section>`
function results(k) {
  const f = facts(k); if (!f.fund) return f.quarters.filter(q => q.past).reverse().map(q => quarter(q, `<h4>${q.name}</h4>`)).join('')
  if (!f.inside.length) return story('inside', k) + story('year', k)
  return f.inside.map(([x, part]) => { const q = last(facts(x)); return quarter(q, `<h4><button type="button" data-pick="${x}">${mark(x)}${name(x)}</button><small>${part}% of ${k}</small><em>${q.name}</em></h4>`) }).join('')
}

const gauge = (id, title) => `<figure class="d-gauge" data-g="${id}" role="img"><figcaption>${title}<b class="num"></b></figcaption><div><i></i><u></u></div><p class="num"><span></span><span></span></p></figure>`
function bars(k) {
  const list = byDay(kin(k)), all = list.map(change), top = Math.max(0, ...all), low = Math.min(0, ...all), span = top - low || 1, y = n => (top - n) / span * 100
  return `<h4>${KINDS[STOCKS[k].sector].replace(/^./, c => c.toUpperCase())} today</h4><div class="d-bars" style="--zero:${y(0)}%;--n:${list.length}">${list.map((x, i) => { const n = all[i], me = x === k, tag = me ? 'div' : 'button'
    return `<${tag} ${me ? 'class="on"' : `type="button" data-pick="${x}"`} aria-label="${name(x)}, ${way(n)}"${me ? ' role="img"' : ''}><span><i class="${n < 0 ? 'under' : ''}" style="top:${y(Math.max(0, n))}%;height:${Math.abs(n) / span * 100}%"></i><b class="num ${n < 0 ? 'fell' : 'rose'}" style="top:${y(n)}%">${signed(n)}</b></span>${mark(x)}<small>${x}</small></${tag}>` }).join('')}</div>`
}

const WORDS = {
  'limit order': [/limit( order| price)?s?/, () => 'A limit order only goes through at your price or better. If the price never gets there, nothing is bought or sold.'],
  'market order': [/market orders?/, () => 'A market order goes through right away at the current price.'],
  'time in force': [/time.in.force|\bgtc\b|\bioc\b|\bfok\b|day order|good (un)?till? cancel+ed|immediate or cancel|fill or kill/, () => 'Time in force is how long an order may wait. Day cancels at the end of the day. GTC waits until you cancel it. IOC fills what it can now and cancels the rest. FOK fills all of it now or cancels.'],
  dividend: [/dividends?( yield)?|yield/, k => 'A dividend is cash a company pays its shareholders, usually every three months. The yield is a year of dividends as a percent of the price.' + (facts(k).dividends ? ` {${k}}’s is ${pc(facts(k).dividends.yield * 100)}.` : '')],
  'P/E': [/p ?\/? ?e( ratio)?|price.to.earnings( ratio)?/, k => 'P/E is the price of a share divided by what the company earned per share over a year. It is what you pay for $1 of yearly profit.' + (pe(k) ? ` {${k}}’s is ${ratio(pe(k))}.` : '')],
  'market cap': [/(market )?cap(itali[sz]ation)?/, k => `Market cap is the price of one share times all the shares there are: what the whole company is worth.${fund(k) ? '' : ` {${k}}’s is ${short(facts(k).cap)}.`}`],
  EPS: [/\beps\b|earnings per share/, k => `EPS means earnings per share: the profit divided by the number of shares.${fund(k) ? '' : ` {${k}}’s was ${perShare(last(facts(k)).eps.actual)} in ${last(facts(k)).name}.`}`],
  EBITDA: [/ebitda/, () => 'EBITDA is profit before interest, tax and the wear and tear on what a company owns. It shows what the day-to-day business makes.'],
  revenue: [/revenues?|sales|turnover/, k => `Revenue is all the money customers paid, before any costs.${fund(k) ? '' : ` {${k}} took in ${short(last(facts(k)).revenue.actual)} in ${last(facts(k)).name}.`}`],
  profit: [/(net )?(profits?|income)|earnings/, () => 'Profit is what is left of revenue after all the costs. Net income and earnings mean the same thing.'],
  spread: [/(bid.ask )?spread/, () => 'The spread is the gap between the highest price a buyer offers and the lowest a seller takes. A small gap makes trading cheaper.'],
  'bid and ask': [/bid( and ask)?|ask( price)?/, () => 'The bid is the most a buyer will pay right now. The ask is the least a seller will take.'],
  volume: [/(trading )?volume/, k => `Volume is how many shares changed hands today. For {${k}} it is ${volume(k).toFixed(1)}M.`],
  'fractional share': [/fraction(al)?( shares?)?/, () => 'A fractional share is a piece of one share, so you can buy $5 of a stock that costs $300.'],
  share: [/shares?|stocks?|equit(y|ies)/, () => 'A share is a small piece of a company. Own one and you own that piece: its price goes up and down, and some pay you a dividend.'],
  fund: [/(index )?funds?|etfs?/, () => 'A fund holds many stocks at once, so one share gives you a little of each. An ETF is a fund you buy and sell like a stock.'],
  index: [/ind(ex|exes|ices)/, () => 'An index is a list of stocks followed as one number, like the S&amp;P 500. A fund can hold the whole list.'],
  'price target': [/((average |analyst |price )*targets?|target price)/, k => `A price target is where an analyst thinks the price will be in about a year. It is a guess.${fund(k) ? '' : ` The average for {${k}} is ${usd(facts(k).target.avg)}.`}`],
  neutral: [/(strong )?(buy|sell|hold|neutral) ratings?|(?<=(does|do|is) (a )?(strong )?)(buy|sell|hold)(?= mean)|neutral/, () => 'Those are analysts’ ratings. Buy means they expect a stock to do well, sell means they expect it to do badly, and neutral is in between. It is an opinion.'],
  'analyst rating': [/(analyst )?ratings?|analysts?/, () => 'An analyst studies companies for a living and rates a stock buy, neutral or sell. It is an opinion.'],
  estimate: [/estimates?|expectations?/, () => 'An estimate is what analysts expect a company to report. Beating it means the real number was higher.'],
  beat: [/beat|miss(ed)?/, () => 'A company beats when its results are higher than analysts expected, and misses when they are lower.'],
  candle: [/candle(stick)?s?/, () => 'A candle is one stretch of time on the chart. The thick part runs from the first price to the last, the thin lines reach the highest and lowest. Green went up, red went down.'],
  'buying power': [/buying power/, () => `Buying power is the money you can trade with right now. Yours is ${usd(store.get().cash)}.`],
  'average cost': [/(average|avg)( cost| price)?|cost basis/, () => 'Average cost is what you paid per share across all your buys. Above it you have a gain.'],
  gain: [/(unreali[sz]ed )?(gains?|p ?& ?l|p\/l|loss(es)?)|unreali[sz]ed/, () => 'A gain is what your shares are worth now minus what you paid. It is only final once you sell.'],
  portfolio: [/portfolio|holdings?|positions?/, () => 'Your portfolio is everything you own. One stock in it is a position, or a holding.'],
  diversify: [/diversif\w+/, () => 'Diversifying is spreading money over different stocks, so one bad one hurts less.'],
  volatility: [/volatil\w+/, () => 'Volatility is how much a price jumps around. More of it means bigger moves both ways.'],
  '52 week high': [/(52|fifty.two).week (high|low|range)s?/, k => `The highest and lowest price of the past year. For {${k}}: ${usd(range(k).high)} and ${usd(range(k).low)}.`],
  'short selling': [/short(ing| selling| a stock)?/, () => 'Short selling is borrowing shares, selling them and hoping to buy them back cheaper. If the price rises, you lose.'],
  margin: [/margin/, () => 'Trading on margin is trading with borrowed money. It makes gains and losses bigger. On a company’s results, margin is the part of revenue it keeps.'],
  'stop order': [/stop( |-)?(loss|order|limit)?/, () => 'A stop order sells once the price drops to a level you set.'],
  fee: [/fees?|expense ratio/, k => fund(k) ? 'A fund’s fee, or expense ratio, is what it takes each year to run itself. ' + SAY.fee(k) : 'A fee is what a trade costs on top of the price. Here it is $0.00.'],
  USDC: [/usdc|stablecoins?/, () => 'USDC is a digital token meant to stay at one dollar. Move it into dollars before you trade stocks.'],
  'bull market': [/(bull|bear)(ish)?( market)?/, () => 'Bull means prices are rising, bear means they are falling.'],
  sector: [/sectors?|industry/, k => `A sector is a group of companies in the same line of work. Here {${k}} sits with ${and(kin(k).filter(x => x !== k).slice(0, 4).map(x => `{${x}}`))}.`],
  quarter: [/quarters?|q[1-4]/, () => 'A quarter is three months of a company’s year. Q1 is January to March. Companies report after each one.'],
  liquidity: [/liquid(ity)?/, () => 'A liquid stock is one that is easy to buy or sell quickly without moving its price.'],
  split: [/(stock |share )?splits?/, () => 'A split cuts each share into more, cheaper ones. What you own is worth the same.'],
  IPO: [/ipos?/, () => 'An IPO is the first time a company sells its shares to the public.'],
}
const ALSO = { GOOG: ['alphabet', 'googl', 'youtube'], META: ['facebook', 'instagram', 'whatsapp'], SPCX: ['space x', 'starlink'], SPY: ['s&p', 's & p', 's and p', 'sp500', 'spx', 'spdr'], QQQ: ['nasdaq'], VTI: ['total market', 'whole market'], GLD: ['gold'], SCHD: ['schwab'], VOO: ['vanguard'], JPM: ['jp morgan', 'j.p. morgan', 'jpmorgan', 'chase'], KO: ['coke', 'cocacola', 'coca cola'], PEP: ['pepsi'], MCD: ['mcdonalds', 'mcdonald', 'maccas'], MSTR: ['microstrategy'], LLY: ['lilly', 'eli lily'], DAL: ['delta air'], TSM: ['taiwan semi'], XYZ: ['cash app'], XOM: ['exxon', 'exxonmobil'], CAT: ['caterpiller'], NEE: ['nextera'], HOOD: ['robin hood'], AMZN: ['amzon', 'aws'], WMT: ['wal-mart'], DIS: ['walt disney'] }
const EVERYDAY = { target: 'TGT', block: 'XYZ', circle: 'CRCL', strategy: 'MSTR', square: 'XYZ', coin: 'COIN', hood: 'HOOD', spot: 'SPOT', cat: 'CAT', ko: 'KO', ba: 'BA', dal: 'DAL', nee: 'NEE' }, SHORT = ['V', 'F', 'KO', 'BA', 'CAT', 'COST', 'SPOT', 'COIN', 'DIS', 'HOOD', 'NEE', 'DAL']
const NAMES = ALL.flatMap(k => [[STOCKS[k].name.toLowerCase().replace(/ \(.*/, ''), k], ...(ALSO[k] || []).map(n => [n, k]), ...SHORT.includes(k) ? [] : [[k.toLowerCase(), k]]]).filter(([n]) => !(n in EVERYDAY)).sort((a, b) => b[0].length - a[0].length)
const GROUPS = { Tech: /\btech\b/, Chips: /\bchips?\b|semiconductor/, Money: /\bfinanc\w+|\bbanks?\b/, Shopping: /\bshopping|\bretail/, Food: /\bfood\b|\bdrinks?\b/, Play: /entertainment|streaming/, Health: /\bhealth|pharma/, Travel: /\btravel\b|airline/, Cars: /\bcars?\b/, Energy: /\benergy\b/, Industry: /industrial/, Crypto: /\bcrypto\b/ }
const ELSEWHERE = /\b(bitcoin|btc|ethereum|ether|eth|crypto|solana|dogecoin|doge|toyota|honda|bmw|volkswagen|ferrari|lucid|nio|gamestop|gme|amc|berkshire|samsung|sony|nintendo|alibaba|adobe|oracle|salesforce|paypal|ibm|cisco|qualcomm|broadcom|micron|arm|shopify|snowflake|snap|snapchat|pinterest|twitter|tiktok|openai|anthropic|stripe|lyft|doordash|chipotle|adidas|lululemon|ikea|costa|chevron|shell|bp|johnson|moderna|merck|novo|unitedhealth|mastercard|amex|goldman|citi|citigroup|verizon|comcast|at&t|silver|oil|copper|bonds?|treasur(y|ies)|euros?|yen|pounds?|forex)\b/
const COMMON = new Set('apply space until table label where there their other after about which money total delta spread state order share price stock today strange'.split(' '))
const esc = x => x.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&')
const close = (a, b) => {
  if (Math.abs(a.length - b.length) > 1 || a === b) return a === b
  let i = 0; while (a[i] === b[i]) i++
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)
}
function stocksIn(raw) {
  let q = ` ${raw} `, found = []; const lower = raw === raw.toLowerCase() || raw === raw.toUpperCase() && raw.length > 5, take = (re, k) => { q = q.replace(re, (m, ...r) => { const at = r.find(x => typeof x === 'number'); found.push([at, k]); return ' '.repeat(Math.max(1, m.length - 2)) + '§ ' }) }
  const alone = raw.toLowerCase().replace(/\b(and|or|what about|how about|about|for|the|ok|okay|then|now|also)\b|[^a-z ]/g, ' ').trim()
  for (const k of ALL) { const own = SHORT.includes(k); take(new RegExp(`(?<=\\s|\\()\\$${k}(?![\\w])`, 'gi'), k); if (own && (!lower || alone === k.toLowerCase())) take(new RegExp(`(?<![\\w$])${k}(?![\\w])`, alone === k.toLowerCase() ? 'gi' : 'g'), k); if (own) take(new RegExp(`^ ${k}(?=( \\w+)?\\W*$)`, 'i'), k) }
  for (const [n, k] of NAMES) take(new RegExp(`(?<![\\w$])${esc(n)}(’s|'s|s)?(?![\\w])`, 'gi'), k)
  take(/(?<![\w$])target(’s|'s)(?!\w)/gi, 'TGT')
  if (!/target price|targets\b|(price|analyst|average|mean|median|highest|lowest|high|low|the|a|its|their|§) +target/i.test(q)) take(/(?<=\b(how is|how’s|how's|hows|is|about|and|own|vs\.?|versus|than|with|of|for|does|did|has|have|my|compare) )target(’s|'s)?\b|(?<=\w[^.?!]* )Target(’s|'s)?\b|TGT/gi, 'TGT')
  take(/(?<=\btarget\b.* (for|of|at|on) )target(’s|'s)?\b/gi, 'TGT')
  for (const [n, k] of Object.entries(EVERYDAY).slice(1)) take(new RegExp(`(?<=\\b(how is|how’s|how's|hows|about|and|or|on|of|for|in|own|vs\\.?|versus|than|with|does|did|compare) )${n}(’s|'s)?\\b|(?<=\\w[^.?!]* )${n.replace(/^./, c => c.toUpperCase())}(’s|'s)?\\b`, 'g'), k)
  if (alone === 'target' && /and|about/i.test(raw)) take(/target/gi, 'TGT')
  if (!found.length) for (const w of raw.toLowerCase().match(/[a-z]{5,}/g) || []) { const hit = !COMMON.has(w) && NAMES.find(([n]) => n.length > 4 && !/[^a-z]/.test(n) && close(w, n)); if (hit) take(new RegExp(w, 'i'), hit[1]) }
  return [[...new Set(found.sort((a, b) => a[0] - b[0]).map(x => x[1]))], q.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, ' ').trim()]
}
const table = rows => `<table class="num"><tbody>${rows.map(([head, ...cells]) => `<tr><th scope="row">${head}</th>${cells.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`
const tint = n => `<span class="${n < 0 ? 'fell' : 'rose'}">${signed(n)}</span>`
const owned = list => table(list.map(x => [`{${x.k}}`, usd(x.value), x.cost ? tint(x.by) : '–', x.cost ? plus(x.gain) : '–']))
const COLUMNS = [['Price', k => usd(price(k))], ['Today', k => tint(change(k))], ['Cap', k => short(facts(k).cap)], ['P/E', k => fund(k) ? '–' : pe(k) ? ratio(pe(k)) : 'Loss'], ['Dividend', k => facts(k).dividends ? pc(facts(k).dividends.yield * 100) : 'None'], ['Target', k => fund(k) ? '–' : usd(facts(k).target.avg)]]
const compare = list => table([['', ...list.map(k => `{${k}}`)], ...COLUMNS.filter(([n]) => !/P\/E|Target/.test(n) || !list.every(fund)).map(([n, f]) => [n, ...list.map(f)])])
const now = k => `{${k}} is at ${usd(price(k))}, ${way(change(k))} today.`
const lean = k => { const { target: { avg }, ratings: r } = facts(k), by = (avg / price(k) - 1) * 100, buy = r.strongBuy + r.buy, sell = r.sell + r.strongSell; return `The average target is ${usd(avg)}, ${Math.abs(by) < 1 ? 'almost the same as' : `${pc(by, 0)} ${by > 0 ? 'above' : 'below'}`} that. Of ${buy + r.hold + sell} analyst ratings, ${buy} say buy, ${r.hold} neutral and ${sell} sell.` }
const NOFUND = { results: 'results', estimates: 'estimates', ratings: 'analyst ratings', target: 'price targets', pe: 'a P/E of its own', eps: 'EPS', revenue: 'revenue', profit: 'profit' }

const ABOUT = {
  target: [/target/, SAY.target], ratings: [/\brat(ing|ings|e|ed)\b|analysts?|wall street|buy ratings/, SAY.ratings],
  estimates: [/estimat|expect|next quarter|guidance/, SAY.estimates],
  eps: [/\beps\b|(earnings|earn|earned|profit) (per|a|each) share/, k => { const q = last(facts(k)); return `{${k}}’s EPS was ${perShare(q.eps.actual)} in ${q.name}, against ${perShare(q.eps.avg)} expected.` }],
  revenue: [/revenue|\bsales\b|turnover|(take|took|bring|brought) in/, (k, asked) => { const f = facts(k), q = last(f), y = f.years.find(x => asked.includes(x.year)) || f.years.at(-1); return asked.includes(y.year) ? `{${k}} took in ${short(y.revenue)} in ${y.year}.` : `{${k}} took in ${short(q.revenue.actual)} in ${q.name}, against ${short(q.revenue.avg)} expected. In the whole of ${y.year} it was ${short(y.revenue)}.` }],
  profit: [/profit|net income|(make|makes|making|made|lose|loses|losing|lost|earn|earns) (any |much |a lot of )?money|in the red|ebitda|\bearns?\b|how much (does|did|do) .*\b(make|lose|earn)\b/, (k, asked) => { const f = facts(k), y = f.years.find(x => asked.includes(x.year)) || f.years.at(-1), e = lately(k); if (asked.includes(y.year)) return `{${k}} ${y.income < 0 ? 'lost' : 'made'} ${short(Math.abs(y.income))} in ${y.year} on revenue of ${short(y.revenue)}.`; return `{${k}} ${y.income < 0 ? 'lost' : 'made'} ${short(Math.abs(y.income))} in ${y.year} on revenue of ${short(y.revenue)}. Over the last four quarters it ${e < 0 ? 'lost' : 'earned'} ${usd(Math.abs(e))} a share.` }],
  results: [/results?|last quarter|\bbeat|\bmiss(ed)?\b|earnings|report(ed|s)?\b|quarter/, k => { const all = facts(k).quarters.filter(q => q.past), n = all.filter(q => verdict(q.eps.actual, q.eps.avg, usd) === 'Beat').length; return `${SAY.results(k)} It has beaten on EPS in ${n || 'none'} of the last ${all.length} quarters.` }],
  dividend: [/dividend|yield|pay ?outs?|pay(s|ing)? (me|out|shareholders)/, SAY.dividend],
  pe: [/\bp ?\/? ?e\b|price.to.earnings|\b(expensive|cheap|pricey)\b|multiple/, SAY.pe],
  size: [/market.?cap|\bcap\b|how (big|large)|\bsize\b|biggest|\bvalued\b|valuation|company worth|how much money (is|does).*(in|hold)/, SAY.size],
  year: [/\b(this|past|last|over the|over a|in a|one) year\b|52|fifty.two|12 months|twelve months|year.*(high|low|range)|(high|low).*year|long run/, SAY.year],
  range: [/\b(high|low|highest|lowest|range|open|opened|opening)\b/, k => { const { high, low, candles } = book(k); return `{${k}} opened at ${usd(candles[0].o)} today. It has been as low as ${usd(low)} and as high as ${usd(high)}, and is at ${usd(price(k))} now.` }],
  fee: [/\bfees?\b|expense|\bcharges?\b|commission|cost(s)? .*\b(a|per|each) year|to (own|keep|hold)/, SAY.fee],
  inside: [/inside|what('s| is) in\b|made (up )?of|contain|does § (hold|own|have)|§ holds?|holdings (in|of) §|companies in/, k => fund(k) ? SAY.inside(k) + (facts(k).inside.length ? table(facts(k).inside.slice(0, 6).map(([x, n]) => [`{${x}}`, n + '%'])) : '') : SAY.about(k)],
  volume: [/volume|changed hands|shares traded|how busy/, k => `${volume(k).toFixed(1)}M shares of {${k}} have changed hands today. The busiest five minutes began at ${live(k).list.find(x => x.words.startsWith('Busiest')).at}.`],
  kind: [/others?|similar|peers?|rivals?|competit(ors?|ion)|same (kind|sector)|against the rest/, SAY.kind],
  today: [/today|doing|moved?\b|moving|\bup\b|\bdown\b|chang|perform|ris(e|ing)|rose|fall|fell|drop|jump|going on|happening|how('s| is| are| has)/, k => fund(k) && facts(k).inside.length ? `${now(k)} ${SAY.parts(k)}` : `${now(k)} The low was ${usd(book(k).low)} and the high ${usd(book(k).high)}.`],
  price: [/\bprices?\b|trading at|worth|cost|how much|quote|share price|\bat now\b/, now],
  about: [/what does|what do they|who (is|are)|tell me|about|describe|explain|what('s| is| are)|overview|info/, k => SAY.about(k)],
}
SAY.about = k => `${STOCKS[k].about.replace(/^(\w+)/, (w) => `{${k}}: ${w}`)} ${now(k).replace(`{${k}}`, 'It')}`
const CANT = 'I can’t tell you what to buy or sell, or what a price will do next.'
const ADVICE = [/how (risky|safe|good|bad)/, /should (i|we|my|someone|anyone|you)\b(?!.*\b(expect|see|get)\b.*(dividend|result))/, /\b(good|great|bad|right|smart|safe|best|better|worst|risky|wise) (time |idea |moment )?(to )?(buy|sell|invest|investments?|bet|pick|hold)\b/, /worth (buying|it|selling|holding|investing|having)/, /(what|which|where).*\b(to|should|shall|would you|do i|can i) (buy|sell|invest|pick|put)\b/, /recommend|advi[cs]e|suggest a|your (pick|favou?rite|opinion)|would you|do you (think|like|believe)/, /under.?valued|over.?valued|over.?priced|under.?priced/, /predict|forecast|tomorrow|going to|gonna|(about|likely|ready|set) to (go|rise|fall|crash|drop|jump)|in the future|to the moon|keep (rising|falling|going|climbing|dropping)|\bnext (week|month|year)\b|by (the end|christmas|summer)|in (five|ten|\d+) years/, /\b(will|could|might|can|does|’ll|'ll)\b.*\b(go|rise|fall|crash|drop|reach|hit|double|triple|recover|climb|grow|jump|bounce|moon|happen|win|beat|be worth|make me|keep)\b/, /\bbuy or sell\b|\bsell or (hold|keep|buy)\b|\bhold or sell\b|\b(is|are|was) (it|§|they|this|that|these) .*\b(a |an )?(buy|sell|hold|safe|risky|good|bad|smart)\b/, /^(buy|sell|dump|short) (it|§|now|this|all|everything)?\W*$/, /pick (me |a |one|some)|get rich|(make|earn) (me )?(a lot|lots|quick|fast|easy)|which (is|one is|one's|stock is) (better|best|safer)|(is|are) § better|better (stock|company|choice|one)/, /best stocks?$|stocks? to (buy|own|watch|get)|when (to|should|do i|can i) (buy|sell)/]

export function answer(raw, ctx) {
  const s = store.get(), [list, q] = stocksIn(raw), has = re => re.test(q), say = (text, topics = [], about = list.length ? list : ctx.about) => ({ html: text.split(/\n|(?=<table)/).map(x => x.startsWith('<table') ? fill(x, 'all') : `<p>${fill(x, true)}</p>`).join(''), about, topics })
  const k = list[0] || ctx.about[0], my = has(/\b(my|mine|i|i'm|i've|me)\b/), all = mine(s)
  const meaning = has(/\bmean(s|ing)?\b|\bdefin|\bexplain\b|what('s| is| are) (an? )|understand|how (do|does) .* work|stand for|difference between|\bwhats an?\b/), term = () => Object.entries(WORDS).map(([w, [re, f]]) => { const m = q.match(new RegExp(`(?<![\\w])(${re.source})(?![\\w])`)); return m && [m[0].length, m.index, f, w] }).filter(Boolean).sort((a, b) => b[0] - a[0])
  const group = Object.keys(GROUPS).find(g => GROUPS[g].test(q)) && has(/stocks?|compan|makers?|banks|sector|airlines|retailers/) ? Object.keys(GROUPS).find(g => GROUPS[g].test(q)) : ''
  const strange = !group && !list.length && (q.match(ELSEWHERE)?.[0] || raw.match(/\$([a-z]{1,5})\b/i)?.[0] || raw.match(/(?<=\b(?:about|and|does|is|of|in|for|with|vs|than|own|on) )(?!Rose|Petal|USDC|EPS|EBITDA|ETF|GTC|FOK|IOC|IPO|US|USD|January|February|March|April|May|June|July|August|September|October|November|December|Q[1-4]|P\b|Day\b|I\b)[A-Z][\w&]+/)?.[0])


  if (!/[a-z0-9]/i.test(raw)) return say('Ask me about a stock, or about what you own.')
  if (has(/^(hi|hey|hello|yo|hiya|good (morning|evening|afternoon)|sup)( rose| there)?\W*$/)) return say(`Hello. Ask me about {${k}}, or about what you own.`)
  if (has(/^(thanks?|thank you|thx|ta|cheers|great|cool|nice|ok|okay|got it|perfect|good)( you| rose| a lot| so much| very much)*\W*$/)) return say('You’re welcome.', ctx.topics)
  if (has(/^(bye|goodbye|see you)\W*$/)) return say('Goodbye.')
  if (has(/are you (an? )?(ai|real|human|robot|bot|person|alive|live|chat ?gpt|claude|model)|who are you|what are you|your name|who made you/)) return say('I’m Rose. In this rehearsal my answers are written ahead and filled in with sample numbers. There is no live AI behind them.')
  if (has(/(is|are) (this|these|the|it|that|your|any).*(real|live|sample|fake|true|made up|accurate|up to date)|real (data|price|money|number|news)|where.*(data|numbers|prices).*from/)) return say('Every price, result and rating here is a sample, and the money is test money. None of it is live.')
  if (has(/\b(money|cash|dollars|balance|usdc|wallet|account|shares|stocks|deposits?|transfers?|trades?|orders?)\b.*\b(real\b(?! estate)|fake|pretend|simulated|for real)|\b(real|fake|pretend|play|test) (money|cash|dollars|usdc)\b|\b(this|it) (all )?(for )?(real|fake|pretend)\b/)) return say('No, none of it is real. This is a rehearsal with test money and sample prices.')
  if (has(/\b(set|put|setting) (it )?aside\b|\bon hold\b|\bheld (back|up)\b/)) { const l = asides(s); return say(l.length ? `You have ${usd(tied(s))} set aside.\n${l.map(heldFor).join('\n')}` : 'Nothing is set aside.', ['orders']) }
  { const placed = s.orders.filter(o => !list.length || list.includes(o.symbol)).sort((a, b) => (a.at || 0) - (b.at || 0)), of = list.length ? ` for {${list[0]}}` : ''
    if (has(/turn(ed|ing)? (me |it |my order )?down|\brefus|\breject|\b(order|buy|sale)\b.*\bfail/)) { const o = placed.filter(o => o.state === 'refused').at(-1); return say(o ? `Your order to ${o.side === 'sell' ? 'sell' : 'buy'} ${what(o)} was turned down, ${refusal(o)}` : `None of your orders${of} has been turned down.`, ['orders']) }
    if (has(/\b(go|went|gone|get|got|going) through\b|\bdid (it|my (order|buy|sale|trade)) (work|fill|happen)|\b(is|has|was) my (last )?(order|buy|sale|trade) (been )?(done|filled|finished|complete)/)) return say(placed.length ? went(placed.at(-1)) : `You haven’t placed an order${of} yet.`, ['orders']) }
  if (has(/what can (you|i) (do|ask|help)|^help\W*$|how can you help|can you help( me)?\W*$|what do you know/)) return say('Prices, results, analyst ratings, dividends, your own shares and orders, and what trading words mean. I can also put two stocks side by side.')
  if (has(/\b(ceo|founder|founded|headquarters?|employees|president|boss|website|phone|address)\b|who (runs|owns|started|founded)/)) return say(`I don’t have that. I do know what {${k}} does and how it is doing.`, ['about'])
  if (has(/\btax(es)?\b/)) return say('I can’t work out tax.')


  const moves = has(/\b(deposit|transfer|send|sent|withdr[ae]w|convert|top up)/), money = has(/\d|\b(money|cash|dollars?|bucks|usdc|funds|everything|all of it)\b/)
  if (!list.length && has(/withdr[ae]w|cash(ing)? out|\b(to|into) (my|a|the) bank\b/)) return say(`You can’t take money out to a bank here. The dollars are simulated. Transfer can turn them back into USDC.`, ['cash'])
  if (!list.length && moves && has(/\b(limit|most|maximum|max)\b|how much (can|could|may) (i|you)/)) return say(`Up to ${usd(MOST)} in one deposit from a bank, and up to ${usd(LIMIT)} in one transfer or send.`, ['cash'])
  if (!list.length && has(/how (do|can|would|should) (i|you|we)\b.*(deposit|transfer|send|convert|turn|(add|put|get|move) .*(money|cash|dollars|usdc))|how to (deposit|transfer|send|convert|add (money|cash|dollars|usdc))/)) return say(has(/\bsend\b/) ? 'Open Transfer and pick Send. Type how much, choose someone, then press Review. A first send to someone waits a day. It is pretend.' : has(/back|(dollars|cash) (in)?to usdc/) ? 'Open Transfer and press the two arrows, so it goes from dollars to USDC. Type how much, then press Review.' : has(/transfer|convert|turn|usdc (in)?to/) ? 'Open Transfer. Type how much USDC to turn into dollars, then press Review.' : 'Open Deposit. It adds test USDC, or pretend dollars from a bank.', ['cash'])
  if (!list.length && money && has(/^(please |can you |could you |will you |would you |i want to |i’d like to |i'd like to |let’s |let's )*(deposit|transfer|send|convert|add|move|top up)\b/)) return say(`I can’t move money. ${has(/\b(deposit|add|top up)\b/) ? 'Deposit' : has(/\bsend\b/) ? 'Send, inside Transfer,' : 'Transfer'} does that.`, ['cash'])
  if (!list.length && has(/\b(did|have|had|i|i’ve|i've) (i )?(ever |just |last |already )?(deposit(ed)?|sen[dt]|transfer(red)?)\b|\b(past|previous|last|latest|recent|my|all) (deposits?|transfers?|sends?)\b|(deposit|transfer|send) history/) && !has(/on (its|the) way|\b(can|should) i\b/)) return say(`I don’t keep a list of past deposits, transfers or sends. ${coming(s).join(' ') || 'Nothing is on its way now.'}`, ['cash'])
  if (has(/^(please |can you |could you |will you )*(buy|sell|short|dump|purchase|order)\b(?! or )(?!.*\bmean)/)) return say('I can’t place orders. Trade does that: type how much, check the price, then place the order.', ctx.topics)
  if (has(/\bnews\b|headlines?/)) return say(`There is no news in this rehearsal, only numbers. ${now(k)}`, ['today'], [k])
  if (has(/\b(which|what|how many) (stocks|companies|funds)\b.*\b(can i|do you|are there|are here)\b/)) return say(`${FIRMS.length} companies and ${ALL.length - FIRMS.length} funds. The biggest are ${and(byCap(FIRMS).slice(0, 4).map(x => `{${x}}`))}.`)
  const lacks = list.length && has(/\b(or|vs|versus|and|than|compare|with)\b/) && q.match(ELSEWHERE)?.[0]
  if (lacks) return say(`I don’t have ${lacks.replace(/^./, x => x.toUpperCase())} here. ${now(k)}`, ['today'], [k])
  const asksWhen = has(/dividend|yield|pay ?out/) && has(/\b(when|next|will|how much)\b/) && !has(/should|double|grow/), guess = has(/estimat|analysts?.*expect|expected to (earn|make|take)|target/) && !has(/should|will .*(reach|hit)|do you/)
  if (strange && !my) return say(`I don’t have ${/^\$/.test(strange) ? 'that one' : 'that'} here. I know the ${ALL.length} stocks and funds in this app, such as {${k}}.`)
  if (!asksWhen && !guess && !(meaning && !list.length && term().length) && ADVICE.some(re => re.test(q))) {
    if (!list.length && (has(/good time|everything|all my/) || !has(/\b(it|this|they|them|its|that)\b/) && has(/what|which|where|stocks?|invest/))) return say(`${CANT}\n${all.length ? `You have ${usd(s.cash)} to trade with. You own ${COUNT[all.length] || all.length} ${all.length === 1 ? 'stock' : 'stocks'}, worth ${usd(sum(all, x => x.value))}.` : `You have ${usd(s.cash)} to trade with. I can put any two stocks side by side.`}`)
    if (list.length > 1) return say(`${CANT} Here they are side by side.\n${compare(list.slice(0, 3))}`, ['compare'])
    return say(`${CANT} Here are the facts.\n${now(k)} ${fund(k) ? SAY.year(k) : `${lean(k)}`}${s.holdings[k] ? '\n' + SAY.own(k) : ''}`, ['advice'], [k])
  }


  const bare = q.replace(/[^a-z0-9/& ]/g, '').trim(), known = term()
  if (known.length && (meaning && !has(/\b(its|their)\b/) && !(has(/what('s| is| are)/) && has(/§/) && !has(/\bmean/)) || !list.length && !has(/\b(its|their|the|my|i|when|next|which)\b/) && (bare.length <= known[0][0] + 2 || new RegExp(`^(what is|whats|what are|what) .{0,${known[0][0] + 2}}$`).test(bare)))) {
    const both = has(/difference|\bvs\b|versus/) ? known.filter((x, i, a) => !a.slice(0, i).some(y => x[1] >= y[1] && x[1] < y[1] + y[0])).slice(0, 2) : known.slice(0, 1)
    return say(both.map(x => x[2](k)).join('\n'), ['word', { dividend: 'dividend', 'P/E': 'pe', 'market cap': 'size', EPS: 'eps', revenue: 'revenue', profit: 'profit', 'price target': 'target', 'analyst rating': 'ratings', volume: 'volume' }[both[0][3]]].filter(Boolean))
  }
  if (meaning && !list.length && has(/\b(mean(s|ing)?|defin\w+|stand for)\b/) && !known.length) return say('I don’t know that word. I can explain market order, P/E, dividend, EPS and other trading words.', ['word'])


  const period = q.match(/\b(this|last|past) (week|month|quarter|year)\b/)?.[0], here = has(/\b(this|its?)\b(?! (day|week|month|quarter|year|morning|afternoon)\b)/), kind = list.length ? null : ctx.topics[0]
  const only = period ? `I can’t split out ${period.replace('past', 'the past')} on its own. ` : '', none = did(s) ? 'You don’t own any stocks right now.' : 'You haven’t bought any stocks yet.', spare = s.cash ? ` You have ${usd(s.cash)} to trade with.` : ''
  if (has(/how (do|can|would) (i|you|we) (buy|sell|trade|place|make|cancel|order)|how to (buy|sell|trade|place|cancel)/)) return say(has(/cancel/) ? 'Open Orders, in your summary or in Trade mode, and press Cancel beside the order.' : 'Open Trade. Type how much, check the price, then place the order.')
  if (has(/buying power|\bcash\b|usdc|wallet|(how much|what) (money )?(can i|do i have|have i|i have).*(spend|trade|left|use|buy)|(can i|have (left )?to) invest\b|money (left|to trade)|\bafford\b/) && !list.length) {
    const wait = tied(s); if (has(/usdc|wallet/) && !has(/cash|buying/)) return say(s.usdc ? `You have ${usd(s.usdc)} of USDC in your wallet.` : 'There is no USDC in your wallet.', ['cash'])
    return say(`You have ${usd(s.cash)} to trade with.${wait ? ` Another ${usd(wait)} is set aside.` : ''}${coming(s).map(x => ' ' + x).join('')}${s.usdc ? ` There is also ${usd(s.usdc)} of USDC in your wallet.` : ''}`, ['cash'])
  }
  if (!list.length && has(/(could|can|might|most) .*\blose\b/)) return say('A stock can lose all of its value, so you could lose what you put in. You can’t lose more than that here.', ['mine'])
  if (!list.length && has(/\b(is|are) my (money|cash|stocks|shares|account)\b.*\bsafe\b/)) return say('It is test money, so nothing real is at stake.')
  if (!list.length && !here && all.length && has(/\b(have|did|had) i (invest(ed)?|put in|spent|spend|paid|pay)\b|\binvested\b|\bi (paid|spent)\b/) && kind !== 'own') { const paid = sum(all, x => x.cost), up = cents(sum(all, x => x.gain)); return say(`You paid ${usd(paid)} for the stocks you own. They are worth ${usd(cents(paid + up))} now, ${up < 0 ? 'down' : 'up'} ${usd(Math.abs(up))}.`, ['mine']) }
  if (!list.length && all.length && has(/diversif/)) { const top = [...all].sort((a, b) => b.value - a.value)[0]; return say(`${WORDS.diversify[1]()}\nYou own ${COUNT[all.length] || all.length} ${all.length === 1 ? 'stock' : 'stocks'}. ${all.length > 1 ? `The biggest, {${top.k}}, is ${Math.round(top.value / sum(all, x => x.value) * 100)}% of them by value.` : ''}`, ['mine']) }
  if (!list.length && has(/on (its|the) way|transfer|deposit|\bsent\b|\bsend\b|where.*my money/)) return say([...coming(s), tied(s) && `${usd(tied(s))} is set aside.`].filter(Boolean).join(' ') || `Nothing is on its way. You have ${usd(s.cash)} to trade with.`, ['cash'])
  if (!list.length && has(/watch ?list|\b(i’m|i'm|am i|do i|stocks i) watch/)) return say(s.watch.length ? `You are watching ${COUNT[s.watch.length] || s.watch.length} ${s.watch.length === 1 ? 'stock' : 'stocks'}.\n${table(s.watch.slice(0, 8).map(x => [`{${x}}`, usd(price(x)), tint(change(x))]))}` : 'Your watchlist is empty. The star beside a stock adds it.', ['watch'])
  const gaining = has(/\b(gain(s|ed)?|profits?|made|make|making|earn(ed)?|returns?|los(e|t|ing|s|ses)|up|down|ahead|behind|even)\b/), counting = has(/shares|stocks|positions|holdings/)
  if (!list.length && !here && !gaining && !(kind === 'own' && !my) && (has(/\b(my|the) (total )?balance\b|^(total |account )?balance\W*$|^total( value| worth)?\W*$|net worth|altogether|in total|\ball together\b|\baccount\b.*\b(worth|value|total|have|hold|in)\b|(worth|value|total|in|size) .*\baccount\b|my (total|account)\b|how much (money )?(do i have|have i got|am i worth|i have)\W*(in (total|all|here))?\W*$|everything (i|that i) (have|own)|(portfolio|everything).*\b(worth|value|total)\b|(worth|value|total) .*portfolio/)) && !has(/shares|stocks|positions/)) {
    const { total, parts } = worth(s); return say(!parts.length ? 'There is nothing in your account yet.' : parts.length === 1 ? `You have ${usd(total)} in all, ${{ Stocks: 'all of it in stocks', Cash: 'all of it cash', USDC: 'all of it USDC in your wallet', 'On its way': 'all of it on its way', 'Set aside': 'all of it set aside' }[parts[0][0]]}.` : `You have ${usd(total)} in all.\n${table(parts.map(([n, x]) => [n, usd(x)]))}`, ['mine'])
  }
  const asks = /\borders?\b(?! type)|waiting|pending|\btrades\b|trades?\b.*\b(last|first|recent|latest)|(last|first|recent|latest|previous) (trade|buy|sale|purchase)|did i (last |just |first |even |ever )?(buy|sell|trade|get|purchase)|(have i|i|i've|i’ve) (last |just |first |ever )?(bought|sold|traded)|(what|when) .*\b(bought|sold|buy|sell)\b.*\blast\b|go(ne)? through|filled/
  if (has(asks) && !(gaining && !has(/order/)) && !has(/\b(paid|pay|average|worth)\b/)) {
    const line = o => `${o.side === 'sell' ? 'Sell' : 'Buy'} ${o.shares ? shares(o.shares) : usd(o.dollars)} of {${o.symbol}}${o.limit ? ` at ${usd(o.limit)} or ${o.side === 'sell' ? 'more' : 'less'}` : ''}${o.why ? `, ${waitsFor(o).replace(/^./, c => c.toLowerCase())}` : ''}`, ours = o => !list.length || list.includes(o.symbol), of = list.length ? ` for {${list[0]}}` : ''
    const now = has(/\btoday\b/), wait = s.orders.filter(o => o.state === 'waiting' && ours(o)), side = has(/\b(sold|sell|sale)\b/) ? 'sell' : has(/\b(bought|buy|purchased?)\b/) ? 'buy' : '', done = trades(s).filter(o => ours(o) && (!side || (o.side || 'buy') === side) && (!now || o.at && new Date(o.at).toDateString() === new Date().toDateString()))
    const waits = wait.length ? `${wait.length === 1 ? 'One order is' : `${(COUNT[wait.length] || String(wait.length)).replace(/^./, c => c.toUpperCase())} orders are`} waiting${of}.` : `You have no orders waiting${of}.`, date = o => o.at ? day(new Date(o.at)) : ''
    const told = (o, word = 'last') => `Your ${word} ${o.side === 'sell' ? 'sale' : 'buy'}${of.replace('for', 'of')} was ${shares(o.shares)}${of ? '' : ` of {${o.symbol}}`} for ${usd(o.dollars)}${o.at ? ` on ${date(o)}` : ''}, at ${usd(o.price || o.dollars / o.shares)} a share.`
    const past = has(/\b(last|first|latest|recent|previous|bought|sold|history|filled|past|trades)\b|did i/) && !has(/waiting|pending|open orders?/)
    if (!past) return say(wait.length ? `${waits}\n${wait.map(line).join('\n')}${has(/cancel/) ? '\nTo cancel, open Orders and press Cancel.' : ''}` : `${waits}${trades(s).some(ours) ? ` ${told(trades(s).filter(ours).at(-1))}` : ''}`, ['orders'])
    const also = wait.length && !side ? `\n${waits}` : ''
    if (!done.length) return say(`You haven’t ${side === 'sell' ? 'sold' : 'bought'} any ${list.length ? `{${list[0]}}` : 'stocks'}${side === 'sell' && !did(s) || !did(s) ? ' yet' : now ? ' today' : ''}.${wait.length ? ` ${waits}` : ''}`, ['orders'])
    if (done.length > 1 && has(/\b(trades|orders|history|recent|all|what (have|did) i|sales|buys|purchases)\b/) && !has(/\b(last|first|latest) (trade|buy|sale|purchase|order|buy|bought|sold)|\blast\b/)) return say(`${side === 'sell' ? 'Your latest sales' : side ? 'Your latest buys' : 'Your latest trades'}${of}:\n${table(done.slice(-5).reverse().map(o => [`{${o.symbol}}`, `${o.side === 'sell' ? 'Sold' : 'Bought'} ${few(o.shares)}`, usd(o.dollars), date(o).replace(/^(...)\w*/, '$1')]))}${also}`, ['orders'])
    return say(`${has(/\bfirst\b/) ? told(done[0], 'first') : told(done.at(-1))}${also}`, ['orders'])
  }
  const many = q.match(/\b(\d[\d,]*(?:\.\d+)?) shares?\b/), budget = has(/how (many|much).*(can|could) i (buy|get|afford)/)
  if (budget || many && !my && has(/cost|how much|worth|price/)) { const n = many && +many[1].replace(/,/g, ''), p = price(k); return say(n && !budget ? `${shares(n)} of {${k}} at ${usd(p)} ${n === 1 ? 'comes' : 'come'} to ${usd(n * p)}.` : `Your ${usd(s.cash)} would cover about ${shares(Math.floor(s.cash / p * 100) / 100)} of {${k}} at ${usd(p)}.`, ['price'], [k]) }
  if (has(/\b(can|could) i (sell|buy)\b/)) { const p = holding(s, k); return say(`${p.free > 1e-9 ? `You have ${shares(p.free)} of {${k}} you can sell` : `You have no {${k}} to sell`}, and ${usd(s.cash)} to buy with. Trade places the order.`, ['own'], [k]) }
  if (my && !list.length && !here && has(/dividends?|pay ?outs?/) && all.length) {
    if (has(/\b(when|next)\b/)) { const due = all.filter(x => facts(x.k).dividends).sort((a, b) => facts(a.k).dividends.next - facts(b.k).dividends.next); if (due.length) return say(`Your next dividend is from {${due[0].k}}, on ${day(facts(due[0].k).dividends.next)}.\n${table(due.slice(0, 6).map(x => [`{${x.k}}`, facts(x.k).dividends.next.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), usd(x.shares * facts(x.k).dividends.yearly / 4)]))}`, ['mine']) }
    const pays = all.filter(x => facts(x.k).dividends).map(x => [x.k, cents(x.shares * facts(x.k).dividends.yearly)]).sort((a, b) => b[1] - a[1])
    return say(pays.length ? `Your shares pay about ${usd(sum(pays, x => x[1]))} a year in dividends.\n${table(pays.slice(0, 6).map(([x, n]) => [`{${x}}`, usd(n)]))}` : 'None of the stocks you own pays a dividend.', ['mine'])
  }
  const superlative = has(/\b(best|worst|top|biggest|largest|most|least|smallest|winn(er|ers|ing)|los(er|ers|ing)|leading|highest|lowest|cheapest|contribut\w*|added)\b/), about = has(/\b(portfolio|holdings?|positions?|stocks|shares|investments?|everything|account|own|worth|doing|performance|money|day)\b/)
  if ((my || superlative && has(/positions?|holdings?|portfolio/)) && !list.length && !here && (superlative || gaining || about) && !(kind === 'own' && has(/how much|average|paid|cost/) && !has(/how much (have|did) i (made|make|gain|lost|lose)/))) {
    const made = cents(earned(s).made), open = cents(sum(all, x => x.gain)), cost = sum(all, x => x.cost), total = cents(open + made), to = n => n ? `${n < 0 ? 'down' : 'up'} ${usd(Math.abs(n))}` : 'even'
    if (has(/\btoday\b|\bday\b/)) {
      const list = [...new Set([...held(s), ...sold(s).map(x => x.k)])].map(x => [x, moved(s, x)]).filter(x => x[1] || held(s).includes(x[0])).sort((a, b) => (b[1] - a[1]) * (has(/worst|los(er|ing)|least|lowest/) ? -1 : 1)), n = cents(sum(list, x => x[1]))
      return say(list.length ? `You are ${to(n)} today.\n${table(list.slice(0, 6).map(([x, n]) => [`{${x}}`, tint(change(x)), plus(n)]))}` : none + spare, ['mine'])
    }
    const cant = has(/\bwhy\b/) ? 'I can’t see why, only the numbers. ' : has(/(beat|than|against).* market/) ? 'I can’t compare you with the market. ' : only
    const realized = has(/\breali[sz]ed|\bsold\b|did i sell|(from|by) selling|my sales/)
    if (realized) { const list = sold(s).sort((a, b) => b.made - a.made); return say(list.length ? `The shares you sold ${made < 0 ? 'lost' : 'made'} you ${usd(Math.abs(made))}.\n${table(list.slice(0, 6).map(x => [`{${x.k}}`, plus(x.made)]))}` : 'You haven’t sold any shares yet.', ['mine']) }
    if (!all.length && !made) return say(none + spare, ['mine'])
    const loss = !superlative && has(/\blost\b|\blos(e|es|ses|ing)\b|drag|hurt|why .*\bdown\b/)
    if (loss || superlative && has(/contribut|performance|money|dollars|gain|profit|\bmade\b|\bmake|earned|added|lost|cost|los(ses|ing)|drag|hurt/)) {
      const each = [...new Set([...held(s), ...sold(s).map(x => x.k)])].map(x => holding(s, x)).map(x => { const all = cents(x.gain + x.made), put = sum(trades(s).filter(o => o.symbol === x.k && o.side !== 'sell'), o => o.dollars); return { ...x, all, rate: put ? tint(all / put * 100) : '–' } }).filter(x => x.all || x.shares).sort((a, b) => b.all - a.all), low = loss || has(/worst|least|\blost\b|losing|los(s|ses|er|ers)\b|drag|hurt|\bcost\b/), [one, two] = low ? [...each].reverse() : each, up = each.filter(x => x.all > 0), rows = (low ? [...each].reverse() : each).slice(0, 6)
      const part = each.length > 2 && one.all + two.all <= total ? ` Together that is ${Math.round((one.all + two.all) / total * 100)}% of your ${usd(total)} gain.` : ''
      const words = each.length === 1 ? `{${one.k}} is the only stock you have owned. It is ${to(one.all)} since you bought it.`
        : low ? one.all < 0 ? `Since you bought them, {${one.k}} has cost you most, ${plus(one.all)}.${two.all < 0 ? ` {${two.k}} is next, ${plus(two.all)}.` : ' Nothing else has lost you money.'}` : `None of them has lost you money. {${one.k}} has added least, ${plus(one.all)}.`
        : up.length ? `Since you bought them, {${one.k}} has added most, ${plus(one.all)}${two.all > 0 ? `, then {${two.k}}, ${plus(two.all)}.${part}` : `. Nothing else has added anything.`}` : `None of them has added anything yet. {${one.k}} has lost least, ${plus(one.all)}.`
      return say(`${cant}${loss && each.length > 1 ? `You are ${to(total)} in all. ` : ''}${words}${each.some(x => x.made) ? ' Shares you sold are counted too.' : ''}\n${table(rows.map(x => [`{${x.k}}`, x.rate, plus(x.all)]))}`, ['mine'])
    }
    if (!all.length) return say(gaining ? `You are ${to(total)} in all, from shares you sold. ${none}` : `${none} The shares you sold ${made < 0 ? 'lost' : 'made'} you ${usd(Math.abs(made))}.`, ['mine'])
    if (superlative) {
      const low = has(/worst|los(er|ers|ing)|least|lowest|smallest|\bdown\b/), size = has(/biggest|largest|smallest|most (of|in)/), sorted = [...all].sort((a, b) => (size ? b.value - a.value : b.by - a.by) * (low ? -1 : 1)), one = sorted[0]
      return say(size ? `Your ${low ? 'smallest' : 'biggest'} position is {${one.k}}, worth ${usd(one.value)}.\n${owned(sorted.slice(0, 4))}` : all.length === 1 ? `{${one.k}} is the only stock you own.\n${owned(all)}` : `${only}{${one.k}} ${low ? one.by < 0 ? 'has done worst' : 'has gained least' : one.by > 0 ? 'has done best' : 'has fallen least'}, ${signed(one.by)} on what you paid.\n${owned(sorted.slice(0, 4))}`, ['mine'])
    }
    const stocks = `${gaining ? `The stocks you own are ${to(open)}` : `Your ${counting && COUNT[all.length] && all.length > 1 ? COUNT[all.length] + ' ' : ''}stocks are worth ${usd(cents(sum(all, x => cents(x.value))))}, ${to(open)}`}${cost ? `, or ${pc(open / cost * 100)},` : ''} on what you paid`
    return say(`${cant}${made ? `${gaining ? `You are ${to(total)} in all. ` : ''}${stocks}. The shares you sold ${made < 0 ? 'lost' : 'made'} you ${usd(Math.abs(made))}${gaining ? '' : `, so you are ${to(total)} in all`}.` : gaining ? `You are ${to(open)}${cost ? `, or ${pc(open / cost * 100)},` : ''} on what you paid.` : `${stocks}.`}\n${owned([...all].sort((a, b) => gaining ? b.gain - a.gain : b.value - a.value).slice(0, 6))}`, ['mine'])
  }
  const own = my && !has(/\bfees?\b/) && has(/\b(money|own|have|hold|holding|shares?|position|gain|gained|made|make|up|down|average|avg|paid|pay|doing|worth|lost|lose|losing|profit|invested|cost|sold|selling|spend|spent|return|percent|part|portfolio)\b/) || has(/my §/) || !list.length && kind === 'own' && has(/average|cost|gain|worth|paid/)
  const owning = x => {
    const p = holding(s, x), buys = s.orders.filter(o => o.state === 'waiting' && o.symbol === x && o.side !== 'sell').length, busy = p.shares - p.free, banked = p.made ? `${p.made < 0 ? 'lost' : 'made'} you ${usd(Math.abs(p.made))}` : ''
    return (p.shares > 1e-9 ? `${SAY.own(x)}${p.cost ? ` You paid ${usd(p.average)} a share on average, ${usd(p.cost)} in all.` : ''}${banked ? ` The shares you sold ${banked}.` : ''}${busy > 1e-9 ? ` ${shares(busy)} ${few(busy) === '1' ? 'is' : 'are'} waiting to be sold.` : ''}`
      : sold(s).some(o => o.k === x) ? `You sold all your {${x}} shares. ${banked ? `They ${banked}.` : 'You came out even.'}` : SAY.own(x) || `You don’t own any {${x}}.`) + (buys ? ` ${buys === 1 ? 'An order' : `${buys} orders`} to buy ${p.shares > 1e-9 ? 'more' : 'some'} ${buys === 1 ? 'is' : 'are'} waiting.` : '')
  }
  if (own) return say((list.length ? list.slice(0, 3) : [k]).map(owning).join('\n'), ['own'], list.length ? list : [k])


  if (!list.length && group && !has(/dividend|yield|p\/e|biggest|largest|smallest|expensive|cheap/)) { const all = byDay(kin(Object.keys(STOCKS).find(x => STOCKS[x].sector === group))), low = has(/worst|los(er|ing)|least|lowest|\bdown\b|fall/), n = all.filter(x => change(x) > 0).length; return say(`${n ? (n === all.length ? 'All' : COUNT[n].replace(/^./, c => c.toUpperCase())) : 'None'} of the ${COUNT[all.length]} ${KINDS[group]} here ${n < 2 ? 'is' : 'are'} up today.\n${table((low ? all.reverse() : all).slice(0, 6).map(x => [`{${x}}`, tint(change(x))]))}`, ['market']) }
  if (!list.length && !superlative && (has(/\bmarkets?\b(?!.?(cap|order))|gainers|movers/) || has(/\b(which|what|how many|any) (stocks|companies|ones)\b/) && has(/\bup\b|\bdown\b|ris|fall|fell|rose|gain|mov/))) {
    const up = FIRMS.filter(x => change(x) > 0).length, sorted = byDay(FIRMS), low = has(/\bdown\b|fall|fell/)
    return say(`${up} of the ${FIRMS.length} companies here are up today. These have ${low ? 'fallen' : 'risen'} most:\n${table((low ? sorted.reverse() : sorted).slice(0, 4).map(x => [`{${x}}`, tint(change(x))]))}`, ['market'])
  }
  if (!list.length && superlative && has(/stocks?|compan|which|who|what|movers?|losers?|winners?|funds?|(dividend|yield|p\/?e)\W*$/) && !has(/target|\bits?\b/)) {
    const pool = has(/funds?|etfs?/) ? ALL.filter(fund) : group ? kin(FIRMS.find(x => STOCKS[x].sector === group)) : FIRMS, low = has(/worst|los(er|ing)|least|lowest|cheapest|\bdown\b|smallest|fallen|fall/)
    const [key, show] = has(/dividend|yield|pay/) ? [x => facts(x).dividends?.yield || 0, x => pc((facts(x).dividends?.yield || 0) * 100)] : pool.every(fund) && has(/fees?\b|cheap|expensive|cost|charge/) ? [x => facts(x).fee, x => usd(facts(x).fee * 10)] : has(/p ?\/? ?e\b|expensive|cheapest/) ? [x => pe(x) || (low ? Infinity : 0), x => ratio(pe(x))] : has(/biggest|largest|cap\b|valuable|worth|size|smallest/) && !has(/mover|gain|los|today/) ? [x => facts(x).cap, x => short(facts(x).cap)] : [change, x => tint(change(x))]
    const top = pool.filter(x => key(x) && key(x) < Infinity).sort((a, b) => (key(b) - key(a)) * (low ? -1 : 1)).slice(0, 4), what = key === change ? `Furthest ${low ? 'down' : 'up'} today` : has(/dividend|yield|pay/) ? `${low ? 'Lowest' : 'Highest'} dividend for the price` : pool.every(fund) && has(/fees?\b|cheap|expensive|cost|charge/) ? `${low ? 'Lowest' : 'Highest'} yearly fee on $1,000` : has(/p ?\/? ?e\b|expensive|cheapest/) ? `${low ? 'Lowest' : 'Highest'} P/E` : low ? 'Smallest' : 'Biggest'
    return say(`${what}, of the ${group ? COUNT[pool.length] : pool.length} ${group ? KINDS[group] : pool === FIRMS ? 'companies' : 'funds'} here:\n${table(top.map(x => [`{${x}}`, show(x)]))}`, ['market'])
  }


  const inside = list.length === 2 && list.some(fund) && !list.every(fund) && has(/how much|part|percent|inside|\bin\b|hold/)
  if (inside) { const f = list.find(fund), x = list.find(y => y !== f), n = facts(f).inside.find(y => y[0] === x)?.[1]; return say(n ? `{${x}} is ${n}% of {${f}}.` : `{${x}} isn’t among the holdings I have for {${f}}.`, ['inside']) }
  let topics = Object.keys(ABOUT).filter(t => ABOUT[t][0].test(q))
  if (topics.length > 1) topics = topics.filter(t => t !== 'about' && !(t === 'price' && has(/worth|cost|how much/) && topics.length > 2))
  if (topics.length > 1 && has(/how|what/)) topics = topics.filter((t, i) => !(t === 'today' && !has(/today|doing|perform/)) && !(t === 'price' && !has(/price|trading/)) || topics.length === 1)
  if (topics.includes('target') || topics.includes('year')) topics = topics.filter(t => t !== 'range')
  if (topics.includes('dividend')) topics = topics.filter(t => t !== 'estimates')
  if (topics.includes('estimates')) topics = topics.filter(t => t !== 'ratings' && t !== 'results')
  if (topics.includes('price') && has(/worth/) && !fund(k)) topics = ['price', 'size']
  if (topics.length > 1 && !has(/today|\bday|\bopen/)) topics = topics.filter(t => t !== 'range')
  if (topics.length > 1 && (topics.includes('range') || topics.includes('volume')) && !has(/doing|perform/)) topics = topics.filter(t => t !== 'today' && t !== 'price')
  if (topics.includes('results') && has(/quarter/)) topics = topics.filter(t => t !== 'profit')
  if (topics.includes('results') && has(/\bwhen\b|\bdate\b/) && !fund(k)) return say(`I don’t have a date for the next results. ${SAY.estimates(k)}`, ['estimates'], [k])
  if (topics.includes('eps')) topics = topics.filter(t => t !== 'results' && t !== 'profit')
  if (has(/compare|\bvs\b|versus|side by side|difference|better|bigger|against|than/) && !(list.length === 1 && topics.includes('kind'))) {
    const pair = list.length > 1 ? list.slice(0, 3) : list.length && ctx.about[0] !== list[0] ? [ctx.about[0], list[0]] : [k, nearest(k)]
    return say(compare(pair), ['compare'], pair)
  }
  if (!topics.length && list.length) {
    if (ctx.topics[0] === 'compare' && list.length === 1 && ctx.about[0] !== list[0]) return say(compare([ctx.about[0], list[0]]), ['compare'], [ctx.about[0], list[0]])
    if (list.length > 1) return say(compare(list.slice(0, 3)), ['compare'])
    if (ctx.topics[0] === 'own') return say(owning(k), ['own'])
    if (ctx.topics[0] === 'advice') return answer(`should I buy ${k}`, { ...ctx, topics: [] })
    topics = ctx.topics.filter(t => t in ABOUT); if (!topics.length) topics = ['about']
  }
  if (!topics.length && !list.length && has(/^(and|what about) (yours?|mine|me)\W*$/)) return say(owning(k), ['own'])
  if ((!topics.length || topics.join() === 'about') && !list.length && known.length) return say(known[0][2](k), ['word'])
  if (!topics.length || !list.length && topics.join() === 'about' && !has(/\b(it|this|they|them|company|stock|fund|do(es)?)\b/)) return say(`I don’t know that one. I can tell you how {${k}} is doing, what you own, or what a trading word means.`, ctx.topics)
  const why = has(/\bwhy\b/) ? 'I can’t see why, only the numbers. ' : ''
  return say((list.length ? list.slice(0, 3) : [k]).map(x => why + topics.slice(0, 3).map(t => fund(x) && NOFUND[t] ? `{${x}} is a fund, so it has no ${NOFUND[t].replace(/^a /, '')}. ${t === 'pe' ? '' : SAY[facts(x).inside.length ? 'parts' : 'year'](x)}`.trim() : ABOUT[t][1](x, q)).join('\n')).join('\n'), topics)
}
function questions(k) {
  const s = store.get(), n = name(k), f = facts(k), own = held(s), pays = f.dividends, waits = s.orders.some(o => o.state === 'waiting')
  return [tied(s) > 0 && 'What is set aside?', s.orders.at(-1)?.state === 'refused' && 'Why was my order turned down?', waits && 'What orders are waiting?', own.length > 1 && 'Which positions have contributed the most?', s.watch.length && 'What is on my watchlist?', own.includes(k) ? `How are my ${n} shares doing?` : `How is ${n} doing today?`, f.fund ? f.inside.length ? `What is inside ${n}?` : `What does ${n} hold?` : f.pe ? `How did ${n} do last quarter?` : `Does ${n} make money?`,
    `Compare ${n} with ${name(nearest(k))}`, own.length > 1 && 'Which of my stocks is doing best?', 'How much do I have in all?', pays && `When is ${n.endsWith('s') ? n + '’' : n + '’s'} next dividend?`, f.fund ? `What does ${n} cost a year?` : `What is the average target for ${n}?`, 'What is a limit order?', 'What is my buying power?', !f.fund && 'What does P/E mean?', `How big is ${n}?`, `How did ${n} do over the past year?`, 'What is time in force?', 'What does market cap mean?'].filter(Boolean)
}

const DOTS = '<i class="d-rose" aria-hidden="true"></i>', SEND = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.5v-11M3.5 7 8 2.5 12.5 7"/></svg>'
let one
export const rose = () => one ??= make(Object.assign(document.createElement('div'), { className: 'd-chat' }))
function make(pane) {
  pane.innerHTML = `<div class="d-talk" role="log" aria-label="Talk with Rose" tabindex="0"><div class="d-hello">${DOTS}<h4>Ask Rose</h4></div></div><div class="d-ideas" role="group" aria-label="Questions to ask"></div><form class="i-main"><textarea rows="1" maxlength="300" placeholder="Ask Rose anything" aria-label="Ask Rose anything" autocomplete="off" spellcheck="false"></textarea><button aria-label="Send" disabled>${SEND}</button></form>`
  const [talk, ideas, form] = pane.children, [box, send] = form, inBar = () => !!pane.closest('[data-step=rose]')
  let ctx = { about: ['AAPL'], topics: [] }, asked = new Set(), run = 0, line = Promise.resolve()
  const hint = () => { const list = questions(ctx.about[0]).filter(q => !asked.has(q) && !(/contributed/.test(q) && [...asked].some(x => /contribut/i.test(x)))).slice(0, 4); if (ideas.dataset.q === list.join('|')) return; ideas.dataset.q = list.join('|'); ideas.replaceChildren(...list.map(q => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; return b })); fit() }

  const fit = () => { const all = [...ideas.children]; all.forEach(b => b.hidden = false); if (!ideas.offsetWidth) return pane.onsize?.(); const rows = [...new Set(all.map(b => b.offsetTop))], most = pane.classList.contains('talking') ? 1 : inBar() ? 2 : Math.max(1, Math.floor((pane.clientHeight - 130) / 40)); all.forEach(b => b.hidden = rows.indexOf(b.offsetTop) >= most); pane.onsize?.() }
  const offer = on => { if (pane.classList.contains('asking') === on) return; pane.classList.toggle('asking', on); fit() }
  const grow = () => { box.style.height = 'auto'; box.style.height = Math.max(30, Math.min(box.scrollHeight, 74)) + 'px'; send.disabled = !box.value.trim(); if (document.activeElement === box) offer(!box.value) }
  const last = () => talk.scrollTop = talk.scrollHeight
  const down = to => talk.scrollTo({ top: Math.max(0, to), behavior: calm ? 'auto' : 'smooth' })
  function ask(words) {
    const q = document.createElement('p'), a = document.createElement('div'), me = run
    q.className = 'd-q'; q.textContent = words; a.className = 'd-a think'; a.innerHTML = DOTS + '<div></div>'
    if (talk.lastChild.style) talk.lastChild.style.minHeight = ''; pane.classList.add('talking'); offer(false); asked.add(words); talk.append(q, a); hint(); down(talk.scrollHeight); move(q, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320 })
    line = line.then(async () => {
      await new Promise(r => setTimeout(r, calm ? 60 : 620)); if (me !== run) return
      let got; try { got = answer(words, ctx) } catch (e) { console.error(e); got = { html: '<p>I don’t know that one.</p>', ...ctx } }
      ctx = { about: got.about, topics: got.topics }; a.classList.remove('think'); a.lastChild.innerHTML = got.html; hint(); pane.onsize?.()
      const room = talk.clientHeight - 12, long = q.offsetHeight + a.offsetHeight + 24 > room; if (long) a.style.minHeight = room + 'px'; down(long ? a.offsetTop - 10 : q.offsetTop - 12);
      rise(a.lastChild.children, { y: 6, gap: 110, duration: 480 })
    })
  }
  const go = () => { const words = box.value.trim().replace(/\s+/g, ' '); if (!words) return; box.value = ''; grow(); ask(words) }
  form.onsubmit = e => { e.preventDefault(); go() }
  form.onclick = e => { if (e.target === form) box.focus() }
  box.oninput = grow; box.onpointerup = grow; box.onfocus = grow
  pane.addEventListener('focusout', e => { if (!pane.contains(e.relatedTarget) || e.relatedTarget === talk) offer(false) })
  ideas.onpointerdown = e => e.preventDefault()
  box.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); go() } e.stopPropagation() }
  ideas.onclick = e => { const b = e.target.closest('button'); if (b) { box.focus({ preventScroll: true }); ask(b.textContent) } }

  onEscape = e => { if (e.key !== 'Escape' || e.target !== box || !box.value && inBar()) return; e.stopImmediatePropagation(); if (box.value) { box.value = ''; grow() } else talk.focus({ preventScroll: true }) }
  addEventListener('fresh', () => { run++; line = Promise.resolve(); asked.clear(); talk.replaceChildren(talk.firstElementChild); pane.classList.remove('talking', 'asking'); box.value = ''; grow(); ctx = { about: ctx.about, topics: [] }; hint() })
  hint()

  return { box, get talking() { return asked.size > 0 }, show(k) { ctx = { ...ctx, about: [k] }; hint() }, fit, into(room, onsize) { if (pane.parentNode !== room) room.append(pane); pane.onsize = onsize; pane.classList.remove('asking'); fit(); last() } , last }
}
let onEscape = () => {}
addEventListener('keydown', e => onEscape(e), true)

export function desk(box) {
  let symbol = 'AAPL', view = 'Summaries', picked = [], stale = new Set()
  const c = card(box, { tabs: ['News', 'Insights', 'Ask Rose'], onTab: open, name: 'news and Rose' }), panes = {}
  c.tools.innerHTML = '<em class="d-sample">Sample data</em>'
  for (const n of ['News', 'Insights', 'Ask Rose']) { const x = panes[n] = document.createElement('div'); x.className = 'd-pane'; x.dataset.pane = n; x.hidden = n !== 'News'; c.body.append(x) }
  const news = document.createElement('div'); news.className = 'd-news'; news.role = 'region'; news.ariaLabel = 'News'; news.tabIndex = 0
  const row = document.createElement('div'); row.className = 'd-row'; row.append(pills('News', ['Summaries', 'Live', 'Results'], view, v => { view = v; paintNews(); news.scrollTop = 0; arrive() }))
  panes.News.append(row, news)
  const talk = rose(); talk.into(panes['Ask Rose'])

  function paintNews() {
    news.dataset.view = view
    if (view === 'Summaries') { picked = choose(symbol); news.innerHTML = picked.map(x => story(x, symbol)).join('') }
    if (view === 'Results') news.innerHTML = results(symbol)
    if (view === 'Live') { const d = spark(symbol); news.innerHTML = `<ol class="num">${live(symbol).list.map(x => moment(symbol, x, d)).join('')}</ol>` }
  }
  function paintInsights() {
    panes.Insights.innerHTML = `<div class="d-gauges">${gauge('day', 'Today')}${gauge('year', 'Past year')}</div><section>${bars(symbol)}</section>`; insightsTick()
  }
  function insightsTick() {
    const p = price(symbol), b = book(symbol), y = range(symbol)
    for (const [id, low, high] of [['day', b.low, b.high], ['year', y.low, y.high]]) {
      const x = $(`[data-g=${id}]`, panes.Insights), at = Math.min(1, Math.max(0, (p - low) / (high - low)))
      x.style.setProperty('--at', at); $('b', x).textContent = usd(p); const [a, z] = $$('p span', x); a.textContent = usd(low); z.textContent = usd(high)
      x.ariaLabel = `${id === 'day' ? 'Today' : 'Past year'}: ${usd(p)}, between a low of ${usd(low)} and a high of ${usd(high)}`
    }
    const box = $('section', panes.Insights), html = bars(symbol); if (box.dataset.now !== signed(change(symbol))) {
      box.dataset.now = signed(change(symbol)); const next = document.createElement('div'); next.innerHTML = html
      const was = [...$('.d-bars', box).children], now = [...$('.d-bars', next).children]
      if (was.some((x, i) => $('small', x).textContent !== $('small', now[i]).textContent)) { if (!box.contains(document.activeElement)) box.innerHTML = html; return }
      $('.d-bars', box).style.cssText = $('.d-bars', next).style.cssText
      was.forEach((x, i) => { x.ariaLabel = now[i].ariaLabel; const [a, l] = $('span', x).children, [m, n] = $('span', now[i]).children; a.className = m.className; a.style.cssText = m.style.cssText; l.className = n.className; l.style.cssText = n.style.cssText; if (l.textContent !== n.textContent) l.textContent = n.textContent })
    }
  }
  const paint = n => { if (!stale.has(n)) return; stale.delete(n); n === 'News' ? paintNews() : paintInsights() }
  const arrive = (delay = 0) => { const p = panes[c.open || 'News']; const list = c.open === 'Insights' ? [...$$('.d-gauge', p), ...$$('section', p)] : c.open === 'Ask Rose' ? [...p.firstChild?.children || []].filter(x => x.offsetWidth) : [...news.querySelectorAll('article, section, li')].slice(0, 6)
    rise(list, { delay, gap: 50, y: 10, duration: 480 })
    if (c.open === 'Insights') { $$('.d-gauge i', p).forEach(x => move(x, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: getComputedStyle(x).clipPath }], { duration: 800, delay: delay + 120 }).then(() => x.style.clipPath = '')); $$('.d-bars span > i', p).forEach((x, i) => move(x, [{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: 620, delay: delay + 160 + i * 40 })) } }
  function open(n) { for (const x in panes) panes[x].hidden = x !== n; paint(n); if (n === 'Ask Rose') { talk.fit(); talk.last() } arrive() }

  box.addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) box.dispatchEvent(new CustomEvent('pick', { bubbles: true, detail: b.dataset.pick })) })
  addEventListener('fresh', () => { moments = {}; stale = new Set(['News', 'Insights']) })
  store.on(() => { if (stale.size === 2 || !box.isConnected) return; stale.add('News'); if (!panes.News.hidden && view === 'Summaries' && $('article', news)) paint('News') })
  return {
    show(k) { symbol = k; stale = new Set(['News', 'Insights']); live(k); talk.into(panes['Ask Rose']); talk.show(k); paint(c.open); news.scrollTop = 0; panes.Insights.scrollTop = 0; if (box.offsetWidth) arrive() },
    tick() {
      const added = watch(symbol); if (!box.offsetWidth) return
      if (!panes.Insights.hidden) return insightsTick()
      if (panes.News.hidden) return
      if (view === 'Summaries') picked.forEach((x, i) => { const p = $('p', news.children[i]), text = fill(SAY[x](symbol)); if (p && p.textContent !== text) p.textContent = text })
      if (view === 'Live' && added) {
        const d = spark(symbol), list = $('ol', news), n = live(symbol).list.findIndex(x => !x.fresh), was = [...list.children].filter(x => 'new' in x.dataset).length, more = live(symbol).list.slice(0, n - was)
        list.insertAdjacentHTML('afterbegin', more.map(x => moment(symbol, x, d).replace('<li>', '<li data-new>')).join('')); rise([...list.children].slice(0, more.length), { y: -8, duration: 420 })
      }
    },
    resize() { talk.fit() },
    enter(ms) { talk.into(panes['Ask Rose']); arrive(ms) },
  }
}
