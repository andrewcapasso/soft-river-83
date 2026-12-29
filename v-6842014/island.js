import { $, $$, go, route, store, rise, usd, cents, few, calm, EASE, STOCKS, SECTORS, mark, held, position, shares, rests, wording, due, filled, partly, cancelled, placed, against, resumed, told, spare, asides } from './core.js'
import * as market from './market.js'
import { menu, closeMenu } from './menu.js'
import { html as FULL, terminal } from './terminal.js'
import { fold, carry } from './grow.js'
import * as lands from './lands.js'
import { lander } from './lands-bar.js'
import { board } from './app.js'
import { shell, html as top, TOOLS } from './bar.js'
import { ticker, typing, digits, commas } from './digits.js'
import { going as onWay, latest, progress, receive, stop, PEOPLE } from './moves.js'
import { ending, waiting as waitsFor } from './fates.js'
import { rose } from './desk.js'
import { watchlist, html as WATCHLIST } from './watch.js'
import { tools, html as DESK, segs, OF as THEIRS, WATCH, TAG } from './tools.js'

const ADDRESS = '0xPetalRehearsal00000000000000000000000000'
const PETAL = 'M13.52 47.18h-.1c-.11 0-.22-.03-.32-.09C-4.23 36.23-4.23 10.95 13.1.09 13.2.03 13.31 0 13.42 0h.1c.11 0 .22.03.32.09 17.33 10.86 17.33 36.14 0 47-.1.06-.21.09-.32.09Z'
const svg = (d, size = 16) => `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><path d="${d}"/></svg>`
const DOWN = '<svg class="i-down" viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4"/></svg>', NEXT = svg('m6 3 5 5-5 5'), BACK = svg('M14 8H2m5-5L2 8l5 5'), TICK = svg('m3 8.5 3.5 3.5L13 4.5')
const UNTIL = { Day: 'Cancels end of day', GTC: 'Good until canceled', IOC: 'Immediate or cancel', FOK: 'Fill or kill' }
const row = (name, id, value = '') => `<p><span>${name}</span><span class="num" id="${id}">${value}</span></p>`
const tile = (name, id) => `<div class="i-box"><span>${name}</span><b class="num" id="${id}"></b></div>`

document.body.insertAdjacentHTML('beforeend', `<div id="isle" role="region" aria-label="Petal bar" data-state="rest" hidden>
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <radialGradient id="i-ink" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(13.47 47.18) scale(30.98 44.52)"><stop stop-color="#182f2f"/><stop offset=".121" stop-color="#182f31"/><stop offset=".488" stop-color="#3f4cf2"/><stop offset=".738" stop-color="#e5ebfd"/><stop offset="1" stop-color="#f7aaff"/></radialGradient>
    <path id="i-petal" d="${PETAL}" fill="url(#i-ink)"/></defs></svg>
  <div class="i-edge halo"></div><div class="i-edge"></div><p id="i-said" role="status"></p>
  <div id="i-skin">
    <div id="i-box"></div><button class="i-view" id="i-rest"></button>${top(segs)}
    <div class="i-view" id="i-note" aria-hidden="true"></div>
    <section class="i-view" id="i-open" role="group"><header></header>
      <div id="i-flow">
        <section data-step="receive" tabindex="-1">
          <div class="i-box i-rows i-main">${row('Network', 'i-net', 'Ethereum test network')}<div><code>${ADDRESS}</code><button id="i-copy">Copy</button></div></div>
          <button class="bright i-go" id="i-send">Send me 20 test USDC</button>
          <div id="i-coming"><span class="num"></span><svg viewBox="0 0 356 48" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<use href="#i-petal" x="${i * 30}"/>`).join('')}</svg></div>
        </section>
        <section class="i-gate" data-step="gate" tabindex="-1"><h2></h2><button class="bright i-go" id="i-next"></button></section>${DESK}${WATCHLIST}<section data-step="rose" id="i-ask" tabindex="-1" aria-label="Ask Rose"></section>
        <form data-step="order">
          <button type="button" class="i-box i-choice" id="i-way"><span></span>${DOWN}</button>
          <button type="button" class="i-box i-choice" id="i-pick"><u></u><b></b><span></span><em class="num"></em>${DOWN}</button>
          <div class="i-box i-main" id="i-sum"><div><button type="button" class="i-drop" id="i-type"><span></span>${DOWN}</button></div>
            <div id="i-much"><label class="i-much" data-sum><i data-digit>$</i><span class="i-num num" data-digit><input inputmode="decimal" autocomplete="off" placeholder="0" aria-describedby="i-line"><s aria-hidden="true"></s></span><em></em></label><button type="button" id="i-all" aria-label="All your shares">All</button></div><small id="i-line" class="num"></small>
            ${row('Number of shares', 'i-gets')}${row('Fees', 'i-fee', usd(0))}${row('Estimated cost', 'i-due')}${row('Estimated proceeds', 'i-earns')}${row('Buying power', 'i-cash')}${row('Remaining shares', 'i-keep')}</div>
          <label class="i-box i-line num" id="i-limit"><span>Limit price</span><b>$<input inputmode="decimal" autocomplete="off" aria-label="Limit price in dollars"></b></label>
          <div class="i-box" id="i-set"><button type="button" class="i-line" id="i-more" aria-expanded="false" aria-controls="i-extra"><span>Settings</span><small></small>${DOWN}</button>
            <div id="i-extra" hidden><button type="button" class="i-line" id="i-until"><span>Time in force<small></small></span>${NEXT}</button>
              <button type="button" class="i-line" id="i-part" role="switch"><span>Fractional shares</span><i></i></button></div></div>
          <button type="button" class="i-line" id="i-short">${svg('M8 1.8a6.2 6.2 0 1 0 0 12.4A6.2 6.2 0 0 0 8 1.8M8 5v3.6m0 2.3v.1')}<span>Insufficient funds</span><b>Fund account</b>${NEXT}</button>
          <button class="bright i-go" id="i-check">Review</button>
        </form>
        <section data-step="time" tabindex="-1" aria-label="Time in force"><div id="i-back"><button class="i-icon" aria-label="Back">${BACK}</button><h2>Time in force</h2></div>
          <div class="i-box i-main" role="group" aria-label="Time in force">${Object.entries(UNTIL).map(([k, words]) => `<button class="i-line" data-until="${k}"><span>${k}<small>${words}</small></span>${TICK}</button>`).join('')}</div></section>
        <section data-step="review" tabindex="-1" aria-labelledby="i-what i-about"><div id="i-whose"><u></u><div><h2 id="i-what"></h2><small id="i-about" class="num"></small></div></div>
          <div class="i-box i-rows i-main">${row('Number of shares', 'i-count')}${row('Sample price', 'i-price')}${row('Limit price', 'i-asks')}${row('Time in force', 'i-stands')}${row('Fees', 'i-fees', usd(0))}${row('', 'i-total')}${row('', 'i-left')}</div>
          <div class="i-pair"><button class="i-cancel" id="i-cancel">Cancel</button><button class="bright i-go" id="i-place">Place order</button></div></section>
        <section data-step="ring" tabindex="-1"><svg viewBox="-132 -132 264 264" aria-hidden="true">${Array.from({ length: 20 }, (_, k) => `<g transform="rotate(${k * 18}) translate(0 -83.4)"><use href="#i-petal" x="-13.49" y="-47.59" class="track"/><g class="lit"><use href="#i-petal" x="-13.49" y="-47.59" style="--k:${k}"/></g></g>`).join('')}</svg>
          <div id="i-fate" role="status"></div><button class="bright i-go" id="i-done">Done</button></section>
        <section data-step="end" id="i-end" role="group" tabindex="-1"><h2></h2><p></p><div class="gap" aria-hidden="true"><i></i><i></i></div><div class="where"></div><div class="two"></div></section>
      </div></section>
    <section class="i-view" id="i-full" role="dialog" aria-label="Trade, full screen">
      ${FULL}
    </section><div id="i-copy-sum" aria-hidden="true"></div>
  </div></div>`)

$('#i-side').innerHTML = `<div id="i-own"><header><div class="i-heads" role="tablist"><button role="tab" id="i-own-tab" aria-controls="i-tiles">Position</button><button role="tab" id="i-orders-tab" aria-controls="i-orders">Orders<span class="num"></span></button></div><p id="i-told" role="status"></p></header>
  <section id="i-tiles" role="tabpanel" aria-labelledby="i-own-tab">${tile('Market value', 'i-worth')}${tile('Gain', 'i-gain')}${tile('Shares', 'i-shares')}${tile('Average', 'i-average')}${tile('Cost', 'i-cost')}</section>
  <section id="i-orders" role="tabpanel" aria-labelledby="i-orders-tab" tabindex="-1"></section></div>`

const isle = $('#isle'), flow = $('#i-flow'), panel = $('#i-open'), steps = [...flow.children], amount = $('#i-sum input'), limit = $('#i-limit input'), pick = $('#i-pick'), way = $('#i-way')
const money = lander({ isle, skin: $('#i-skin'), rest: $('#i-lead'), page: board }), bar = shell({ isle, panel, steps })
const petals = $$('.lit', flow), text = (q, t) => { const x = $(q, isle); if (x.textContent !== t) x.textContent = t }, draw = (x, html) => x.said !== html && (x.innerHTML = x.said = html)
const root = document.documentElement, OF = { order: 'trade', time: 'trade', review: 'trade', ring: 'trade', end: 'trade', gate: 'trade', watch: 'watch', rose: 'rose', ...THEIRS }
const NAME = Object.fromEntries(TOOLS.map(([t, name]) => [t, name]))
let pace = 0, state = 'rest', step = 'order', tool = 'trade', off = true, symbol = 'AAPL', wanted, sent, openedAt, home = 'rest', changed = 0, noteTimer, beat, clock, news = [], agreed = null

const plain = { side: 'buy', type: 'market', until: 'Day', whole: false, more: false, tab: 'Position', back: null, typed: { usd: '5', buy: '1', sell: '1' } }
let form = structuredClone(plain)
const free = (k = symbol) => position(store.get(), k).free, unit = () => form.side === 'sell' ? 'sell' : form.whole ? 'buy' : 'usd'
const short = n => String(+n.toFixed(4)), start = n => n >= 1 ? '1' : form.whole ? '0' : short(n)
const sellable = () => held(store.get()).filter(k => free(k) > 1e-9).sort((a, b) => free(b) * STOCKS[b].price - free(a) * STOCKS[a].price)
function draft() {
  const s = store.get(), sell = form.side === 'sell', p = agreed ?? market.price(symbol), asks = form.type === 'limit', at = asks ? +limit.value || 0 : p, typed = +amount.value.replace(/,/g, '') || 0, own = free(), left = own - typed

  const all = sell && typed > 0 && own > 1e-9 && (form.whole ? Math.abs(left) < 1e-9 : Math.abs(left) <= 5.1e-5 || left > 0 && left * p < .005), shares = all ? own : typed
  const dollars = unit() === 'usd' ? typed : cents(shares * at + (sell ? s.odd || 0 : 0)), lacks = !sell && dollars > spare(s)
  const why = !at ? 'Enter a limit price' : sell && form.whole && own < 1 ? 'Fractional shares are off' : sell && shares > own ? `You can sell ${few(own)}` : typed && dollars < (all ? .01 : 1) ? 'Orders start at $1' : ''
  return { s, sell, p, asks, at, typed, own, dollars, lacks, why, shares: unit() === 'usd' ? 0 : shares, about: at ? typed / (asks ? Math.min(at, p) : p) : 0, ok: typed > 0 && !why && !lacks }
}
const count = ticker($('#i-much label')), sync = () => amount.value = commas(form.typed[unit()])
function choose(k) {
  if (k !== symbol) limit.value = market.price(k).toFixed(2)
  symbol = k; agreed = null; if (form.back) form.back.sell = null
  if (form.side === 'sell') { if (free() > 1e-9) form.typed.sell = start(free()); else form.side = 'buy' }
  sync(); redo(); if (state === 'full') term.show(k)
}
function take(side) {
  if (side === 'sell' && free() <= 1e-9) { const [k] = sellable(); if (!k) return; form.side = side; return choose(k) }
  form.side = side; if (side === 'sell') { form.typed.sell = start(free()); if (form.back) form.back.sell = null }
  sync(); redo()
}
function whole(on) {
  const { typed } = form, floor = n => String(Math.floor(n + 1e-9))
  if (on && !form.whole) { typed.buy = floor(unit() === 'usd' ? draft().about : typed.usd / market.price(symbol)); if (typed.sell % 1) typed.sell = floor(typed.sell) }
  form.whole = on; sync()
}
function lasts(until) {
  const { typed, back } = form; form.until = until
  if (until !== 'Day' && !form.whole) { const { sell } = typed; whole(true); form.back = { sell, buy: typed.buy, sold: typed.sell } }
  if (until !== 'Day' || !back) return
  form.back = null; if (form.side === 'buy' && typed.buy !== back.buy) return
  if (back.sell && typed.sell === back.sold) typed.sell = back.sell
  whole(false)
}

const term = terminal(k => { choose(k); if (step === 'review') shape(state, 'order') })
const resting = () => store.get().orders.filter(o => o.state === 'waiting' && rests(o))
const going = () => store.get().orders.filter(o => o.state === 'waiting' && !o.why && !rests(o)), find = id => store.get().orders.find(o => o.id === id) || store.get().moves.find(m => m.id === id)
const halted = k => { const { shut, paused } = store.get(); return shut > Date.now() || paused?.symbol === k && paused.until > Date.now() }
const stopped = () => ({ ...Object.fromEntries(going().map(o => [o.symbol, o.price ?? STOCKS[o.symbol].price])), ...agreed && { [symbol]: agreed } })
function resume(k, p) {
  if (market.price(k) === p) return
  const { candles, tape } = market.book(k), c = candles.at(-1); Object.assign(c, { c: p, h: Math.max(c.h, p), l: Math.min(c.l, p) }); Object.assign(tape[0], { p, up: p >= tape[1].p })
}
function tick() {
  const still = stopped(); new Set([symbol, ...resting().map(o => o.symbol)]).forEach(k => k in still || halted(k) || market.tick(k)); settle()
  reach(); term.tick(); render()
}
function reach() { const still = stopped(); resting().forEach(o => { const p = market.price(o.symbol); if (!(o.symbol in still) && !halted(o.symbol) && (o.side === 'sell' ? p >= o.limit : p <= o.limit)) fill(o.id, p) }) }

const rich = () => spare(store.get()) >= 1, waiting = () => going().find(o => o.side !== 'sell'), selling = () => going().find(o => o.side === 'sell')
const stockHere = () => { const { name, place } = route(), s = place.split('/').pop(); return name === 'app' && s in STOCKS ? s : null }
function offer() {
  const s = store.get(), stock = stockHere(), money = carried(), trade = () => open('trade')
  if (run || money?.sale) return ['trade', `${usd(money.amount)} ${money.tag}, ${money.way}`.replace(/ +,/, ','), run ? hurry : trade]
  if (stock) return ['trade', `Trade ${stock}`, trade]
  if (money) return ['transfer', `${usd(money.amount)} ${money.tag}, ${money.way || 'Just landed'}`, () => open('money')]
  if (!s.usdc && !rich() && !s.orders.some(o => o.state === 'waiting') && !held(s).length) return ['deposit', 'Add USDC', () => open('receive')]
  if (s.usdc && !rich()) return ['transfer', 'Transfer', () => open('transfer')]
  return ['trade', s.orders.some(o => ['waiting', 'filled'].includes(o.state)) || held(s).length ? 'Trade' : 'Buy your first share', trade]
}
function carried() {
  const x = lands.first(), m = latest(), sale = selling()
  if (run) return { amount: run.n, tag: run.words, way: run.doing, clear: true }
  if (x && !x.told) return { amount: x.amount, tag: TAG[x.kind] }
  if (sale) { const e = ending(store.get(), sale); return { amount: e.n, tag: e.words, way: e.doing, clear: true, sale } }
  if (m) { const { word, tag } = progress(m); return { amount: m.amount, tag: m.kind === 'send' ? ending(store.get(), m).words : TAG[tag], way: word, clear: m.kind === 'send' } }
}
function gate() {
  const s = store.get()
  if (s.account === 'opening') return ['Your brokerage account is opening', 'See progress', () => go('kyc')]
  if (s.account !== 'open') return ['Open your brokerage account to trade', s.kyc ? 'Continue' : 'Open account', () => go('kyc')]
  if (onWay('out')?.kind === 'out' || onWay('bank')) { const at = onWay('bank') ? 'paying' : 'money'; return ['Your money is on its way', at === 'money' ? 'See transfer' : 'See deposit', () => shape(state, at)] }
  return [s.cash ? 'Orders start at $1' : 'Add money to trade', ...s.usdc ? ['Transfer USDC', () => open('transfer')] : ['Add USDC', () => open('receive')]]
}
const tradeStep = () => waiting() ? 'ring' : store.get().account === 'open' && (rich() || sellable().length) ? 'order' : 'gate'
const SIDE = { receive: 'usdc', bank: 'bank', transfer: 'move', back: 'back', send: 'send' }, KIND = { usdc: 'receive', bank: 'bank', out: 'transfer', back: 'transfer', send: 'send' }
function open(what) {
  if (!isle.contains(document.activeElement)) document.activeElement.blur()
  if (what.amount) { typed = true; spent = false; form.typed.usd = String(cents(what.amount)); what = what.open }
  const fresh = state !== 'open' && state !== 'full', here = stockHere(); openedAt = route().place; if (here && here !== symbol) choose(here)
  if (fresh && spent) { form.typed.usd = ''; typed = spent = false }
  if (what.startsWith('aside')) { const [x] = asides(store.get(), what); return x && (x.why ? opens(x) : (ringId = x.id, shape('open', 'ring'))) }
  if (what === 'money') what = KIND[latest()?.kind] || 'receive'
  const to = what === 'terminal' ? 'trade' : OF[what] || (what === 'back' ? 'transfer' : what)
  if (to === 'watch') { list.ready(); return shape('open', 'watch') }
  if (to === 'rose') { const r = rose(), room = $('#i-ask'), hid = room.hidden; room.hidden = false; r.into(room, () => { if (step === 'rose') redo() }); if (here || !r.talking) r.show(here || symbol); room.hidden = hid; return shape('open', 'rose') }
  if (to !== 'trade') { if (SIDE[what]) desk.side(SIDE[what]); return shape('open', desk.step(to, fresh)) }
  const next = tradeStep(), lost = store.get().orders.find(o => o.why === 'lost'); if (lost) return opens(lost, what === 'terminal' && 'full')
  if (next === 'ring') ringId = waiting().id
  if (next === 'order') {
    if (!rich() && free() > 1e-9) take('sell')
    if (!typed) form.typed.usd = '5'; if (fresh || !typed) form.typed.usd = String(Math.min(form.typed.usd >= 1 ? form.typed.usd : 5, Math.floor(spare(store.get())) || 5)); sync()
  }
  shape(what === 'terminal' ? 'full' : 'open', next)
}
let typed = false, spent = false
const list = watchlist(k => { shape('rest'); go('app/stock/' + k) })
const desk = tools({
  get sum() { return form.typed.usd }, set sum(v) { form.typed.usd = v; sync() }, get typed() { return typed }, type(v) { typed = true; bar.arrive(); form.typed.usd = v; sync() }, at: () => step, show: at => at === step && state === 'open' ? redo() : shape('open', at), redo: () => redo(), steady: () => performance.now() - changed > 400,

  run(go, shows) { const had = store.get().moves; holding = true; const ok = go(); holding = false; if (!ok) return render(); spent = true; const held = store.get().moves.find(m => m.why && !had.some(x => x.id === m.id)); held ? begin(held) : shape('rest', step, true); if (shows) board.show(shows) },
})

function render() {
  const s = store.get(), [first, label] = offer()
  if (!waking) bar.says(first, run ? NAME[first] : label); if ($('#i-rest').ariaLabel !== label) $('#i-rest').ariaLabel = label; isle.classList.toggle('carries', !!carried()); if (!waking) money.carry(!run && !selling() && stockHere() && (!lands.first() || lands.first().told) ? null : carried())
  if (panel.ariaLabel !== NAME[tool]) panel.ariaLabel = NAME[tool]
  desk.render(); track()

  const came = lands.first()?.kind === 'usdc', coming = !!s.deposit || came, m = s.deposit && progress({ kind: 'usdc', at: s.deposit.at }); $('#i-send').hidden = coming; $('#i-coming').hidden = !coming
  if (coming) { const [words, done] = m ? [m.word, m.part] : ['Arrived', 12]; text('#i-coming span', words); $$('#i-coming use').forEach((u, i) => u.classList.toggle('on', i < done)) }

  const [why, next] = gate(); text('[data-step=gate] h2', why); text('#i-next', next)
  const d = draft(), { sell, asks, own } = d, usdMode = unit() === 'usd', n = d.shares, left = Math.max(0, own - n), { day } = STOCKS[symbol], called = state === 'full' || d.p !== STOCKS[symbol].price ? 'Price' : 'Sample price'
  text('#i-way span', sell ? 'Sell' : 'Buy'); way.ariaLabel = `Buy or sell: ${sell ? 'Sell' : 'Buy'}`; pick.ariaLabel = `Stock: ${STOCKS[symbol].name}`
  if ($('u', pick).dataset.s !== symbol) { $('u', pick).dataset.s = symbol; $('u', pick).innerHTML = mark(symbol) }
  text('#i-pick b', symbol); text('#i-pick span', STOCKS[symbol].name); text('#i-pick em', `${day < 0 ? '' : '+'}${day.toFixed(2)}%`); $('em', pick).className = `chip num ${day < 0 ? 'down' : 'up'}`
  text('#i-type span', asks ? 'Limit order' : 'Market order'); $('#i-type').ariaLabel = `Order type: ${asks ? 'Limit order' : 'Market order'}`; $('#i-limit').hidden = !asks
  $('#i-much i').hidden = !usdMode; $('#i-all').hidden = !sell; text('#i-much em', usdMode ? 'to buy' : d.typed === 1 ? 'Share' : 'Shares'); amount.ariaLabel = usdMode ? 'Dollars to spend' : `Shares to ${sell ? 'sell' : 'buy'}`
  limit.style.width = Math.max(1, limit.value.length) + 'ch'; amount.closest('label').dataset.sum = usdMode ? amount.value || '0' : ''; count.show(step === 'order' && (state === 'open' || state === 'full'))
  draw($('#i-line'), d.why || `<span>${called}</span> <b></b>`); if (!d.why) text('#i-line b', usd(d.p)); $('#i-line').className = d.why ? 'num no' : 'num'
  for (const [id, on, words] of [['i-gets', usdMode, d.typed ? `About ${few(d.about)}` : '0'], ['i-cash', !sell, usd(spare(s))], ['i-keep', sell, few(left)], ['i-due', !sell, usd(d.dollars)], ['i-earns', sell, usd(d.why && n > own ? 0 : d.dollars)],
    ['i-price', true, usd(d.p)], ['i-asks', asks, usd(d.at)], ['i-stands', asks || form.until !== 'Day', UNTIL[form.until]], ['i-count', !usdMode, few(n)], ['i-total', true, usd(d.dollars)], ['i-left', true, sell ? few(left) : usd(Math.max(0, cents(spare(s) - d.dollars)))]]) { text('#' + id, words); $('#' + id).parentNode.hidden = !on }
  $('#i-due').className = d.lacks ? 'num no' : 'num'; $('#i-short').hidden = !d.lacks
  text('#i-more small', form.until === 'Day' ? '' : form.until); $('#i-more').ariaExpanded = form.more; $('#i-extra').hidden = !form.more; text('#i-until small', form.until); $('#i-part').ariaChecked = !form.whole
  $$('[data-until]', flow).forEach(b => b.ariaPressed = b.dataset.until === form.until)
  $('#i-check').disabled = $('#i-place').disabled = !d.ok

  text('#i-what', STOCKS[symbol].name); draw($('#i-whose u'), mark(symbol)); $('[data-step=review]').dataset.into = usdMode ? 'i-total' : 'i-count'
  text('#i-about', usdMode ? `Buying about ${shares(d.about)}` : `You are ${sell ? 'selling' : 'buying'}`)
  $('#i-price').previousSibling.textContent = called; $('#i-total').previousSibling.textContent = `Estimated ${sell ? 'proceeds' : 'cost'}`; $('#i-left').previousSibling.textContent = sell ? 'Remaining shares' : 'Left after'

  const mine = position(s, symbol, market.price(symbol)), { gain } = mine
  text('#i-worth', usd(mine.value)); text('#i-gain', (gain > 0 ? '+' : '') + usd(gain)); text('#i-shares', few(mine.shares)); text('#i-average', mine.cost ? usd(mine.average) : '–'); text('#i-cost', mine.cost ? usd(mine.cost) : '–')

  const list = resting().reverse(), line = (o, end) => { const at = o.price ?? o.limit; return `<p>${mark(o.symbol)}<span class="num">${o.state === 'filled' ? bought(o) : wording({ ...o, type: '' })}<small>${o.symbol}${o.why && o.state === 'waiting' ? `, ${waitsFor(o).replace(/^./, c => c.toLowerCase())}` : at ? ` at ${usd(at)}` : ''}</small></span>${end}</p>` }
  const stands = s.orders.filter(o => o.state === 'waiting' && o.why).reverse(), stop = o => `<button data-id="${o.id}" aria-label="Cancel: ${wording(o)}, ${STOCKS[o.symbol].name}">Cancel</button>`
  draw($('#i-orders'), [...going().map(o => line(o, '<em>Processing</em>')), ...stands.map(o => line(o, o.why === 'lost' ? '' : stop(o))), ...list.map(o => line(o, stop(o))),
    ...s.orders.filter(o => o.state !== 'waiting').slice(-3).reverse().map(o => line(o, `<em class="num">${o.state === 'filled' ? usd(o.dollars) : o.state === 'refused' ? 'Turned down' : 'Canceled'}</em>`))].join('') || '<small>No orders yet</small>')
  text('#i-orders-tab span', list.length + stands.length || '')
  for (const [b, name] of [[$('#i-own-tab'), 'Position'], [$('#i-orders-tab'), 'Orders']]) { const on = form.tab === name; b.ariaSelected = on; b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).classList.toggle('away', !on) }
}

const POUR = 'cubic-bezier(.62,0,.12,1)'
const cancel = (...list) => list.forEach(x => x.getAnimations().forEach(a => a.cancel()))
const size = () => { const { width, height, bottom } = getComputedStyle(isle); return { width, height, bottom } }
const measure = () => isle.style.setProperty('--open', panel.offsetHeight + 'px')
function redo() {
  render(); if (state !== 'open' || panel.offsetHeight + 'px' === isle.style.getPropertyValue('--open')) return
  folding?.end(); measure(); bar.follow()
}
let landed, folding = null
function settleInto(to, at, folds) {
  if (!folds) folding?.end()
  landed?.(); landed = null
  state = isle.dataset.state = to; step = isle.dataset.doing = at; tool = isle.dataset.tool = OF[at] || tool
  const room = to === 'full' ? $('#i-side') : to === 'open' ? panel : null
  if (room && flow.parentNode !== room) { if (to === 'full') { room.prepend(flow); way.before(pick) } else { room.append(flow); way.after(pick) } }
  if (room && steps.find(x => !x.hidden)?.dataset.step !== at) room.scrollTop = 0
  steps.forEach(x => { x.hidden = x.dataset.step !== at; if (!x.hidden) x.classList.remove('i-gone') })
  $('#stage').inert = to === 'full'; root.toggleAttribute('data-full', to === 'full')
  clearTimeout(noteTimer); if (to !== 'full') { clearInterval(beat); beat = null; market.forget(); setTimeout(settle) } else if (!beat) Object.entries(stopped()).forEach(([k, p]) => resume(k, p))
  render(); measure()
}
function shape(to, at = step, away) {
  if (off || (to === state && at === step)) return
  if (at !== 'end' && to !== 'rest') run = null; if (at !== 'end' || to === 'rest') shown = null
  const from = state, was = step, before = bar.before(), stood = flow.getBoundingClientRect(), wide = flow.offsetWidth, focused = isle.contains(document.activeElement)
  if (from === 'lands') { const x = lands.first(); money.cut(); if (x) lands.landed(x) }
  if (to === 'open' && !(at in WATCH)) lands.reveal()
  const pouring = (from === 'full') !== (to === 'full'), carried = pouring && (from === 'open' || to === 'open')
  if (to === 'full' && from !== 'full') home = from === 'open' ? 'open' : 'rest'
  isle.classList.toggle('carried', carried)
  if (to === 'rest' && was === 'ring') { form.side = 'buy'; sync() }
  if (to !== 'rest' && to !== 'row') agreed = at === 'review' ? agreed ?? market.price(symbol) : null
  const folds = from === to && (was === 'order' && at === 'review' || was === 'review' && at === 'order') && !calm
  closeMenu(false); cancel(isle, flow)
  if (folds) { bar.finish(); (folding ??= fold({ isle, flow, order: $('[data-step=order]'), review: $('[data-step=review]'), room: to === 'open' ? panel : null, ended: () => { folding = null; render(); measure(); if (state === 'open') place(true) } })).leave(was === 'review') }
  const logo = was === 'review' && at === 'ring' && from === to && !calm && carry(flow, $('#i-whose .mark'), () => $('#i-fate .mark'))
  if (folds) $(`[data-step=${at}]`).style.cssText = ''
  if (to === 'rest' && from !== 'row') still = isle.matches(':hover')
  settleInto(to, at, folds); if (to !== 'row') changed = performance.now()
  if (at === 'ring') ring()
  const ms = to === 'full' ? 980 : 840, timing = { duration: calm ? 1 : ms, easing: POUR }
  if (folds) folding.go(at === 'review', before.height)
  else if (pouring) { place(true); isle.animate([{ width: before.width + 'px', height: before.height + 'px', bottom: innerHeight - before.bottom + 'px' }, size()], timing) }
  else if (to !== 'full') place(false, away && was !== 'end')
  if (carried && was === at) {
    const r = flow.getBoundingClientRect()
    flow.animate([{ transform: `translate(${stood.x - r.x}px, ${stood.y - r.y}px) scale(${wide / flow.offsetWidth})` }, { transform: 'none' }], timing)
  }
  if (from === 'full' && to === 'open' && !calm) $('#i-top').animate([{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }], ms)
  if (was !== at && !folds && (from === 'full' || to === 'full')) rise(steps.filter(x => !x.hidden), { y: 10, duration: 420, delay: 60 })
  if (logo) landed = logo()

  if (pouring && !calm) $$('.i-edge', isle).forEach(e => e.animate([{ opacity: 0, '--turn': '200deg' }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .62 }, { opacity: 0, '--turn': '660deg' }], { duration: ms * 1.45, easing: 'cubic-bezier(.35,0,.3,1)' }))
  if (to === 'full' && from !== 'full') {
    term.small(); term.show(symbol); term.tick(); beat = setInterval(tick, 1900); term.enter(ms)
  }
  if (to === 'row') return
  if (to === 'rest' || to === 'note') { if (focused) $('#i-rest').focus({ preventScroll: true }); if (to === 'rest') setTimeout(tell, from === 'full' ? 900 : 500) }
  else if (at !== 'end' || !elsewhere()) { const x = at === 'order' ? was === 'time' ? $('#i-until') : amount : ({ watch: list.focus, rose: () => rose().box }[at] || desk.focus)(at) || steps.find(x => x.dataset.step === at); x.focus({ preventScroll: true }); if (x === amount && was !== at && !(OF[was] !== 'trade' && from === 'open') || from === 'rest' || from === 'row' || !typed && was !== at) x.select?.() }
}
let hot = null
const place = (snap, away) => bar.aim({ mode: state, tool, step, away, hot: state === 'row' ? hot : null }, snap)

const elsewhere = () => { const a = document.activeElement; return a !== document.body && a.nodeName !== 'MAIN' && !isle.contains(a) }, writing = () => elsewhere() && document.activeElement.matches('input, textarea, [contenteditable]')
let later
const say = x => { news.push(x); tell() }
function tell() {
  if (off || state !== 'rest' || run || opening) return
  const { orders, moves } = store.get(), x = [...orders, ...moves].find(x => x.tell); clearTimeout(later); if (x && writing()) later = setTimeout(tell, 400); else if (x) return bar.moving || isle.getAnimations().length ? setTimeout(tell, 100) : opens(x)
  if (lands.first()) return bar.moving || isle.getAnimations().length ? setTimeout(tell, 100) : landing()
  if (!news.length) return
  note(news.shift())
}
function note(x) {
  const words = x.id ? done(x) : x; text('#i-note', words); text('#i-said', words); shape('note')
  noteTimer = setTimeout(() => { text('#i-said', ''); shape('rest') }, 3600)
}

async function landing() {
  const x = lands.first(), what = () => { const s = lands.after(x), n = { cash: s.cash, sale: s.cash, wallet: s.usdc }[x.kind] ?? lands.total(s); return n < x.amount ? null : n }, n = what()
  state = 'lands'; changed = performance.now(); lands.took(x); setTimeout(() => state === 'lands' && bar.strip.line(false, true), 260)
  text('#i-said', `${usd(x.amount)}${TAG[x.kind] === 'USDC' ? ' USDC' : ''} just landed${n === null ? '' : `. ${{ cash: 'Buying power', sale: 'Buying power', wallet: 'Your Petal Wallet' }[x.kind] || 'Your balance'} is ${usd(n)}`}`)
  const trip = money.land({ ...x, tag: TAG[x.kind], now: what }, () => lands.release(x)); render()
  if (!await trip) return
  state = isle.dataset.state = 'rest'; lands.landed(x); render(); setTimeout(tell, 500)
}
let heard = ''
addEventListener('lands', () => {
  const m = latest(), word = m ? progress(m).word.replace(/ \d.*/, '') : ''
  if (word !== heard && !off && !(step in WATCH)) text('#i-said', word); heard = word
  if (state === 'open' && !(step in WATCH && !onWay(WATCH[step]))) lands.reveal()
  follow(); render(); if (lands.first() && !lands.first().told) tell()
})
addEventListener('sent', ({ detail: m }) => { if (state === 'rest' && !off && !run && !m.waited && painted === m.id && !writing()) { bar.strip.run(1, 16); opens(m) } else say(`${usd(m.amount)} sent to ${PEOPLE[m.to][0]}, pretend`) })
let holding = false
function follow() {
  if (off || holding || state !== 'open' && state !== 'full') return
  if (step in WATCH) { if (!onWay(WATCH[step])) state === 'full' ? shape('full', tradeStep()) : setTimeout(() => { if (state === 'open' && step in WATCH && !onWay(WATCH[step])) shape('rest') }, 500); return }
  if (!(step in THEIRS) || state !== 'open' || step === 'check' && desk.still(step)) return
  const at = desk.where(tool); if (at !== step) shape('open', at)
}

function settle(now) {
  for (const [id, what] of due(store.get(), now === true)) ({ fill, part, end: ends })[what](id)
  if (state !== 'full') reach()
}
function ends(id) { const o = find(id); cancelOrder(id); say(`Your ${STOCKS[o.symbol].name} order ended with the day`) }
function part(id) {
  const patch = partly(store.get(), id); if (!patch) return
  store.set(patch); const o = find(id); if (o.state === 'filled') return filledNow(o)
  if (step === 'ring' && ringId === id && (state === 'open' || state === 'full')) opens(o); else if (!run) tell()
}
function fill(id, at) {
  const was = find(id), patch = filled(store.get(), id, at); if (!patch) return

  if (was.side === 'sell' && !rests(was) && !was.why && state !== 'full') { const { dollars, shares, symbol } = patch.orders.at(-1); if (run?.id === id) run = null; return lands.land('sale', dollars, patch, off, { id, symbol, shares }) }
  store.set(patch); filledNow(find(id))
}
function filledNow(o) {
  const { id } = o; if (run?.id === id) return
  if (shown?.id === id && step === 'end' && (state === 'open' || state === 'full')) return through(o)
  if (!off && step === 'ring' && ringId === id && (state === 'open' || state === 'full')) return ring()
  const x = $('#i-told'); if (state !== 'full' || !x.checkVisibility()) return say(o)
  text('#i-told', `${bought(o)} ${o.symbol}`); if (!calm) x.animate([{ opacity: 0 }, { opacity: 1, offset: .06 }, { opacity: 1, offset: .9 }, { opacity: 0 }], 6000); clearTimeout(x.timer); x.timer = setTimeout(() => text('#i-told', ''), 6000)
}
addEventListener('cancel-order', e => cancelOrder(e.detail))
function cancelOrder(id) { const patch = cancelled(store.get(), id); if (patch) store.set(patch); else if (!stop(id)) return; if (ringId === id && step === 'ring') ring(); if (shown?.id === id) away() }
const many = (n, k) => `${shares(n)} of ${k}`, bought = o => `${o.side === 'sell' ? 'Sold' : 'Bought'} ${o.shares ? few(o.shares) : usd(o.dollars)}`
const done = o => { const own = store.get().holdings[o.symbol]; return o.side === 'sell' ? `You sold ${many(o.shares, o.symbol)}` : own ? `You own ${many(own, o.symbol)}` : `You bought ${many(o.shares, o.symbol)}` }
function placeOrder() {
  const d = draft(), { s, sell } = d
  if (step !== 'review' || state === 'rest' || s.account !== 'open' || !d.ok) return
  const o = { id: crypto.randomUUID(), symbol, dollars: d.dollars, state: 'waiting', at: Date.now(), until: form.until, ...sell && { side: 'sell' }, ...d.asks && { type: 'limit', limit: d.at, rests: sell ? d.at > d.p : d.at < d.p }, ...d.shares && { shares: d.shares } }
  if (!rests(o)) o.price = d.p
  if (goes(o) === false) return
  if (typed && !d.shares) spent = true
  form.type = 'market'
}
function goes(o, quick) {
  const lost = store.get().orders.find(x => x.why === 'lost' && x.symbol === o.symbol); if (lost) { opens(lost); return false }
  store.set(placed(store.get(), o, quick)); const now = find(o.id), waits = now.state === 'waiting'
  if (waits && rests(o)) form.tab = 'Orders'
  if (now.state === 'cancelled' || waits && !now.why && !now.next && !quick && (rests(o) || o.side !== 'sell')) { ringId = o.id; return shape(state, 'ring') }
  begin(now)
}

let run = null, shown = null, painted = '', opening = false, waking = false
const E = { head: $('#i-end h2'), sub: $('#i-end p'), where: $('#i-end .where'), two: $('#i-end .two') }
const after = (ms, f) => { const me = run; setTimeout(() => run === me && f(), calm ? Math.min(ms, 400) : ms) }
const amounts = list => list.map(([much, words], i) => `<span class="num">${much[0] === '$' && i === list.length - 1 ? `<b data-sum="${much.slice(1)}"><span data-digit>$</span><span data-digit>${much.slice(1)}</span></b>` : `<b>${much}</b>`}<small>${words}</small></span>`).join('')
const spoken = e => e.head + (e.tag ? `, ${e.tag.toLowerCase()}` : '')
function put(e, plain) {
  E.head.innerHTML = plain ? `${usd(e.n)} ${e.words}` : e.head + (e.tag ? `<mark>${e.tag}</mark>` : ''); E.sub.textContent = plain ? e.doing : e.sub
  E.where.innerHTML = plain ? '' : amounts(e.ends); $('#i-end').ariaLabel = plain ? E.head.textContent : spoken(e)
  E.two.innerHTML = plain ? '' : [['soft', 'i-soft'], ['main', 'bright']].map(([k, c]) => e[k] ? `<button class="${c}" data-fate="${e[k][1]}">${e[k][0]}</button>` : '').join('')
  bar.strip.lay(); if (state === 'full' && step === 'end' && !calm) rise([E.head, E.sub, E.where, E.two], { y: 10, duration: 420, gap: 40 })
}
let clocked = 0
function retell() {
  const o = shown && step === 'end' && find(shown.id); if (!o) return clearInterval(clocked)
  const e = ending(store.get(), o, shown.kind), said = x => JSON.stringify([x.head, x.sub, x.ends, x.main, x.soft]); if (said(e) === said(shown)) return
  shown = e; E.sub.textContent = e.sub; E.head.firstChild.data = e.head; E.where.innerHTML = amounts(e.ends); $('#i-end').ariaLabel = spoken(e); for (const [k, c] of [['soft', '.i-soft'], ['main', '.bright']]) { const b = E.two.querySelector(c); if (b && e[k]) b.textContent = e[k][0] }
  bar.strip.lay(); bar.strip.run(e.to, 11.5); redo()
}
function begin(o, e = ending(store.get(), o)) {
  const full = state === 'full', sale = o.side === 'sell' && !o.why && o.state === 'waiting', total = $('#i-total'), { strip } = bar, slow = ['closed', 'first'].includes(e.kind), to = o.next === 'half' ? .6 : e.to
  run = { ...e, sale }; OF.end = e.order ? 'trade' : 'transfer'; openedAt = route().place; strip.line(!sale || full); const paint = () => { const same = painted === o.id; painted = o.id; strip.look(); strip.colors(e.colors); same ? strip.run(0, 16) : strip.put(0) }; if (step === 'end') render()
  if (full) { paint(); put(run, true); shape('full', 'end') }
  else {
    folding?.end(); if (step === 'review' && o.dollars) { total.dataset.sum = commas(o.dollars.toFixed(2)); total.innerHTML = `<span data-digit>$</span><span data-digit>${total.dataset.sum}</span>` }
    shape('rest', step, true); paint(); delete total.dataset.sum; if (sale) board.show('sale'); if (e.order) { form.side = 'buy'; again() }
  }
  render(); text('#i-said', `${usd(e.n)} ${e.words}, ${e.doing}`)
  after(slow ? 500 : 260, () => {
    if (e.slip) { strip.run(e.slip, 5, 2); after(620, () => { strip.run(0, 7, 2); after(420, finish) }) }
    else if (e.kind || o.next) { strip.run(to, 4); after(to ? 1050 : 700, finish) }
    else { strip.run(1, 3.1); if (!sale || full) after(1650, finish) }
  })
}
function finish() {
  settle(); if (!run) return; const o = find(run.id), kind = o && ending(store.get(), o).kind
  if (o?.state === 'waiting' && !kind) return after(60, finish)
  if (o?.state === 'filled') { if (o.asked) run.n = o.dollars; bar.strip.run(o.asked ? o.dollars / o.asked : 1, 16); run.doing = run.sale ? 'Sold' : 'Yours'; if (state === 'full') put(run, true); text('#i-said', `${usd(run.n)} ${run.words}, ${run.doing}`); render(); return after(1500, rested) }
  if (!kind) return rested()
  if (writing()) return rested()
  run = null; opens(o)
}
const hurry = () => { const o = run && find(run.id); if (o && ending(store.get(), o).kind) { run = null; opens(o) } }
function rested() { run = null; if (state === 'full') leave(); else { render(); setTimeout(tell, 500) } }
function opens(o, room, kind) {
  const e = ending(store.get(), o, kind), open = state === 'open' || state === 'full'; opening = true; waking = !open && !calm; if (o.tell) store.set(told(store.get(), o.id)); if (waking) setTimeout(() => { waking = false; render() }, 260)
  if (painted !== o.id) { painted = o.id; bar.strip.colors(e.colors); bar.strip.put(0) }
  OF.end = e.order ? 'trade' : 'transfer'; openedAt = route().place; put(e); bar.strip.look(e.held ? 'held' : e.lost ? 'lost' : ''); if (e.lost) bar.strip.run(0, 6, 2); else bar.strip.run(e.to, 11.5, 2)
  changed = performance.now(); if (open && step === 'end') { shown = e; redo() } else { shape(room || (state === 'full' ? 'full' : 'open'), 'end'); shown = e }; opening = false
  text('#i-said', `${spoken(e)}. ${e.sub}`); clearInterval(clocked); clocked = setInterval(retell, 1000); if (elsewhere()) return
  (E.two.querySelector('.bright') || $('#i-end')).focus({ preventScroll: true })
}
function through(o) {
  const e = shown = ending(store.get(), o, 'through'); put(e); bar.strip.look(); bar.strip.run(1, 9, 3); text('#i-said', `${e.head}. ${e.sub}`); redo()
  setTimeout(() => shown === e && leave(), calm ? 1500 : 2300)
}
const leave = () => { if (state === 'full') { again(); shape('full', tradeStep()) } else shape('rest') }
const away = () => { shown = null; leave() }
function decide(what) {
  const e = shown; if (!e || step !== 'end') return
  const s = store.get(), o = find(e.id); shown = null
  if (what === 'back') {
    if (e.order) { const patch = cancelled(s, e.id); if (!patch) return leave(); store.set(patch) } else if (!stop(e.id)) return leave()
    run = { ...e, n: e.left, words: e.back === 'Canceled' ? e.words : '', doing: e.back }; bar.strip.look(); bar.strip.run(0, 8); bar.strip.line(true); render()
    if (state === 'full') { put(run, true); redo() } else shape('rest', step, true)
    text('#i-said', `${usd(e.left)}, ${e.back}`); return after(1700, rested)
  }
  if (what === 'more') { const patch = resumed(s, e.id); if (!patch) return leave(); store.set(patch); const now = find(e.id); return begin(now, { ...ending(store.get(), now), n: e.left, to: 1 }) }
  if (what === 'again') {
    against(s, o).forEach(x => cancelOrder(x.id)); const now = store.get(), { why, tell, ...same } = o
    if (o.side === 'sell' ? position(now, o.symbol).free < o.shares - 1e-9 : spare(now) < o.dollars) return leave()
    return goes({ ...same, id: crypto.randomUUID(), state: 'waiting', at: Date.now() }, true)
  }
  leave()
}
$('#i-end').addEventListener('click', e => { const b = e.target.closest('[data-fate]'); if (b) decide(b.dataset.fate) })
$('#i-end').addEventListener('keydown', e => e.repeat && e.preventDefault())
function track() {
  const m = !run && latest(), id = m && (m.kind === 'send' || m.kind === 'back') ? m.id : '', { strip } = bar; if (waking || state === 'lands' || step === 'end' && state !== 'rest') return
  if (id && id !== painted) { painted = id; strip.look(); strip.colors(ending(store.get(), m).colors); strip.put(Date.now() - m.at < 400 ? 0 : progress(m).way) }
  if (id) m.kind === 'send' ? strip.run(1, 3.1) : strip.run(progress(m).way, 3, 0)
  if (!run) strip.line(!!id)
}
const again = () => { if (form.side === 'sell') { if (free() > 1e-9) form.typed.sell = start(free()); else form.side = 'buy' } limit.value = market.price(symbol).toFixed(2); sync() }

const STARTS = [0, .2169, .4004, .5339, .6173, .6673, .7007, .7341, .7674, .8008, .8342, .9009, 1.001, 1.1845, 1.4348]
const POP = [{ transform: 'scale(0)', easing: 'cubic-bezier(.333,0,.081,1)' }, { transform: 'scale(1.05)', offset: .25, easing: EASE.soft }, { transform: 'scale(.97)', offset: .583, easing: EASE.soft }, { transform: 'scale(1)' }]
let ringId, ringShown, lit = 0
function ring() {
  const o = store.get().orders.find(o => o.id === ringId); if (!o) return
  if (ringShown !== ringId) { ringShown = ringId; lit = 0; petals.forEach(p => { cancel(p); p.style.transform = 'scale(0)' }) }
  const fate = o.state === 'filled' ? 'done' : o.state === 'cancelled' ? 'gone' : rests(o) ? 'rests' : '', from = lit; lit = { done: 20, gone: 0, rests: 10 }[fate] ?? 15
  if (lit < from) petals.slice(lit).forEach(p => { cancel(p); p.style.transform = 'scale(0)' })
  petals.slice(from, lit).forEach((p, i) => {
    p.style.transform = 'scale(1)'
    if (!calm) p.animate(POP, { duration: 1001, delay: from ? i * 50 : (STARTS[i] ?? 1.45 + (i - 14) * .05) * 1000, fill: 'backwards' })
  })
  const ringed = $('[data-step=ring]'); ringed.className = fate; $('#i-done').style.visibility = fate ? '' : 'hidden'
  const what = `${o.side === 'sell' ? 'Sell' : 'Buy'} ${o.shares ? many(o.shares, o.symbol) : `${usd(o.dollars)} of ${o.symbol}`}`
  const words = fate === 'done' ? `<b>${done(o)}</b>${o.side === 'sell' ? `<small>+${usd(o.dollars)}</small>` : ''}` : fate === 'rests' ? `<b>Waiting for ${usd(o.limit)}</b><small>${what}</small>` : fate === 'gone' ? `<b>Canceled</b><small>${what}${o.limit ? ` at ${usd(o.limit)}` : ''}</small>` : `<b>Processing</b><small>${what}</small>`, says = $('#i-fate')
  if (draw(says, mark(o.symbol) + words) && fate) { rise([says], { y: 8, delay: 200 }); rise([$('#i-done')], { y: 10, delay: 450 }) }
}

const PLAYS = { settle: ['back', 50], first: ['send', 50, 1], sent: ['send', 50, 0] }
let playing = null
async function play(kind) {
  const me = playing = {}, [what, n, whom] = PLAYS[kind] || ['trade', 100], hold = async (ms, is = 'open') => { await new Promise(r => setTimeout(r, calm ? Math.min(ms, 450) : ms)); return playing === me && !off && state === is }, press = () => steps.find(x => x.dataset.step === step).querySelector('.i-go').click()
  for (let i = 0; !await hold(120, 'rest') || bar.moving || isle.getAnimations().length || route().place !== 'balance'; i++) if (playing !== me || i > 40) return
  if (!await hold(380, 'rest')) return
  open(what); if (!await hold(520)) return
  if (what === 'trade') { typed = true; form.typed.usd = String(n); sync(); redo() } else desk.fill(n, whom)
  if (!await hold(700)) return; press(); if (!await hold(1000)) return; press(); playing = null
}
addEventListener('play', e => play(e.detail))
for (const x of ['pointerdown', 'keydown']) addEventListener(x, e => { if (e.isTrusted) playing = null }, true)

isle.addEventListener('click', e => { if (e.isTrusted && performance.now() - changed < 400) { e.preventDefault(); e.stopPropagation() } }, true)
const back = () => {
  if (step === 'end') return away()
  if (step === 'review' || step === 'time') shape(state, 'order'); else if (step === 'check') desk.back(); else if (step in WATCH && state === 'full') shape(state, tradeStep()); else shape(state === 'full' ? home : 'rest')
}
const on = (q, f) => $(q).onclick = f
on('#i-rest', e => state === 'lands' ? money.hurry() : touched && !worded(e) ? spread(true) : offer()[2]()); on('#i-next', () => gate()[2]())
on('#i-grow', () => shape('full')); on('#i-shrink', () => shape(home)); on('#i-close', () => shape('rest')); on('#i-cancel', back)
on('#i-place', placeOrder); on('#i-done', () => { again(); shape(...state === 'full' ? ['full', tradeStep()] : ['rest']) })
on('#i-send', () => { if (!receive()) return; shape('rest'); board.show('usdc') })
on('#i-copy', async () => {
  const b = $('#i-copy')
  try { await navigator.clipboard.writeText(ADDRESS); b.textContent = 'Copied' }
  catch { getSelection().selectAllChildren($('#i-flow code')); b.textContent = '⌘C to copy' }
  clearTimeout(b.timer); b.timer = setTimeout(() => b.textContent = 'Copy', 1600)
})
$('[data-step=order]').onsubmit = e => { e.preventDefault(); if (!$('#i-check').disabled && performance.now() - changed > 400) shape(state, 'review') }
amount.oninput = () => { typing(amount, { usd: 2, sell: form.whole ? 0 : 4, buy: 0 }[unit()], v => { form.typed[unit()] = v; if (unit() === 'usd') typed = true; bar.arrive(); folding?.end(); sync() }); redo() }
limit.oninput = () => { digits(limit, 2, 9); redo() }
limit.onblur = () => { if (+limit.value) limit.value = (+limit.value).toFixed(2); render() }
limit.value = STOCKS[symbol].price.toFixed(2); sync()
menu(way, { label: 'Buy or sell', items: () => [{ value: 'buy', label: 'Buy' }, { value: 'sell', label: 'Sell', off: !sellable().length }], value: () => form.side, pick: take })
menu(pick, { label: 'Stock', width: 320, search: 'Search', value: () => symbol, pick: choose, items: () => form.side === 'sell'
  ? held(store.get()).map(k => ({ value: k, label: k, note: STOCKS[k].name, icon: mark(k), side: few(position(store.get(), k).shares), group: 'Your shares', off: free(k) <= 1e-9 }))
  : SECTORS.flatMap(g => Object.keys(STOCKS).filter(k => STOCKS[k].sector === g).map(k => ({ value: k, label: k, note: STOCKS[k].name, icon: mark(k), side: usd(market.price(k)), group: g }))) })
menu($('#i-type'), { label: 'Order type', width: 180, items: () => [{ value: 'market', label: 'Market order' }, { value: 'limit', label: 'Limit order' }], value: () => form.type, pick: v => { if (v !== form.type) limit.value = market.price(symbol).toFixed(2); form.type = v; redo() } })
on('#i-all', () => { form.typed.sell = form.whole ? String(Math.floor(free() + 1e-9)) : short(free()); sync(); redo() })
on('#i-more', () => { form.more = !form.more; redo(); if (form.more) rise($('#i-extra').children, { y: 8, duration: 300, gap: 40 }) })
on('#i-until', () => shape(state, 'time')); on('#i-back button', back)
on('#i-part', () => { form.back = null; whole(!form.whole); if (!form.whole) form.until = 'Day'; redo() })
$$('[data-until]', flow).forEach(b => b.onclick = () => { lasts(b.dataset.until); shape(state, 'order') })
on('#i-short', () => { if (!(store.get().usdc > 0)) return open('receive'); const { most } = desk.limits('out'); if (+form.typed.usd > most) { form.typed.usd = String(most); sync() } open('transfer') })
const heads = $$('#i-own [role=tab]'), turn = b => { form.tab = b.id === 'i-orders-tab' ? 'Orders' : 'Position'; render() }
heads.forEach((b, i) => { b.onclick = () => turn(b); b.onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); const to = heads[1 - i]; turn(to); to.focus() } } })
$('#i-orders').addEventListener('keydown', e => e.repeat && e.preventDefault()); on('#i-orders', e => { const b = e.target.closest('[data-id]'); if (!b) return; cancelOrder(b.dataset.id); changed = performance.now(); ($('#i-orders button') || $('#i-orders')).focus({ preventScroll: true }) })
addEventListener('keydown', e => {
  if (off) return
  const menu = e.target.closest?.('.find, #rehearsal')?.querySelector('[aria-expanded=true]')
  if (e.key === 'Escape' && (closeMenu() || step === 'watch' && state === 'open' && list.escape())) return e.stopImmediatePropagation()
  if (e.key === 'Escape' && !menu && (state === 'open' || state === 'full')) { e.stopImmediatePropagation(); if (state !== 'full' || step === 'review' || step === 'time' || !term.small()) back() }
  const typing = e.target.closest?.('input, textarea, select, [contenteditable]')
  if (e.target.closest?.('.i-menu') || e.repeat || e.metaKey || e.ctrlKey || e.altKey || state === 'full' || state === 'open' && step === 'end' || typing && typing.inputMode !== 'decimal') return
  const key = TOOLS.find(([, , k]) => k === e.key.toLowerCase()), on = TOOLS.findIndex(([t]) => bar.hits[t].hit === document.activeElement), by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
  if (key) { e.preventDefault(); if (state !== 'open' || key[0] !== tool) open(key[0]) }
  else if (e.key === '/' && state !== 'open') { e.preventDefault(); spread(true, TOOLS[0][0]); bar.hits[TOOLS[0][0]].hit.focus({ preventScroll: true }) }
  else if (state === 'row' && by && on >= 0) { e.preventDefault(); bar.hits[TOOLS[(on + by + TOOLS.length) % TOOLS.length][0]].hit.focus({ preventScroll: true }) }
  else if (state === 'row' && e.key === 'Escape') { e.stopImmediatePropagation(); spread(false); $('#i-rest').focus({ preventScroll: true }) }
}, true)
addEventListener('pointerdown', e => { if (!isle.contains(e.target)) state === 'open' ? step === 'end' ? away() : shape('rest') : spread(false) })
addEventListener('resize', () => { if (state !== 'full') { folding?.end(); measure(); if (state !== 'lands') bar.fit() } else { render(); term.resize() } }); document.fonts.ready.then(() => state === 'full' || bar.fit())

let near = 0, touched = false, still = false
function spread(on, first = null) { clearTimeout(near); near = 0; if (off || (on ? !['rest', 'note'].includes(state) : state !== 'row')) return; hot = first; shape(on ? 'row' : 'rest') }
const worded = e => state === 'rest' && (isle.classList.contains('carries') || e.clientX < bar.edge() + 14)
isle.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return
  const on = worded(e); isle.classList.toggle('worded', on); if (on) { clearTimeout(near); near = 0; return }
  if (still) { if (still === true) still = [e.clientX, e.clientY]; if (carried() || Math.hypot(e.clientX - still[0], e.clientY - still[1]) < 24) return; still = false } if (state === 'row') { clearTimeout(near); near = 0 } else if (state === 'rest' && !near) near = setTimeout(() => spread(true), 70)
})
isle.addEventListener('pointerleave', e => { still = false; isle.classList.remove('worded'); clearTimeout(near); near = 0; if (e.pointerType === 'mouse' && state === 'row') near = setTimeout(() => spread(false), 260) })
isle.addEventListener('focusout', e => { if (state === 'row' && e.relatedTarget && !isle.contains(e.relatedTarget) && !isle.matches(':hover')) spread(false) })
isle.addEventListener('pointerdown', e => touched = e.pointerType !== 'mouse' && (state === 'rest' || state === 'note'), true)
for (const [t] of TOOLS) {
  const { hit } = bar.hits[t]
  hit.onpointerenter = hit.onfocus = () => { if (state === 'row') bar.hot(hot = t) }
  hit.onclick = () => { if (touched) return spread(true); if (state === 'open' && t === tool && !['time', 'review', 'check'].includes(step)) return shape('rest'); open(t) }
}

function appear(from) {
  cancel(isle); settleInto('rest', step); off = isle.inert = isle.hidden = false; bar.fit(); place(true); money.fit()
  if (calm) return

  if (from === 'claim') [$('#i-top')].forEach(x => x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: EASE.soft }))
  else isle.animate([{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }], { duration: 620, easing: EASE.enter })
}
function disappear() {
  if (off) return
  run = shown = null; if (state === 'lands') shape('rest')
  off = isle.inert = true; $('#stage').inert = false; root.removeAttribute('data-full'); clearTimeout(noteTimer); clearInterval(beat); beat = null
  isle.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 14px' }], { duration: calm ? 1 : 220, fill: 'forwards', easing: 'ease-in' })
    .finished.then(() => { isle.hidden = true; cancel(isle); settleInto('rest', step); place(true) }, () => {})
}
addEventListener('leaving', ({ detail }) => { if (!['app', 'bloom', 'transfer'].includes(detail.name)) disappear() })
addEventListener('arrived', ({ detail }) => {
  if (route().name !== 'app') return detail.name === 'transfer' || (wanted = null)
  if (detail.name !== 'app') return
  if (off) appear(detail.from); else if ((state === 'open' || state === 'full') && route().place !== openedAt) shape('rest')
  render()
  if (detail.from === 'bloom' && lands.going()) board.show('cash')
  if (wanted) { open(wanted); wanted = null } else setTimeout(tell, 700)
})
addEventListener('island', ({ detail }) => { if (off || route().name !== 'app') wanted = detail; else open(detail) })
addEventListener('fresh', () => {
  closeMenu(false); term.fresh(); wanted = ringId = agreed = run = shown = playing = null; opening = waking = false; painted = ''; bar.strip.look(); bar.strip.put(0); bar.strip.line(false, true); typed = spent = false; desk.fresh(); news = []; symbol = 'AAPL'; form = structuredClone(plain); limit.value = STOCKS.AAPL.price.toFixed(2); sync(); text('#i-said', ''); text('#i-told', '')
  if (off) step = 'order'; else shape('rest', 'order')
})

settle(true)
store.on(s => {
  const next = going().length || s.orders.some(o => o.why === 'lost') ? 120 : s.orders.some(o => o.state === 'waiting') ? 1000 : 0
  if (next !== pace) { clearInterval(clock); pace = next; clock = next && setInterval(settle, next) }
  if (shown && step === 'end' && (state === 'open' || state === 'full') && !['sent', 'through'].includes(shown.kind)) { const o = find(shown.id); if (!o || o.state !== 'filled' && ending(s, o).kind !== shown.kind) away() }
  if (form.side === 'sell' && step === 'order' && free() <= 1e-9) { form.side = 'buy'; sync() }
  redo(); follow()
  if (!off && step === 'gate' && (state === 'open' || state === 'full')) tradeStep() === 'gate' ? measure() : shape(state, tradeStep())
})
