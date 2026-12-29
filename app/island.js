import { $, $$, go, route, store, rise, usd, cents, few, calm, EASE, STOCKS, SECTORS, mark, held, position, shares, rests, wording, filled, cancelled } from './core.js'
import * as market from './market.js'
import { menu, closeMenu } from './menu.js'
import { html as FULL, terminal } from './terminal.js'
import { fold, carry } from './grow.js'
import * as lands from './lands.js'
import { lander } from './lands-bar.js'
import { board } from './app.js'

const ARRIVES = 6000, FILLS = 5000
const ADDRESS = '0xPetalDemo00000000000000000000000000'
const PETAL = 'M13.52 47.18h-.1c-.11 0-.22-.03-.32-.09C-4.23 36.23-4.23 10.95 13.1.09 13.2.03 13.31 0 13.42 0h.1c.11 0 .22.03.32.09 17.33 10.86 17.33 36.14 0 47-.1.06-.21.09-.32.09Z'
const svg = (d, size = 16) => `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><path d="${d}"/></svg>`
const ICON = { trade: svg('M1.5 3.5h12M11 1l2.7 2.5L11 6M14.5 12.5h-12M5 10l-2.7 2.5L5 15M7.5 8h1'), usdc: svg('M8 1.5v9M4.5 7 8 10.5 11.5 7M2 14.5h12'), 
  transfer: '<svg class="solid" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 1h3v2.5H23V6h-9.5v14.5H17V23H7v-2.5h3.5V6H1V3.5h9.5zM4 8l3 5.5a3.2 3.2 0 1 1-6 0zm16 0 3 5.5a3.2 3.2 0 1 1-6 0z"/></svg>' }
const DOWN = '<svg class="i-down" viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4"/></svg>', NEXT = svg('m6 3 5 5-5 5'), BACK = svg('M14 8H2m5-5L2 8l5 5'), TICK = svg('m3 8.5 3.5 3.5L13 4.5')
const UNTIL = { Day: 'Cancels end of day', GTC: 'Good until canceled', IOC: 'Immediate or cancel', FOK: 'Fill or kill' }
const GROW = svg('M9.5 6.5 14 2m0 0h-4m4 0v4M6.5 9.5 2 14m0 0h4m-4 0v-4'), CROSS = svg('m3 3 10 10M13 3 3 13')
const row = (name, id, value = '') => `<p><span>${name}</span><span class="num" id="${id}">${value}</span></p>`
const tile = (name, id) => `<div class="i-box"><span>${name}</span><b class="num" id="${id}"></b></div>`

document.body.insertAdjacentHTML('beforeend', `<div id="isle" data-state="rest" hidden>
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <radialGradient id="i-ink" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(13.47 47.18) scale(30.98 44.52)"><stop stop-color="#182f2f"/><stop offset=".121" stop-color="#182f31"/><stop offset=".488" stop-color="#3f4cf2"/><stop offset=".738" stop-color="#e5ebfd"/><stop offset="1" stop-color="#f7aaff"/></radialGradient>
    <path id="i-petal" d="${PETAL}" fill="url(#i-ink)"/></defs></svg>
  <div class="i-edge halo"></div><div class="i-edge"></div><p id="i-said" role="status"></p>
  <div id="i-skin">
    <button class="i-view" id="i-rest" aria-keyshortcuts="T"><i></i><span></span><kbd aria-hidden="true">T</kbd></button>
    <div class="i-view" id="i-note" aria-hidden="true"></div>
    <section class="i-view" id="i-open" role="dialog"><header><i></i><span></span><button class="i-icon" id="i-grow" aria-label="Full screen">${GROW}</button><button class="i-icon" id="i-close" aria-label="Close">${CROSS}</button></header>
      <div id="i-flow">
        <section data-step="receive" tabindex="-1">
          <div class="i-box i-rows">${row('Network', 'i-net', 'Ethereum test network')}<div><code>${ADDRESS}</code><button id="i-copy">Copy</button></div></div>
          <button class="bright" id="i-send">Send me 20 test USDC</button>
          <div id="i-coming"><span class="num"></span><svg viewBox="0 0 356 48" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<use href="#i-petal" x="${i * 30}"/>`).join('')}</svg></div>
        </section>
        <section data-step="money" tabindex="-1" aria-label="Your transfer"><h2 class="num"><span></span><small></small></h2>
          <div class="i-box i-rows" role="status">${['Sending', 'Confirming', 'Converting'].map(x => `<p><span>${x}</span><span class="num"></span></p>`).join('')}</div></section>
        <section data-step="gate" tabindex="-1"><h2></h2><button class="bright" id="i-next"></button></section>
        <form data-step="order">
          <button type="button" class="i-box i-choice" id="i-way"><span></span>${DOWN}</button>
          <button type="button" class="i-box i-choice" id="i-pick"><u></u><b></b><span></span><em class="num"></em>${DOWN}</button>
          <div class="i-box" id="i-sum"><div><button type="button" class="i-drop" id="i-type"><span></span>${DOWN}</button></div>
            <div id="i-much"><label><i>$</i><span class="i-num num"><input inputmode="decimal" autocomplete="off" placeholder="0" aria-describedby="i-line"><s aria-hidden="true"></s></span><em></em></label><button type="button" id="i-all" aria-label="All your shares">All</button></div><small id="i-line" class="num"></small>
            ${row('Number of shares', 'i-gets')}${row('Fees', 'i-fee', usd(0))}${row('Estimated cost', 'i-due')}${row('Estimated proceeds', 'i-earns')}${row('Buying power', 'i-cash')}${row('Remaining shares', 'i-keep')}</div>
          <label class="i-box i-line num" id="i-limit"><span>Limit price</span><b>$<input inputmode="decimal" autocomplete="off" aria-label="Limit price in dollars"></b></label>
          <div class="i-box" id="i-set"><button type="button" class="i-line" id="i-more" aria-expanded="false" aria-controls="i-extra"><span>Settings</span><small></small>${DOWN}</button>
            <div id="i-extra" hidden><button type="button" class="i-line" id="i-until"><span>Time in force<small></small></span>${NEXT}</button>
              <button type="button" class="i-line" id="i-part" role="switch"><span>Fractional shares</span><i></i></button></div></div>
          <button type="button" class="i-line" id="i-short">${svg('M8 1.8a6.2 6.2 0 1 0 0 12.4A6.2 6.2 0 0 0 8 1.8M8 5v3.6m0 2.3v.1')}<span>Insufficient funds</span><b>Fund account</b>${NEXT}</button>
          <button class="bright" id="i-check">Review</button>
        </form>
        <section data-step="time" tabindex="-1" aria-label="Time in force"><div id="i-back"><button class="i-icon" aria-label="Back">${BACK}</button><h2>Time in force</h2></div>
          <div class="i-box" role="group" aria-label="Time in force">${Object.entries(UNTIL).map(([k, words]) => `<button class="i-line" data-until="${k}"><span>${k}<small>${words}</small></span>${TICK}</button>`).join('')}</div></section>
        <section data-step="review" tabindex="-1" aria-labelledby="i-what i-about"><div id="i-whose"><u></u><div><h2 id="i-what"></h2><small id="i-about" class="num"></small></div></div>
          <div class="i-box i-rows">${row('Number of shares', 'i-count')}${row('Sample price', 'i-price')}${row('Limit price', 'i-asks')}${row('Time in force', 'i-stands')}${row('Fees', 'i-fees', usd(0))}${row('', 'i-total')}${row('', 'i-left')}</div>
          <div class="i-pair"><button id="i-cancel">Cancel</button><button class="bright" id="i-place">Place order</button></div></section>
        <section data-step="ring" tabindex="-1"><svg viewBox="-132 -132 264 264" aria-hidden="true">${Array.from({ length: 20 }, (_, k) => `<g transform="rotate(${k * 18}) translate(0 -83.4)"><use href="#i-petal" x="-13.49" y="-47.59" class="track"/><g class="lit"><use href="#i-petal" x="-13.49" y="-47.59" style="--k:${k}"/></g></g>`).join('')}</svg>
          <div id="i-fate" role="status"></div><button class="bright" id="i-done">Done</button></section>
      </div></section>
    <section class="i-view" id="i-full" role="dialog" aria-label="Trade, full screen">
      ${FULL}
    </section>
  </div></div>`)

$('#i-side').innerHTML = `<div id="i-own"><header><div class="i-heads" role="tablist"><button role="tab" id="i-own-tab" aria-controls="i-tiles">Position</button><button role="tab" id="i-orders-tab" aria-controls="i-orders">Orders<span class="num"></span></button></div><p id="i-told" role="status"></p></header>
  <section id="i-tiles" role="tabpanel" aria-labelledby="i-own-tab">${tile('Market value', 'i-worth')}${tile('Gain', 'i-gain')}${tile('Shares', 'i-shares')}${tile('Average', 'i-average')}${tile('Cost', 'i-cost')}</section>
  <section id="i-orders" role="tabpanel" aria-labelledby="i-orders-tab" tabindex="-1"></section></div>`

const isle = $('#isle'), flow = $('#i-flow'), panel = $('#i-open'), steps = [...flow.children], amount = $('#i-sum input'), limit = $('#i-limit input'), pick = $('#i-pick'), way = $('#i-way')
const money = lander({ isle, skin: $('#i-skin'), rest: $('#i-rest'), page: board })
const petals = $$('.lit', flow), text = (q, t) => { const x = $(q, isle); if (x.textContent !== t) x.textContent = t }, draw = (x, html) => x.said !== html && (x.innerHTML = x.said = html)
const root = document.documentElement
let state = 'rest', step = 'order', off = true, symbol = 'AAPL', wanted, sent, openedAt, home = 'rest', changed = 0, noteTimer, beat, clock, news = [], agreed = null

const plain = { side: 'buy', type: 'market', until: 'Day', whole: false, more: false, tab: 'Position', back: null, typed: { usd: '5', buy: '1', sell: '1' } }
let form = structuredClone(plain)
const free = (k = symbol) => position(store.get(), k).free, unit = () => form.side === 'sell' ? 'sell' : form.whole ? 'buy' : 'usd'
const short = n => String(+n.toFixed(4)), start = n => n >= 1 ? '1' : form.whole ? '0' : short(n)
const sellable = () => held(store.get()).filter(k => free(k) > 1e-9).sort((a, b) => free(b) * STOCKS[b].price - free(a) * STOCKS[a].price)
function draft() {
  const s = store.get(), sell = form.side === 'sell', p = agreed ?? market.price(symbol), asks = form.type === 'limit', at = asks ? +limit.value || 0 : p, typed = +amount.value.replace(/,/g, '') || 0, own = free(), left = own - typed

  const all = sell && typed > 0 && own > 1e-9 && (form.whole ? Math.abs(left) < 1e-9 : Math.abs(left) <= 5.1e-5 || left > 0 && left * p < .005), shares = all ? own : typed
  const dollars = unit() === 'usd' ? typed : cents(shares * at + (sell ? s.odd || 0 : 0)), lacks = !sell && dollars > s.cash
  const why = !at ? 'Enter a limit price' : sell && form.whole && own < 1 ? 'Fractional shares are off' : sell && shares > own ? `You can sell ${few(own)}` : typed && dollars < (all ? .01 : 1) ? 'Orders start at $1' : ''
  return { s, sell, p, asks, at, typed, own, dollars, lacks, why, shares: unit() === 'usd' ? 0 : shares, about: at ? typed / (asks ? Math.min(at, p) : p) : 0, ok: typed > 0 && !why && !lacks }
}
const commas = v => { const [whole, part] = String(v).split('.'); return whole.replace(/\B(?=(\d{3})+$)/g, ',') + (part === undefined ? '' : '.' + part) }
const sync = () => amount.value = commas(form.typed[unit()])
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
const going = () => store.get().orders.filter(o => o.state === 'waiting' && !rests(o))
const stopped = () => ({ ...Object.fromEntries(going().map(o => [o.symbol, o.price ?? STOCKS[o.symbol].price])), ...agreed && { [symbol]: agreed } })
function resume(k, p) {
  if (market.price(k) === p) return
  const { candles, tape } = market.book(k), c = candles.at(-1); Object.assign(c, { c: p, h: Math.max(c.h, p), l: Math.min(c.l, p) }); Object.assign(tape[0], { p, up: p >= tape[1].p })
}
function tick() {
  const still = stopped(); new Set([symbol, ...resting().map(o => o.symbol)]).forEach(k => k in still || market.tick(k)); expire()
  reach(); term.tick(); render()
}
function reach() { const still = stopped(); resting().forEach(o => { const p = market.price(o.symbol); if (!(o.symbol in still) && (o.side === 'sell' ? p >= o.limit : p <= o.limit)) fill(o.id, p) }) }

const TAG = { usdc: 'USDC', cash: 'Simulated dollars' }
const rich = () => store.get().cash >= 1, waiting = () => going()[0]
const stockHere = () => { const { name, place } = route(), s = place.split('/').pop(); return name === 'app' && s in STOCKS ? s : null }
function offer() {
  const s = store.get(), stock = stockHere(), money = carried(), trade = () => open('trade')
  if (stock) return ['trade', `Trade ${stock}`, trade]
  if (money) return ['transfer', `${usd(money.amount)} ${money.tag}, ${money.way || 'Just landed'}`, () => open('money')]
  if (!s.usdc && !rich() && !s.orders.some(o => o.state === 'waiting') && !held(s).length) return ['usdc', 'Add USDC', () => open('receive')]
  if (s.usdc && !rich()) return ['transfer', 'Transfer', () => go('transfer')]
  return ['trade', s.orders.some(o => o.state !== 'cancelled') || held(s).length ? 'Trade' : 'Buy your first share', trade]
}
function carried() {
  const s = store.get(), x = lands.first(), run = lands.going()
  if (x && !x.told) return { amount: x.amount, tag: TAG[x.kind] }
  if (run) return { amount: run.amount, tag: run.simulated ? TAG.cash : TAG.usdc, way: run.word }
  if (s.deposit) return { amount: 20, tag: TAG.usdc, way: stage()[0] }
}
function gate() {
  const s = store.get()
  if (s.account === 'opening') return ['Your brokerage account is opening', 'See progress', () => go('kyc')]
  if (s.account !== 'open') return ['Open your brokerage account to trade', s.kyc ? 'Continue' : 'Open account', () => go('kyc')]
  if (lands.going()) return ['Your money is on its way', 'See transfer', () => shape(state, 'money')]
  return [s.cash ? 'Orders start at $1' : 'Add money to trade', ...s.usdc ? ['Transfer USDC', () => go('transfer')] : ['Add USDC', () => open('receive')]]
}
const tradeStep = () => waiting() ? 'ring' : store.get().account === 'open' && (rich() || sellable().length) ? 'order' : 'gate'
function open(what) {
  openedAt = route().place; const here = stockHere(); if (here && here !== symbol) choose(here)
  if (what === 'money' && lands.going()) return shape('open', 'money')
  if (what === 'receive' || what === 'money') return shape('open', 'receive')
  const next = tradeStep()
  if (next === 'ring') ringId = waiting().id
  if (next === 'order') {
    if (!rich() && free() > 1e-9) take('sell')
    form.typed.usd = String(Math.min(form.typed.usd >= 1 ? form.typed.usd : 5, Math.floor(store.get().cash) || 5)); sync()
  }
  shape(what === 'terminal' ? 'full' : 'open', next)
}
function stage() {
  const t = (Date.now() - store.get().deposit.at) / 1000, n = Math.min(12, Math.floor((t - 1.6) / .36))
  return t < .8 ? ['Waiting', 0] : n < 1 ? ['Seen', 0] : [`Confirming ${n} of 12`, n]
}

function render() {
  const s = store.get(), [icon, label] = offer(), spot = $('#i-rest i')
  if (spot.dataset.icon !== icon) spot.innerHTML = ICON[spot.dataset.icon = icon]
  text('#i-rest span', label); isle.classList.toggle('carries', !!carried()); money.carry(stockHere() && (!lands.first() || lands.first().told) ? null : carried())
  const [title, sign] = { receive: ['Add USDC', 'usdc'], money: ['Transfer', 'transfer'] }[step] || ['Trade', 'trade']; if (panel.ariaLabel !== title) { panel.ariaLabel = title; $('header i', panel).innerHTML = ICON[sign] }; text('#i-open header span', title)

  const run = lands.going() || step === 'money' && sent
  if (run) {
    const at = lands.going() ? run.checks < 0 ? 0 : run.checks < 12 ? 1 : 2 : 3; sent = run; text('[data-step=money] h2 span', usd(run.amount)); text('[data-step=money] h2 small', at > 1 ? TAG.cash : TAG.usdc)
    $$('[data-step=money] p', isle).forEach((p, i) => { const is = i < at ? 'done' : i === at ? 'now' : 'later'; if (p.className !== is) { p.className = is; p.lastChild.innerHTML = is === 'done' ? TICK : '' } })
    if (at === 1) text('[data-step=money] .now span:last-child', run.word.startsWith('Still') ? run.word : `${run.checks} of 12`)
  }

  const came = lands.first()?.kind === 'usdc', coming = !!s.deposit || came; $('#i-send').hidden = coming; $('#i-coming').hidden = !coming
  if (coming) { const [words, done] = s.deposit ? stage() : ['Arrived', 12]; text('#i-coming span', words); $$('#i-coming use').forEach((u, i) => u.classList.toggle('on', i < done)) }

  const [why, next] = gate(); text('[data-step=gate] h2', why); text('#i-next', next)
  const d = draft(), { sell, asks, own } = d, usdMode = unit() === 'usd', n = d.shares, left = Math.max(0, own - n), { day } = STOCKS[symbol], called = state === 'full' || d.p !== STOCKS[symbol].price ? 'Price' : 'Sample price'
  text('#i-way span', sell ? 'Sell' : 'Buy'); way.ariaLabel = `Buy or sell: ${sell ? 'Sell' : 'Buy'}`; pick.ariaLabel = `Stock: ${STOCKS[symbol].name}`
  if ($('u', pick).dataset.s !== symbol) { $('u', pick).dataset.s = symbol; $('u', pick).innerHTML = mark(symbol) }
  text('#i-pick b', symbol); text('#i-pick span', STOCKS[symbol].name); text('#i-pick em', `${day < 0 ? '' : '+'}${day.toFixed(2)}%`); $('em', pick).className = `chip num ${day < 0 ? 'down' : 'up'}`
  text('#i-type span', asks ? 'Limit order' : 'Market order'); $('#i-type').ariaLabel = `Order type: ${asks ? 'Limit order' : 'Market order'}`; $('#i-limit').hidden = !asks
  $('#i-much i').hidden = !usdMode; $('#i-all').hidden = !sell; text('#i-much em', usdMode ? 'to buy' : d.typed === 1 ? 'Share' : 'Shares'); amount.ariaLabel = usdMode ? 'Dollars to spend' : `Shares to ${sell ? 'sell' : 'buy'}`
  for (const x of [amount, limit]) x.style.width = Math.max(1, x.value.length) + 'ch'

  const much = amount.closest('label'); if (much.clientWidth) for (let i = 0; i < 4; i++) { much.dataset.fit = i; if (much.scrollWidth <= much.clientWidth) break }
  figure()
  draw($('#i-line'), d.why || `<span>${called}</span> <b></b>`); if (!d.why) text('#i-line b', usd(d.p)); $('#i-line').className = d.why ? 'num no' : 'num'
  for (const [id, on, words] of [['i-gets', usdMode, d.typed ? `About ${few(d.about)}` : '0'], ['i-cash', !sell, usd(s.cash)], ['i-keep', sell, few(left)], ['i-due', !sell, usd(d.dollars)], ['i-earns', sell, usd(d.why && n > own ? 0 : d.dollars)],
    ['i-price', true, usd(d.p)], ['i-asks', asks, usd(d.at)], ['i-stands', asks || form.until !== 'Day', UNTIL[form.until]], ['i-count', !usdMode, few(n)], ['i-total', true, usd(d.dollars)], ['i-left', true, sell ? few(left) : usd(Math.max(0, cents(s.cash - d.dollars)))]]) { text('#' + id, words); $('#' + id).parentNode.hidden = !on }
  $('#i-due').className = d.lacks ? 'num no' : 'num'; $('#i-short').hidden = !d.lacks
  text('#i-more small', form.until === 'Day' ? '' : form.until); $('#i-more').ariaExpanded = form.more; $('#i-extra').hidden = !form.more; text('#i-until small', form.until); $('#i-part').ariaChecked = !form.whole
  $$('[data-until]', flow).forEach(b => b.ariaPressed = b.dataset.until === form.until)
  $('#i-check').disabled = $('#i-place').disabled = !d.ok

  text('#i-what', STOCKS[symbol].name); draw($('#i-whose u'), mark(symbol)); $('[data-step=review]').dataset.into = usdMode ? 'i-total' : 'i-count'
  text('#i-about', usdMode ? `Buying about ${shares(d.about)}` : `You are ${sell ? 'selling' : 'buying'}`)
  $('#i-price').previousSibling.textContent = called; $('#i-total').previousSibling.textContent = `Estimated ${sell ? 'proceeds' : 'cost'}`; $('#i-left').previousSibling.textContent = sell ? 'Remaining shares' : 'Left after'

  const mine = position(s, symbol, market.price(symbol)), { gain } = mine
  text('#i-worth', usd(mine.value)); text('#i-gain', (gain > 0 ? '+' : '') + usd(gain)); text('#i-shares', few(mine.shares)); text('#i-average', mine.cost ? usd(mine.average) : '–'); text('#i-cost', mine.cost ? usd(mine.cost) : '–')

  const list = resting().reverse(), line = (o, end) => { const at = o.price ?? o.limit; return `<p>${mark(o.symbol)}<span class="num">${o.state === 'filled' ? bought(o) : wording({ ...o, type: '' })}<small>${o.symbol}${at ? ` at ${usd(at)}` : ''}</small></span>${end}</p>` }
  draw($('#i-orders'), [...going().map(o => line(o, '<em>Processing</em>')), ...list.map(o => line(o, `<button data-id="${o.id}" aria-label="Cancel: ${wording(o)}, ${STOCKS[o.symbol].name}">Cancel</button>`)),
    ...s.orders.filter(o => o.state !== 'waiting').slice(-3).reverse().map(o => line(o, `<em class="num">${o.state === 'filled' ? usd(o.dollars) : 'Canceled'}</em>`))].join('') || '<small>No orders yet</small>')
  text('#i-orders-tab span', list.length || '')
  for (const [b, name] of [[$('#i-own-tab'), 'Position'], [$('#i-orders-tab'), 'Orders']]) { const on = form.tab === name; b.ariaSelected = on; b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).classList.toggle('away', !on) }
}

let digit = [], shows = null, after = 0
function figure() {
  const says = $('#i-much s'), next = amount.value, em = $('#i-much em'); if (next === shows) return
  const live = !calm && step === 'order' && (state === 'open' || state === 'full') && shows !== null && says.clientWidth + amount.clientWidth > 0
  const was = new Map(live ? digit.map((k, i) => [k, { x: says.children[i].offsetLeft, c: says.children[i].textContent }]) : []), slow = { duration: 260, easing: EASE.enter }
  let d = 0, c = 0; digit = [...next].map(x => x === ',' ? 'c' + c++ : x === '.' ? x : 'd' + d++); shows = next
  says.innerHTML = [...next].map(x => `<span>${x}</span>`).join('')
  if (live) {
    digit.forEach((k, i) => {
      const x = says.children[i], old = was.get(k), same = old?.c === x.textContent; was.delete(k)
      if (!same) x.animate([{ transform: 'translateY(55%)', opacity: 0 }, { transform: 'none', opacity: 1 }], slow)
      else if (Math.abs(old.x - x.offsetLeft) > .5) x.animate([{ transform: `translateX(${old.x - x.offsetLeft}px)` }, { transform: 'none' }], slow)
    })
    for (const { x, c } of was.values()) { const gone = document.createElement('u'); gone.textContent = c; gone.style.left = x + 'px'; says.append(gone); gone.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(45%)', opacity: 0 }], { duration: 160, easing: 'ease-out' }).finished.then(() => gone.remove(), () => {}) }
    if (Math.abs(after - em.offsetLeft) > .5) em.animate([{ transform: `translateX(${after - em.offsetLeft}px)` }, { transform: 'none' }], slow)
  }
  after = em.offsetLeft
}

const POUR = 'cubic-bezier(.62,0,.12,1)', SETTLE = { rest: 440, note: 560, open: 520, full: 980 }
const cancel = (...list) => list.forEach(x => x.getAnimations().forEach(a => a.cancel()))
const size = () => { const { width, height, bottom } = getComputedStyle(isle); return { width, height, bottom } }
const measure = () => isle.style.setProperty('--open', panel.offsetHeight + 'px')
function redo() {
  const before = size(); render()
  if (state !== 'open' || panel.offsetHeight + 'px' === isle.style.getPropertyValue('--open')) return
  folding?.end(); measure(); if (!calm) isle.animate([before, size()], { duration: 260, easing: EASE.resize })
}
let landed, folding = null
function settleInto(to, at, folds) {
  if (!folds) folding?.end()
  landed?.(); landed = null
  state = isle.dataset.state = to; step = isle.dataset.doing = at
  const room = to === 'full' ? $('#i-side') : to === 'open' ? panel : null
  if (room && flow.parentNode !== room) { if (to === 'full') { room.prepend(flow); way.before(pick) } else { room.append(flow); way.after(pick) } }
  if (room && steps.find(x => !x.hidden)?.dataset.step !== at) room.scrollTop = 0
  steps.forEach(x => x.hidden = x.dataset.step !== at)
  $('#stage').inert = to === 'full'; root.toggleAttribute('data-full', to === 'full')
  $('#i-grow').hidden = at === 'receive' || at === 'money'
  clearTimeout(noteTimer); if (to !== 'full') { clearInterval(beat); beat = null; market.forget(); setTimeout(settle) } else if (!beat) Object.entries(stopped()).forEach(([k, p]) => resume(k, p))
  render(); measure()
}
function shape(to, at = step) {
  if (off || (to === state && at === step)) return
  const from = state, was = step, before = size(), stood = flow.getBoundingClientRect(), wide = flow.offsetWidth, focused = isle.contains(document.activeElement)
  if (from === 'lands') { const x = lands.first(); money.cut(); if (x) lands.landed(x) }
  if (to === 'open' && at !== 'money') lands.reveal()
  const pouring = (from === 'full') !== (to === 'full'), carried = pouring && (from === 'open' || to === 'open')
  if (to === 'full' && from !== 'full') home = from === 'open' ? 'open' : 'rest'
  isle.classList.toggle('carried', carried)
  if (to === 'rest' && was === 'ring') { form.side = 'buy'; sync() }
  agreed = at === 'review' ? agreed ?? market.price(symbol) : null
  const folds = from === to && (was === 'order' && at === 'review' || was === 'review' && at === 'order') && !calm
  closeMenu(false); cancel(isle, flow)
  if (folds) (folding ??= fold({ isle, flow, order: $('[data-step=order]'), review: $('[data-step=review]'), room: to === 'open' ? panel : null, ended: () => { folding = null; render(); measure() } })).leave(was === 'review')
  const logo = was === 'review' && at === 'ring' && from === to && !calm && carry(flow, $('#i-whose .mark'), () => $('#i-fate .mark'))
  if (folds) $(`[data-step=${at}]`).style.cssText = ''
  settleInto(to, at, folds); changed = performance.now()
  if (at === 'ring') ring()
  const ms = pouring && to !== 'full' ? 840 : from === to ? 440 : SETTLE[to]
  const timing = { duration: calm ? 1 : ms, easing: pouring ? POUR : to === 'open' && from !== to ? 'cubic-bezier(.2,.9,.2,1)' : EASE.resize }
  if (folds) folding.go(at === 'review', parseFloat(before.height)); else isle.animate([before, size()], timing)
  if (carried && was === at) {
    const r = flow.getBoundingClientRect()
    flow.animate([{ transform: `translate(${stood.x - r.x}px, ${stood.y - r.y}px) scale(${wide / flow.offsetWidth})` }, { transform: 'none' }], timing)
  }
  if (from === 'full' && to === 'open' && !calm) $('header', panel).animate([{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }], ms)
  if (was !== at && !folds && from !== 'rest' && from !== 'note') rise(steps.filter(x => !x.hidden), { y: 10, duration: 420, delay: 60 })
  if (logo) landed = logo()

  if (pouring && !calm) $$('.i-edge', isle).forEach(e => e.animate([{ opacity: 0, '--turn': '200deg' }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .62 }, { opacity: 0, '--turn': '660deg' }], { duration: ms * 1.45, easing: 'cubic-bezier(.35,0,.3,1)' }))
  if (to === 'full' && from !== 'full') {
    term.small(); term.show(symbol); term.tick(); beat = setInterval(tick, 1900); term.enter(ms)
  }
  if (to === 'rest' || to === 'note') { if (focused) $('#i-rest').focus({ preventScroll: true }); if (to === 'rest') setTimeout(tell, from === 'full' ? 900 : 500) }
  else { const x = at === 'order' ? was === 'time' ? $('#i-until') : amount : steps.find(x => x.dataset.step === at); x.focus({ preventScroll: true }); if (x === amount && was !== at || from === 'rest') x.select?.() }
}

const say = x => { news.push(x); tell() }
function tell() {
  if (off || state !== 'rest') return
  if (lands.first()) return isle.getAnimations().length ? setTimeout(tell, 100) : landing()
  if (!news.length) return
  const x = news.shift(), words = x.id ? done(x) : x; text('#i-note', words); text('#i-said', words); shape('note')
  noteTimer = setTimeout(() => { text('#i-said', ''); shape('rest') }, 3600)
}

async function landing() {
  const x = lands.first(), what = () => { const s = lands.after(x), n = x.kind === 'usdc' ? lands.total(s) : s.cash; return n < x.amount ? null : n }, n = what()
  state = 'lands'; changed = performance.now(); lands.took(x)
  text('#i-said', `${usd(x.amount)}${x.kind === 'usdc' ? ' USDC' : ''} just landed${n === null ? '' : x.kind === 'usdc' ? `. Your balance is ${usd(n)}` : `. Buying power is ${usd(n)}`}`)
  const trip = money.land({ ...x, tag: TAG[x.kind], now: what }, () => lands.release(x)); render()
  if (!await trip) return
  state = isle.dataset.state = 'rest'; lands.landed(x); render(); setTimeout(tell, 500)
}
let heard = ''
addEventListener('lands', () => {
  const word = lands.going()?.word.replace(/ \d.*/, '') || ''
  if (word !== heard && !off && step !== 'money') text('#i-said', word); heard = word
  if (step === 'money' && !lands.going()) state === 'full' ? shape('full', tradeStep()) : state === 'open' && setTimeout(() => { if (state === 'open' && step === 'money') shape('rest') }, 500)
  else if (state === 'open') lands.reveal()
  render(); if (lands.first() && !lands.first().told) tell()
})

function settle(now) {
  const s = store.get()
  if (s.deposit && (now === true || Date.now() - s.deposit.at >= ARRIVES)) lands.land('usdc', 20, { deposit: null, usdc: cents(s.usdc + 20) }, now === true)
  expire(); s.orders.filter(o => o.state === 'waiting' && !rests(o) && (now === true || Date.now() - (o.at || 0) >= FILLS)).forEach(o => fill(o.id))
  if (state !== 'full') reach()
  if (s.deposit) render()
}
const expire = () => resting().filter(o => o.until === 'Day' && new Date(o.at).toDateString() !== new Date().toDateString()).forEach(o => cancelOrder(o.id))
function fill(id, at) {
  const patch = filled(store.get(), id, at); if (!patch) return
  store.set(patch); const o = store.get().orders.find(o => o.id === id)
  if (!off && step === 'ring' && ringId === id && (state === 'open' || state === 'full')) return ring()
  const x = $('#i-told'); if (state !== 'full' || !x.checkVisibility()) return say(o)
  text('#i-told', `${bought(o)} ${o.symbol}`); if (!calm) x.animate([{ opacity: 0 }, { opacity: 1, offset: .06 }, { opacity: 1, offset: .9 }, { opacity: 0 }], 6000); clearTimeout(x.timer); x.timer = setTimeout(() => text('#i-told', ''), 6000)
}
addEventListener('cancel-order', e => cancelOrder(e.detail))
function cancelOrder(id) { const patch = cancelled(store.get(), id); if (!patch) return; store.set(patch); if (ringId === id && step === 'ring') ring() }
const count = (n, k) => `${shares(n)} of ${k}`, bought = o => `${o.side === 'sell' ? 'Sold' : 'Bought'} ${o.shares ? few(o.shares) : usd(o.dollars)}`
const done = o => { const own = store.get().holdings[o.symbol]; return o.side === 'sell' ? `You sold ${count(o.shares, o.symbol)}` : own ? `You own ${count(own, o.symbol)}` : `You bought ${count(o.shares, o.symbol)}` }
function placeOrder() {
  const d = draft(), { s, sell } = d
  if (step !== 'review' || s.account !== 'open' || !d.ok) return
  const o = { id: ringId = crypto.randomUUID(), symbol, dollars: d.dollars, state: 'waiting', at: Date.now(), until: form.until, ...sell && { side: 'sell' }, ...d.asks && { type: 'limit', limit: d.at, rests: sell ? d.at > d.p : d.at < d.p }, ...d.shares && { shares: d.shares } }
  const rest = rests(o), gone = rest && (form.until === 'IOC' || form.until === 'FOK')
  if (!rest) o.price = d.p
  if (gone) o.state = 'cancelled'; else if (rest) form.tab = 'Orders'
  store.set({ cash: sell || gone ? s.cash : cents(s.cash - d.dollars), orders: [...s.orders, o] })
  form.type = 'market'; shape(state, 'ring')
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
  const what = `${o.side === 'sell' ? 'Sell' : 'Buy'} ${o.shares ? count(o.shares, o.symbol) : `${usd(o.dollars)} of ${o.symbol}`}`
  const words = fate === 'done' ? `<b>${done(o)}</b>${o.side === 'sell' ? `<small>+${usd(o.dollars)}</small>` : ''}` : fate === 'rests' ? `<b>Waiting for ${usd(o.limit)}</b><small>${what}</small>` : fate === 'gone' ? `<b>Canceled</b><small>${what} at ${usd(o.limit)}</small>` : `<b>Processing</b><small>${what}</small>`, says = $('#i-fate')
  if (draw(says, mark(o.symbol) + words) && fate) { rise([says], { y: 8, delay: 200 }); rise([$('#i-done')], { y: 10, delay: 450 }) }
}

isle.addEventListener('click', e => { if (e.isTrusted && performance.now() - changed < 400) { e.preventDefault(); e.stopPropagation() } }, true)
const back = () => {
  if (step === 'review' || step === 'time') shape(state, 'order'); else if (step === 'money' && state === 'full') shape(state, tradeStep()); else shape(state === 'full' ? home : 'rest')
}
const on = (q, f) => $(q).onclick = f
on('#i-rest', () => state === 'lands' ? money.hurry() : offer()[2]()); on('#i-next', () => gate()[2]())
on('#i-grow', () => shape('full')); on('#i-shrink', () => shape(home)); on('#i-close', () => shape('rest')); on('#i-cancel', back)
on('#i-place', placeOrder); on('#i-done', () => { again(); shape(...state === 'full' ? ['full', tradeStep()] : ['rest']) })
on('#i-send', () => { if (store.get().deposit) return; store.set({ deposit: { at: Date.now() } }); shape('rest'); board.show('usdc') })
on('#i-copy', async () => {
  const b = $('#i-copy')
  try { await navigator.clipboard.writeText(ADDRESS); b.textContent = 'Copied' }
  catch { getSelection().selectAllChildren($('#i-flow code')); b.textContent = '⌘C to copy' }
  clearTimeout(b.timer); b.timer = setTimeout(() => b.textContent = 'Copy', 1600)
})
$('[data-step=order]').onsubmit = e => { e.preventDefault(); if (!$('#i-check').disabled && performance.now() - changed > 400) shape(state, 'review') }
const digits = (x, places, most) => x.value = x.value.replace(/[^\d.]/g, '').replace(places ? new RegExp(`^(\\d*\\.?\\d{0,${places}}).*$`) : /\..*$/, places ? '$1' : '').slice(0, most)
amount.oninput = () => {
  const before = amount.value.slice(0, amount.selectionStart).replace(/[^\d.]/g, '').length
  digits(amount, { usd: 2, sell: form.whole ? 0 : 4, buy: 0 }[unit()], 10); const v = form.typed[unit()] = amount.value; folding?.end(); sync()
  if (document.activeElement === amount) { let i = 0; for (let n = 0; i < amount.value.length && n < Math.min(before, v.length); i++) if (amount.value[i] !== ',') n++; amount.setSelectionRange(i, i) }
  redo()
}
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
on('#i-short', () => store.get().usdc > 0 ? go('transfer') : open('receive'))
const heads = $$('#i-own [role=tab]'), turn = b => { form.tab = b.id === 'i-orders-tab' ? 'Orders' : 'Position'; render() }
heads.forEach((b, i) => { b.onclick = () => turn(b); b.onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); const to = heads[1 - i]; turn(to); to.focus() } } })
on('#i-orders', e => { const b = e.target.closest('[data-id]'); if (!b) return; cancelOrder(b.dataset.id); ($('#i-orders button') || $('#i-orders')).focus({ preventScroll: true }) })
addEventListener('keydown', e => {
  if (off) return
  const menu = e.target.closest?.('.find, #demo')?.querySelector('[aria-expanded=true]')
  if (e.key === 'Escape' && closeMenu()) return e.stopImmediatePropagation()
  if (e.key === 'Escape' && !menu && (state === 'open' || state === 'full')) { e.stopImmediatePropagation(); if (state !== 'full' || step === 'review' || step === 'time' || !term.small()) back() }
  const typing = e.target.closest?.('input, textarea, select, [contenteditable]')
  if (e.key.toLowerCase() === 't' && !typing && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && ['rest', 'note', 'lands'].includes(state)) { e.preventDefault(); carried() && rich() ? open('trade') : offer()[2]() }
}, true)
addEventListener('pointerdown', e => { if (state === 'open' && !isle.contains(e.target)) shape('rest') })
addEventListener('resize', () => { if (state !== 'full') measure(); if (state === 'full') { render(); term.resize() } })

function appear(from) {
  cancel(isle); settleInto('rest', step); off = isle.inert = isle.hidden = false; money.fit()
  if (calm) return

  if (from === 'claim') [...$('#i-rest').children].forEach(x => x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: EASE.soft }))
  else isle.animate([{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }], { duration: 620, easing: EASE.enter })
}
function disappear() {
  if (off) return
  if (state === 'lands') shape('rest')
  off = isle.inert = true; $('#stage').inert = false; root.removeAttribute('data-full'); clearTimeout(noteTimer); clearInterval(beat); beat = null
  isle.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 14px' }], { duration: calm ? 1 : 220, fill: 'forwards', easing: 'ease-in' })
    .finished.then(() => { isle.hidden = true; cancel(isle); settleInto('rest', step) }, () => {})
}
addEventListener('leaving', ({ detail }) => { if (detail.name !== 'app' && detail.name !== 'bloom') disappear() })
addEventListener('arrived', ({ detail }) => {
  if (route().name !== 'app') return wanted = null
  if (detail.name !== 'app') return
  if (off) appear(detail.from); else if ((state === 'open' || state === 'full') && route().place !== openedAt) shape('rest')
  render()
  if (detail.from !== 'app' && lands.going()) board.show('cash')
  if (wanted) { open(wanted); wanted = null } else setTimeout(tell, 700)
})
addEventListener('island', ({ detail }) => { if (off) wanted = detail; else open(detail) })
addEventListener('fresh', () => {
  closeMenu(false); term.fresh(); wanted = ringId = agreed = null; news = []; symbol = 'AAPL'; form = structuredClone(plain); limit.value = STOCKS.AAPL.price.toFixed(2); sync(); text('#i-said', ''); text('#i-told', '')
  if (off) step = 'order'; else shape('rest', 'order')
})

settle(true)
store.on(s => {
  const busy = s.deposit || waiting()
  if (busy && !clock) clock = setInterval(settle, 120); else if (!busy) { clearInterval(clock); clock = null }
  if (form.side === 'sell' && step === 'order' && free() <= 1e-9) { form.side = 'buy'; sync() }
  redo()
  if (!off && step === 'gate' && (state === 'open' || state === 'full')) tradeStep() === 'gate' ? measure() : shape(state, tradeStep())
})
