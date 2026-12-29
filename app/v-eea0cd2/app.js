import { $, $$, calm, STOCKS, PICKS, TRENDING, SECTORS, mark, store, register, go, out, move, rise, usd, today, route, held as owned, position, tied as tiedUp, asides as allAside, holds, spare, trades, earned, wording, shares, rests } from './core.js'
import { waiting as waitsFor } from './fates.js'
import { PEOPLE } from './moves.js'
import { dayWord } from './market.js'
import * as tabs from './tabs.js'
import { smallFlower } from './flower.js'
import { charts } from './charts.js'
import { unfold } from './grow.js'
import * as card from './picks.js'
import { shown as counted } from './lands.js'
const stock = import('./stock.js').catch(e => console.error('stock', e))

const ICONS = {
  bank: '<path d="M12 1 1 6v3h22V6zM3 10.5h3.5V18H3zm5 0h3V18H8zm5 0h3V18h-3zm4.5 0H21V18h-3.5zM1.5 19.5h21V23h-21z"/>',
  wallet: '<path d="M4 1h14v3H4a1 1 0 0 0 0 2h18a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H8a7 7 0 0 1-7-7V4a3 3 0 0 1 3-3m14 11.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4"/>',
  transfer: '<path d="M10.5 1h3v2.5H23V6h-9.5v14.5H17V23H7v-2.5h3.5V6H1V3.5h9.5zM4 8l3 5.5a3.2 3.2 0 1 1-6 0zm16 0 3 5.5a3.2 3.2 0 1 1-6 0z"/>',
  arrow: '<path class="line" d="M3 12h18m-7.5-7.5L21 12l-7.5 7.5"/>',
  back: '<path class="line" d="M21 12H3m7.5-7.5L3 12l7.5 7.5"/>',
  next: '<path class="line" d="m9 5 7 7-7 7"/>',
  plus: '<path class="line" d="M12 3v18M3 12h18"/>',
  search: '<path class="line" d="M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15M16 16l5.5 5.5"/>',
  person: '<path class="line" d="M12 3a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9M4 21.5a8 8 0 0 1 16 0"/>',
  pin: '<path class="line" d="m14.5 2.5 7 7-2.5 1-3.5 3.5-.5 4.5-8-8 4.5-.5L15 6.5zM9 15l-6 6"/>',
  steps: '<path class="line" d="m3 6 2 2 3.5-4M3 17l2 2 3.5-4M13 6.5h8.5M13 17.5h8.5"/>',
  orders: '<path class="line" d="M5 2.5h14v19l-3.5-2.5-3.5 2.5L8.5 19 5 21.5zM9 8h6m-6 4.5h6"/>',
  money: '<path class="line" d="M3 6.5V19a1.5 1.5 0 0 0 1.5 1.5h15A1.5 1.5 0 0 0 21 19V9.5A1.5 1.5 0 0 0 19.5 8H5a2 2 0 0 1 0-4h13M16.5 14.2h.1"/>',
}
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`
const PETAL = '<svg class="step-petal" viewBox="0 0 256 256" aria-hidden="true"><path d="M132.5 163.3C205.3 141.4 256 75.8 256 0H140.9C103.3 0 67.3 15 40.9 41.6 14.7 67.9 0 103.5 0 140.6V256h34.7v-23.9c0-25.6 15.8-44.1 38.5-50.9z"/></svg>'
const chip = n => `<span class="chip num ${n < 0 ? 'down' : 'up'}">${n < 0 ? '' : '+'}${n.toFixed(2)}%</span>`
const money = n => n ? usd(n) : '$0'
const amount = n => n.toLocaleString('en-US', { maximumFractionDigits: 4 })

const lines = {}
export const chart = symbol => lines[symbol] ??= line(symbol)
function line(symbol) {
  const candles = today(symbol), p = [candles[0].o, ...candles.map(c => c.c)], n = p.length - 1
  const top = Math.max(...p), low = Math.min(...p)
  const d = 'M' + p.map((v, i) => `${(i / n * 1000).toFixed(1)} ${(88 - (v - low) / (top - low) * 80).toFixed(2)}`).join('L')
  return `<svg class="spark" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path class="wash" d="${d}V100H0Z"/><path class="ink" d="${d}"/></svg>`
}

function since(s, symbol) {
  const list = trades(s).filter(o => o.symbol === symbol), values = [0]; let n = 0
  for (const o of list) values.push((n += (o.side === 'sell' ? -1 : 1) * (o.shares || o.dollars / STOCKS[symbol].price)) * STOCKS[symbol].price)
  const top = Math.max(...values) || 1, at = i => .3 + .5 * i / list.length, soft = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t) }, first = list[0]
  const height = x => values.reduce((v, to, i) => i ? v + (to - values[i - 1]) * soft((x - at(i - 1)) / .09) : v, 0) / top
  const d = 'M' + Array.from({ length: 201 }, (_, i) => `${i * 5} ${(96 - height(i / 200) * 80).toFixed(2)}`).join('L'), when = first?.at > 1e12 && new Date(first.at)
  return `<svg class="spark since${list.length ? '' : ' none'}" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path class="wash" d="${d}V100H0Z"/><path class="ink" d="${d}"/></svg>${list.length ? `<span class="when num"><i></i><small>Bought${when ? ` ${when.toLocaleString('en-US', when.toDateString() === new Date().toDateString() ? { hour: 'numeric', minute: '2-digit' } : { month: 'short', day: 'numeric' })}` : ''}</small></span>` : ''}`
}

function sums(s) {
  const held = owned(s).map(symbol => { const { shares, value, cost } = position(s, symbol); return { symbol, shares, value, made: cost ? (value / cost - 1) * 100 : 0 } })
  const stocks = held.reduce((a, h) => a + h.value, 0), { gain, put } = earned(s), tied = tiedUp(s)
  const waiting = s.orders.filter(o => o.state === 'waiting' && o.side !== 'sell' && o.why !== 'lost')
  return { held, stocks, waiting, tied, orders: waiting.reduce((n, o) => n + holds(o), 0), total: stocks + tied + s.cash + s.usdc + s.moving, growth: put ? Math.round(gain / put * 1000) / 10 || 0 : 0 }
}
const toDollars = s => s.moves.reduce((n, m) => n - (m.kind === 'back' && !m.why ? m.amount : 0), s.moving), real = s => s.orders.filter(o => o.state === 'waiting' || o.state === 'filled')
function steps(s) {
  const { held, waiting } = sums(s), funded = s.cash > 0 || real(s).length > 0 || held.length > 0, off = toDollars(s) > .005, sent = !s.usdc && s.moves.some(m => m.kind === 'send'), first = waiting[0], bought = trades(s).length > 0
  return [
    { text: 'Petal Wallet', part: +s.wallet, note: s.wallet ? 'Ready' : 'Not claimed yet', go: 'claim' },
    { text: 'ID check', part: s.verified ? 1 : Math.min(s.kyc / 9, .9), note: s.verified ? 'Verified' : s.kyc ? `${s.kyc} of 9 done` : 'Not started', go: 'kyc' },
    { text: 'Brokerage account', part: { none: 0, opening: .5, open: 1 }[s.account], note: { none: 'Not open yet', opening: 'Opening', open: 'Open' }[s.account], go: 'kyc' },
    { text: 'Add USDC', part: s.usdc > 0 || off || sent || funded ? 1 : s.deposit ? .5 : 0, note: s.deposit ? '20 USDC on its way' : off && !s.usdc ? 'Sent' : sent ? 'Set aside' : s.usdc || !funded ? `${amount(s.usdc)} USDC` : s.began === 'bank' ? 'Paid from a bank' : 'Moved into dollars', island: 'receive' },
    { text: 'Transfer into dollars', part: off ? .5 : +funded, note: off ? `${usd(toDollars(s))} on its way` : s.cash ? `${usd(s.cash)} to trade with` : funded ? 'Done' : '$0', island: off ? 'money' : 'transfer' },
    { text: 'Buy your first share', part: held.length || bought ? 1 : first ? .5 : 0, note: held.length ? `${STOCKS[held[0].symbol].name}, ${shares(held[0].shares)}` : first ? `${STOCKS[first.symbol].name}, ${usd(first.dollars)}, waiting` : bought ? 'Done' : 'Not yet', go: 'app/invest' },
  ]
}
const banner = s => s.account === 'open' ? '' : s.account === 'opening' ? 'Opening your account'
  : s.verified ? 'Finish opening your account to trade stocks'
  : s.kyc ? `Continue your ID check, ${s.kyc} of 9` : 'Finish your ID check to trade stocks'

const to = x => x.island ? `data-island="${x.island}"` : `data-go="${x.go}"`
const choices = list => `<div class="choices">${list.map(c => `<button ${to(c)}>${icon(c.icon)}<b>${c.name}</b><small class="num">${c.note}</small>${icon('arrow')}</button>`).join('')}</div>`
const door = (what, says, on) => `<svg class="out" viewBox="0 0 10 10" aria-hidden="true"${on ? '' : ' hidden'}><path d="M2 8 8 2M3 2h5v5"/></svg><button class="door" data-island="${what}" aria-label="${says}"${on ? '' : ' hidden'}></button>`
const aside = (n, what) => `<button class="aside" data-island="aside:${what}"${n ? '' : ' hidden'}>${n ? `Set aside <b>${usd(n)}</b>` : ''}</button>`
const numbers = list => `<dl class="numbers">${list.map(([name, value, up]) => `<div><dt>${name}</dt><dd class="num${up ? ' up' : ''}">${value}</dd></div>`).join('')}</dl>`
const stockRow = symbol => `<li><button data-go="app/stock/${symbol}" aria-label="${STOCKS[symbol].name}, ${usd(STOCKS[symbol].price)}">${mark(symbol)}<b>${symbol}</b><span class="num">${usd(STOCKS[symbol].price)}</span>${chip(STOCKS[symbol].day)}</button></li>`
const byDay = Object.keys(STOCKS).sort((a, b) => STOCKS[b].day - STOCKS[a].day)
const TRENDS = { 'Top gainers': byDay.slice(0, 3), Trending: TRENDING.slice(0, 3), 'Biggest drops': byDay.slice(-3).reverse() }
const trends = `<section class="trends"><header><h2>Market trends <small>Sample prices</small></h2><button data-go="app/stocks">All stocks${icon('arrow')}</button></header>
  <div>${Object.entries(TRENDS).map(([name, list]) => `<section><h3>${name}</h3><ul>${list.map(stockRow).join('')}</ul></section>`).join('')}</div></section>`
const average = pick => pick.stocks.reduce((a, x) => a + STOCKS[x].day, 0) / pick.stocks.length
const EXTRA = Object.keys(PICKS).slice(3)
const art = (id, inner) => `<span class="art ${EXTRA.includes(id) ? 'extra-' + (EXTRA.indexOf(id) + 1) : id}" aria-hidden="true">${id === 'web3' ? '<img src="art/flower-05.svg" alt="">' : ''}</span>${inner}`
const listed = x => `<li data-sector="${STOCKS[x].sector}"><button data-go="app/stock/${x}">${mark(x)}<span><b>${STOCKS[x].name}</b><small>${x}</small></span>${chart(x)}<span class="worth"><b class="num">${usd(STOCKS[x].price)}</b>${chip(STOCKS[x].day)}</span></button></li>`
const picks = title => `<section class="picks"><header>${title}<div><button data-slide="-1" aria-label="Previous picks">${icon('back')}</button><button data-slide="1" aria-label="More picks">${icon('arrow')}</button></div></header>
  <div class="row">${Object.entries(PICKS).map(([id, p]) => `<button data-go="app/picks/${id}">${art(id, `<b>${p.name}</b><small class="num">${p.stocks.length} picks <i>${average(p) < 0 ? '' : '+'}${average(p).toFixed(2)}%</i></small>${icon('arrow')}`)}</button>`).join('')}</div></section>`
const band = ({ symbol, value, note, made = 0, line }) => `<li><button data-go="app/stock/${symbol}">${mark(symbol)}<span><b>${STOCKS[symbol].name}</b><small class="num">${note}</small></span>${line || chart(symbol)}
  <span class="worth"><b class="num">${usd(value)}</b>${Math.abs(made) >= .005 ? chip(made) : ''}</span></button></li>`

const PAGES = {
  balance(s) {
    const { total, stocks, growth } = sums(s), empty = !total
    const account = s.account === 'open' ? { go: 'app/invest', icon: 'bank', name: 'Buy a stock', note: `${money(s.cash)} to trade with` }
      : { go: 'kyc', icon: 'bank', name: s.account === 'opening' ? 'Your account' : 'Open your account', note: s.account === 'opening' ? 'Opening' : s.verified ? 'Verified' : s.kyc ? `${s.kyc} of 9 done` : 'Takes 9 steps' }
    const add = { island: 'receive', icon: 'wallet', name: 'Add USDC', note: 'Into your Petal Wallet' }, transfer = { island: 'transfer', icon: 'transfer', name: 'Transfer', note: 'USDC into dollars' }
    return { glow: empty, html: (empty ? '<p class="label">Your balances are empty</p><h1>Add money to your Petal account to start trading stocks or exploring crypto.</h1>'
      : '<div data-chart="all"></div>')
      + (empty ? choices([add, transfer, account]) : '')
      + numbers([['Buying power', `<span>${money(s.cash)}</span>${door('back', 'Dollars into USDC', s.account === 'open' && spare(s) >= 1)}${aside(tiedUp(s, 'aside:cash'), 'cash')}`], ['Petal Wallet', `<span>${money(s.usdc)}</span>${door('send', 'Send USDC', s.usdc >= 1)} <sup>USDC</sup>${aside(tiedUp(s, 'aside:usdc'), 'usdc')}<span class="aside"${s.moving ? '' : ' hidden'}>${s.moving ? `${usd(s.moving)} on its way` : ''}</span>`], ['Stocks', money(stocks)], ['Brokerage growth', `${growth}%`, growth ? growth > 0 : undefined]])
      + (empty ? '' : choices([add, transfer, account])) + trends }
  },
  invest(s) {
    const { held, stocks, waiting, orders } = sums(s), all = held.length + waiting.length
    if (!all) return { glow: true, html: '<p class="label">You don’t have any shares yet</p>' + picks('<h1>Check our Petal Picks to get started trading</h1>') + trends }
    const bands = [...held.map(h => ({ ...h, note: shares(h.shares) })), ...waiting.map(o => ({ symbol: o.symbol, value: holds(o), note: waitsFor(o) }))]

    const top = held.length > 1 || held.length && s.days ? '<div data-chart="stocks"></div>'
      : `<p class="label">${held.length ? 'Your stocks' : 'Waiting to go through'}</p><h1 class="big num">${usd(held.length ? stocks : orders)}</h1><p class="power">Buying power <b class="num">${money(s.cash)}</b></p>`
    return { html: `<div class="mine">${top}
      <ul class="bands ${all === 1 ? 'one' : ''}">${bands.map(b => band(all === 1 ? { ...b, line: since(s, b.symbol) } : b)).join('')}</ul></div>` + picks('<h2>Petal Picks</h2>') + trends }
  },
  crypto(s) {
    return { glow: !s.usdc, html: (s.usdc ? `<p class="label">In your Petal Wallet</p><h1 class="big num">${usd(s.usdc)} <sup>USDC</sup></h1>`
      : '<p class="label">You don’t have any crypto in Petal yet</p><h1 class="short">Add USDC to your Petal account</h1>')
      + `<div class="wallets"><div class="wallet-tile"><span aria-hidden="true"><i></i></span><b>Petal Wallet</b><small class="num">${s.wallet ? `${amount(s.usdc)} USDC` : 'Not claimed yet'}</small></div>
        ${s.wallet ? `<button data-island="receive"><span>${icon('plus')}</span><b>Add USDC</b></button>` : `<button data-go="claim"><span>${icon('arrow')}</span><b>Claim wallet</b></button>`}
        ${s.usdc ? `<button data-island="transfer"><span>${icon('transfer')}</span><b>Transfer</b></button>` : ''}</div>` + trends }
  },
  stocks(s, sector) {
    const all = Object.keys(STOCKS), list = sector ? all.filter(x => STOCKS[x].sector === sector) : all
    return { html: `<button class="back" data-go="app/invest">${icon('back')}Back</button><h1>${sector || 'All stocks'}</h1>
      <div class="sectors" role="group" aria-label="Kinds of stock">${['', ...SECTORS].map(k => `<button data-go="app/stocks${k && '/' + k}" aria-pressed="${k === (sector || '')}">${k || 'All'}</button>`).join('')}</div>
      <div class="list-head"><span>${list.length} ${list.length === 1 ? 'stock' : 'stocks'}</span><small>Sample prices</small></div><ul class="bands">${list.map(listed).join('')}</ul>` }
  },
  picks(s, id) {
    const p = PICKS[id]
    return { html: `<button class="back" data-go="app/invest">${icon('back')}Back</button><header class="cover">${art(id, `<h1>${p.name}</h1>`)}</header>
      <div class="list-head"><span>${p.stocks.length} picks</span>${chip(average(p))}<small>Sample prices</small></div>
      <ul class="bands">${p.stocks.map(listed).join('')}</ul>` }
  },
}
const heldRow = m => `<li><button data-island="aside:${m.id}"><i class="mark goes">${icon('transfer')}</i><b>${m.kind === 'back' ? 'Into USDC' : PEOPLE[m.to][0]}, <span class="num">${usd(m.amount)}</span></b><small>${m.kind === 'back' ? 'Leaves' : 'Pretend send, leaves'} ${dayWord(m.due)}</small>${icon('arrow')}</button><button class="undo" data-cancel="${m.id}" aria-label="Cancel: ${usd(m.amount)} ${m.kind === 'back' ? 'into USDC' : `to ${PEOPLE[m.to][0]}`}">Cancel</button></li>`
const said = o => o.state === 'refused' ? 'Turned down' : o.state === 'waiting' && o.why ? (o.got ? `Got ${usd(o.got.dollars)} so far` : waitsFor(o)) + (o.side === 'sell' ? `, ${wording(o).replace(/^./, c => c.toLowerCase())}` : '') : o.state === 'filled' ? o.side === 'sell' ? 'Sold' : 'Bought' : (o.state === 'waiting' ? 'Waiting' : 'Canceled') + (o.type === 'limit' || o.side === 'sell' ? `, ${wording(o).replace(/^./, c => c.toLowerCase())}` : '')
const TABS = {
  steps: ['Your summary', s => { const list = steps(s), next = list.findIndex(x => x.part < 1)
    return `<ol>${list.map((x, i) => `<li class="${x.part === 1 ? 'done' : i === next ? 'next' : ''}">${x.part === 1 ? `<div>${PETAL}<b>${x.text}</b><small class="num">${x.note}</small></div>` : `<button ${to(x)}>${PETAL}<b>${x.text}</b><small class="num">${x.note}</small>${icon('arrow')}</button>`}</li>`).join('')}</ol>` }],
  orders: ['Your orders', s => s.orders.length || s.moves.some(m => m.why) ? `<ol>${s.moves.filter(m => m.why).reverse().map(heldRow).join('')}${s.orders.map(o => `<li><button data-go="app/stock/${o.symbol}">${mark(o.symbol)}<b>${STOCKS[o.symbol].name}${['cancelled', 'refused'].includes(o.state) ? '' : `, <span class="num">${usd(o.dollars)}</span>`}</b><small class="num">${said(o)}</small>${icon('arrow')}</button>${o.state === 'waiting' && (rests(o) || o.why && o.why !== 'lost') ? `<button class="undo" data-cancel="${o.id}" aria-label="Cancel: ${wording(o)} ${o.symbol}">Cancel</button>` : ''}</li>`).reverse().join('')}</ol>` : '<p>No orders yet</p>'],
  money: ['Your money', s => { const { stocks, tied } = sums(s); return `<ol>${[['Buying power', s.cash, 'app/balance'], ['USDC', s.usdc, 'app/crypto'], ['Stocks', stocks, 'app/invest'], ['Becoming dollars', toDollars(s), 'money'], ['Becoming USDC', s.moving - toDollars(s), 'money'], ['Set aside', tied, 'aside']].filter(([, n], i) => i < 3 || n).map(([name, n, page]) => `<li><button ${page.includes('/') ? 'data-go' : 'data-island'}="${page}"><b>${name}</b><small class="num">${money(n)}</small>${icon('arrow')}</button></li>`).join('')}</ol>` }],
}
const LABELS = { steps: 'Next steps', orders: 'Orders', money: 'Money' }

const html = `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="stock-ink" gradientUnits="userSpaceOnUse" x2="1000"><stop stop-color="#182f2f"/><stop offset=".35" stop-color="#3e4bf3"/><stop offset="1" stop-color="#e91fff"/></linearGradient><linearGradient id="stock-wash" gradientUnits="userSpaceOnUse" x2="1000"><stop stop-color="#8d96fa"/><stop offset=".35" stop-color="#3e4bf3"/><stop offset="1" stop-color="#e91fff"/></linearGradient>
    <linearGradient id="stock-fade" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="stock-mask" maskContentUnits="objectBoundingBox"><path fill="url(#stock-fade)" d="M0 0h1v1H0z"/></mask></defs></svg>
  <div class="banner"><button data-go="kyc"><i>${icon('bank')}</i><span></span>${icon('next')}</button></div>
  <header class="bar">
    <button class="home" data-go="app/balance" aria-label="Petal"><img src="art/petal-symbol.svg" alt="" width="20" height="20"></button>
    <nav aria-label="Main">${[['Balance', 'balance'], ['Stocks', 'invest'], ['Crypto', 'crypto']].map(([x, at]) => `<button data-go="app/${at}">${x}</button>`).join('')}</nav>
    <div class="find">${icon('search')}<input role="combobox" aria-label="Search stocks" aria-expanded="false" aria-controls="found" aria-autocomplete="list" placeholder="Search" autocomplete="off" spellcheck="false"><kbd>⌘K</kbd><ul id="found" role="listbox" aria-label="Stocks" hidden></ul></div>
    <div class="account"><button aria-label="Account" aria-expanded="false">${icon('person')}</button><div hidden><p><b>Rose Testperson</b><small>rose@example.com</small></p><button data-go="kyc">ID check <small></small></button><button data-reset>Start over</button></div></div>
  </header>
  <div class="body">
    <div class="glow" aria-hidden="true"></div>
    <main tabindex="-1"><div class="page own"></div></main>
    <aside aria-label="Your summary">
      <div class="rail">${Object.keys(TABS).map(t => `<button data-tab="${t}" aria-label="${LABELS[t]}">${icon(t)}</button>`).join('')}</div>
      <div class="panel"><header><h2></h2><button class="pin" aria-label="Keep beside the page">${icon('pin')}</button></header><div class="list"></div></div>
    </aside>
  </div>`

let el, view, page, now = 'invest', drawn, stockShown
const valid = place => {
  const [kind, id] = place.split('/')
  return kind === 'stock' ? id in STOCKS : kind === 'picks' ? id in PICKS : kind === 'stocks' ? !id || SECTORS.includes(id) : kind in PAGES
}
let chartOf = null, turning = false
function chartUp() {
  const slot = $('[data-chart]', page), kind = slot?.dataset.chart
  if (!kind) return chartOf?.leave()
  const c = chartOf ??= charts({ stocksOnly: kind === 'stocks' }), old = c.el.parentNode
  if (old !== slot) { if (old) old.style.height = old.offsetHeight + 'px'; slot.append(c.el) }
  if (!turning && !tabs.busy()) c.sink(0)
  c.update(counted(), { landed: ON_TOTAL.includes(board.flying), only: kind === 'stocks', tab: turning })
}
function draw(live) {
  const [kind, id] = now.split('/')
  $$('nav button', el).forEach(b => b.dataset.go === 'app/' + ({ stock: 'invest', stocks: 'invest', picks: 'invest' }[kind] || kind) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'))
  page.classList.toggle('own', kind !== 'stock')
  if (kind === 'stock') { drawn = null; el.classList.remove('glows'); chartUp(); return false }
  const next = PAGES[kind](counted(), id), slid = $('.row', page)?.scrollLeft
  el.classList.toggle('glows', !!next.glow)
  if (next.html === drawn) { chartUp(); return false }
  if (live && drawn) { const made = document.createElement('div'); made.innerHTML = next.html; if (twins(page, made)) { drawn = next.html; patch(page, made); chartUp(); arrows(); return 'patched' } }
  if (!turning) tabs.end(); page.innerHTML = drawn = next.html; chartUp()
  if (slid) $('.row', page)?.scrollTo({ left: slid, behavior: 'instant' })
  arrows(); return true
}

const kin = (a, b) => a.nodeName === b.nodeName && a.classList[0] === b.classList[0] && a.dataset.chart === b.dataset.chart, twins = (a, b) => a.children.length === b.children.length && [...a.children].every((x, i) => kin(x, b.children[i]))
const DOLLARS = /^\s*\$[\d,]+(\.\d\d)?\s*$/, worth = t => +t.replace(/[$,\s]/g, '')
function patch(a, b) {
  if (a.nodeName !== b.nodeName) return a.replaceWith(b)
  if (a.nodeType === 3) return void ((a.says ?? a.data) === b.data || count(a, b.data))
  if (a.dataset.chart) return
  for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value)
  for (const { name } of [...a.attributes]) if ((name.startsWith('data-') || name === 'hidden') && !b.hasAttribute(name)) a.removeAttribute(name)
  const from = [...a.childNodes], to = [...b.childNodes]
  from.length === to.length ? from.forEach((x, i) => patch(x, to[i])) : a.replaceChildren(...to)
}
function count(node, says) {
  const from = worth(node.data), to = worth(says), money = DOLLARS.test(node.data) && DOLLARS.test(says), t0 = performance.now(); node.says = says
  if (calm || !money || board.flying && node.parentNode === board.number(board.flying)) return node.data = says
  const step = now => { if (node.says !== says || !node.isConnected) return; const t = Math.min(1, Math.max(0, now - t0) / 700); node.data = t < 1 ? says.replace(/\$[\d,.]+/, usd(from + (to - from) * (1 - (1 - t) ** 4))) : says; if (t < 1) requestAnimationFrame(step) }
  requestAnimationFrame(step)
}

const onBalance = () => route().name === 'app' && now === 'balance' && !!page, empty = () => onBalance() && !$('[data-chart]', page), asides = new WeakMap
const clear = (r, wide) => r.right < (innerWidth - wide) / 2 || r.left > (innerWidth + wide) / 2
const inside = x => { const r = x?.getBoundingClientRect(), top = view.getBoundingClientRect().top; return !!r?.height && r.top >= top - 4 && r.bottom <= innerHeight - 100 }
const words = x => { const r = document.createRange(); r.selectNodeContents(x); return r.getBoundingClientRect() }
const ON_TOTAL = ['usdc', 'bank']
export const board = {
  flying: '',
  number: kind => onBalance() ? !ON_TOTAL.includes(kind) ? $$('.numbers dd > span', page)[+(kind === 'wallet')] : chartOf?.total() && page.contains(chartOf.el) ? chartOf.total() : null : null,
  sees: kind => ON_TOTAL.includes(kind) && empty() ? inside($('h1', page)) : inside(board.number(kind)),
  soon: kind => ON_TOTAL.includes(kind) && empty(),
  parts(kind) {
    if (board.soon(kind)) return { out: [$('.label', page), $('h1', page)], aside: [] }
    const x = board.number(kind); if (!x) return { out: [], aside: [] }
    if (ON_TOTAL.includes(kind)) return { out: [x], aside: [$('.under', chartOf.el)] }
    if (!asides.has(x)) { const me = x.getBoundingClientRect(), mid = innerWidth / 2; asides.set(x, $$('.numbers > div', page).filter(d => { const r = d.getBoundingClientRect(); return !d.contains(x) && r.left > me.left && r.left < mid && r.top >= me.top - 60 })) }
    return { out: [x], aside: asides.get(x) }
  },

  show(kind) {
    const x = onBalance() && (board.soon(kind) ? $('h1', page) : board.number(kind)); if (!x) return
    const r = x.getBoundingClientRect(), top = view.getBoundingClientRect().top, low = innerHeight - (clear(words(x), 520) ? 126 : 256)
    if (r.top < top || r.bottom > low) view.scrollBy({ top: r.top < top ? r.top - top - 48 : r.bottom - low, behavior: calm ? 'instant' : 'smooth' })
  },
}

function arrows() {
  const row = $('.row', page); if (!row) return
  const [back, more] = $$('[data-slide]', page), end = row.scrollWidth - row.clientWidth
  back.disabled = row.scrollLeft < 4; more.disabled = row.scrollLeft > end - 4
  row.classList.toggle('more', !more.disabled)
}

const seen = {}

let pickFrom = null, pressed = null, opened = null, kept = null, moving = null
const alike = ({ kind, symbol }) => $$(`.${kind} li [data-go="app/stock/${symbol}"]`, page), rowOf = r => alike(r)[r.n] || alike(r)[0]
function press(b, path) {
  const box = b.closest('.bands, .trends'); pressed = null
  if (!box || !path.startsWith('app/stock/') || now.startsWith('picks/')) return
  const r = { place: now, symbol: path.slice(10), kind: box.matches('.bands') ? 'bands' : 'trends' }; pressed = { ...r, n: alike(r).indexOf(b) }
}
const sameRow = (a, b) => a && b && ['place', 'symbol', 'kind', 'n'].every(k => a[k] === b[k])
function onScreen(row) { const r = row?.getBoundingClientRect(), v = view.getBoundingClientRect(); return r?.height && r.bottom > v.top + r.height / 2 && r.top < v.bottom - r.height / 2 }
async function openRow(ask) {
  const again = moving && sameRow(ask, moving.ask), made = again ? moving.stock : (await stock)?.stockPage(ask.symbol), row = rowOf(ask); if (!made) return false
  kept = { page, html: drawn, slid: $('.row', page)?.scrollLeft }; now = 'stock/' + ask.symbol; opened = ask; stockShown = made
  if (route().place === now) history.replaceState({ ...history.state, row: ask }, '')
  if (!again) {
    const sheet = document.createElement('div'), over = moving; sheet.className = 'page'; sheet.append(made.el)
    moving = unfold(view, { list: page, sheet, row, stock: made, over, ended }); moving.ask = ask
  }
  page = moving.sheet; moving.open(); draw(); return true
}
const ended = x => { if (moving === x) moving = null }
function closeRow(place) {
  const ask = opened, old = kept; let there
  moving ??= unfold(view, { list: old.page, sheet: page, stock: stockShown, ended }); moving.ask = ask
  page = old.page; now = place; drawn = old.html; stockShown = opened = kept = null
  there = moving.close(seen[place] || 0, () => { const changed = draw(); if (old.slid) $('.row', page)?.scrollTo({ left: old.slid, behavior: 'instant' }); return [changed, rowOf(ask)] })
  if (!there) rise([page], { y: 8, duration: 380 })
  arrows(); return rowOf(ask)
}

let landing = false
const slid = {}, cardOf = (id, at = page) => $(`.row [data-go="app/picks/${id}"]`, at)
function pickTo(place) {
  const opens = place.startsWith('picks/'), id = (opens ? place : now).slice(6), old = page, r = old.getBoundingClientRect(), was = { x: r.x, y: r.y, width: r.width }, from = card.now(), hadFocus = [view, document.body].includes(document.activeElement) || old.contains(document.activeElement)
  card.end(); if (opens) slid[now] = was.slid = $('.row', old).scrollLeft
  page = document.createElement('div'); page.className = 'page'; view.style.transition = 'none'; view.replaceChildren(page); now = place; drawn = null; draw(); view.scrollTop = opens ? 0 : seen[place] || 0
  if (!opens && slid[place]) $('.row', page)?.scrollTo({ left: slid[place], behavior: 'instant' }); arrows()
  const face = cardOf(id, opens ? old : page); if (!opens && !onScreen(face)) { view.style.transition = ''; return rise([page], { y: 8, duration: 380 }) }
  card.change(view, { list: opens ? old : page, sheet: opens ? page : old, card: face, to: +opens, was, from, landed: () => { if (!opens && [view, document.body].includes(document.activeElement)) { landing = true; face.focus({ preventScroll: true }); landing = false } } }); view.offsetWidth; view.style.transition = ''
  if (hadFocus) view.focus({ preventScroll: true })
}

const TABBED = ['balance', 'invest', 'crypto']
function turnTo(place) {
  const was = tabs.look(view, page, chartOf), hadFocus = page.contains(document.activeElement); seen[now] = view.scrollTop
  page = document.createElement('div'); page.className = 'page'; view.append(page); now = place; drawn = null; turning = true; draw(); turning = false; view.scrollTop = 0
  tabs.change(view, was, page, chartOf); arrows(); if (hadFocus) view.focus({ preventScroll: true })
}

async function open(place, from) {
  if (from === 'app' && !calm && !stockShown && !moving && TABBED.includes(now) && TABBED.includes(place)) { pressed = null; card.end(); return turnTo(place) }
  tabs.end()
  const deeper = now.includes('/'), hadFocus = page.contains(document.activeElement), symbol = place.startsWith('stock/') && place.slice(6)
  const ask = pressed || history.state?.row, here = from === 'app' && !calm; pressed = null
  seen[now] = view.scrollTop
  const face = calm && now.startsWith('picks/') && place === pickFrom && now.slice(6); if (place.startsWith('picks/') && !now.includes('/')) pickFrom = now
  if (here && symbol && ask?.place === now && ask.symbol === symbol && onScreen(rowOf(ask)) && await openRow(ask)) { if (hadFocus) view.focus({ preventScroll: true }); return }
  if (here && stockShown && opened?.place === place) { const held = hadFocus || [view, document.body].includes(document.activeElement), row = closeRow(place); if (held) (row || view).focus({ preventScroll: true }); return }
  if (here && !stockShown && (place.startsWith('picks/') && !now.includes('/') && onScreen(cardOf(place.slice(6))) || now.startsWith('picks/') && place === pickFrom)) { moving?.end(); return pickTo(place) }
  card.end()
  if (moving) { const m = moving; moving = null; if (stockShown && !calm) { m.layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }); setTimeout(m.end, 160) } else m.end() }
  const back = calm && opened?.place === place && opened, row = calm && symbol && ask?.place === now && ask.symbol === symbol ? ask : null; opened = row; kept = null
  if (stockShown) { const old = stockShown; stockShown = null; await old.leave?.() }
  now = place
  if (symbol) {
    const made = (await stock)?.stockPage(symbol)
    draw(); page.replaceChildren(...made ? [made.el] : [])
    stockShown = made; made?.enter?.()
  } else { drawn = null; draw(); rise([page], { y: 8, duration: 380 }) }
  view.scrollTop = deeper && !place.includes('/') ? seen[place] || 0 : 0
  if (face && (hadFocus || [view, document.body].includes(document.activeElement))) { landing = true; (cardOf(face) || view).focus({ preventScroll: true }); landing = false; return }
  if (hadFocus || back && [view, document.body].includes(document.activeElement)) (back && rowOf(back) || view).focus({ preventScroll: true })
}

function mount(section) {
  el = section; view = $('main', el); page = $('.page', el)
  const aside = $('aside', el), find = $('.find input', el), found = $('#found'), [person, menu] = $('.account', el).children


  const wide = matchMedia('(min-width: 1200px)'), flower = smallFlower()
  let pinned = true, unfolded = wide.matches, tab = ''
  addEventListener('fresh', () => tab = '')
  $('.panel h2', el).after(flower)
  const beside = () => unfolded && pinned && wide.matches
  function layout() {
    if (el.classList.contains('beside') !== beside()) moving?.end(), card.end(), tabs.end()
    el.classList.toggle('unfolded', unfolded); el.classList.toggle('beside', beside())
    $('.panel', el).inert = !unfolded
    $('.pin', el).ariaPressed = beside(); $('.pin', el).hidden = !wide.matches
    $$('[data-tab]', el).forEach(b => b.ariaPressed = unfolded && b.dataset.tab === tab)
  }
  function fill() {
    if (!tab) { tab = steps(store.get()).every(x => x.part === 1) ? 'orders' : 'steps'; layout() }
    const [title, body] = TABS[tab], s = counted(), next = body(s), list = $('.list', el), made = document.createElement('div'); made.innerHTML = next
    const same = $('.panel h2', el).textContent === title && list.children.length; $('.panel h2', el).textContent = title
    if (list.said !== next) { list.said = next; same ? patch(list, Object.assign(made, { className: 'list' })) : list.innerHTML = next }
    flower.hidden = tab !== 'steps'
    const p = steps(s).map(x => x.part); flower.set([...p.slice(0, 5), +(real(s).length > 0 || p[5] === 1), +(p[5] === 1)])
  }
  $('.rail', el).onclick = e => {
    const t = e.target.closest('[data-tab]')?.dataset.tab; if (!t) return
    if (unfolded && t === tab) unfolded = false
    else { const swap = unfolded; unfolded = true; tab = t; fill(); if (swap) rise([$('.list', el)], { y: 6, duration: 350 }) }
    layout()
  }
  $('.pin', el).onclick = () => { pinned = !pinned; layout() }
  wide.onchange = () => { unfolded = wide.matches && pinned; layout() }


  let hits = [], at = 0
  function look(show) {
    const q = find.value.trim().toLowerCase()

    const rank = x => { const n = STOCKS[x].name.toLowerCase(), t = x.toLowerCase(); return t === q ? 0 : t.startsWith(q) || n.startsWith(q) ? 1 : n.includes(q) ? 2 : STOCKS[x].sector.toLowerCase().startsWith(q) ? 3 : 9 }
    hits = (q ? Object.keys(STOCKS).filter(x => rank(x) < 9).sort((a, b) => rank(a) - rank(b)) : Object.keys(STOCKS)).slice(0, 8)
    at = Math.min(at, Math.max(0, hits.length - 1))
    found.hidden = !show; find.ariaExpanded = show
    found.innerHTML = hits.map((x, i) => `<li role="option" id="found-${x}" data-symbol="${x}" aria-selected="${i === at}">${mark(x)}<b>${STOCKS[x].name}</b><span class="num">${usd(STOCKS[x].price)}</span></li>`).join('') || '<li class="none">Not one of the sample stocks</li>'
    if (show && hits.length) find.setAttribute('aria-activedescendant', 'found-' + hits[at]); else find.removeAttribute('aria-activedescendant')
    $('[aria-selected=true]', found)?.scrollIntoView({ block: 'nearest' })
  }
  const close = () => { find.value = ''; find.blur(); look(false) }
  const pick = symbol => { if (!symbol) return; close(); go('app/stock/' + symbol) }
  find.onfocus = find.onclick = () => look(true)
  find.oninput = () => { at = 0; look(true) }
  find.onblur = () => look(false)
  find.onkeydown = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) at = (at + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; look(true) }
    if (e.key === 'Enter') pick(hits[at])
    if (e.key === 'Escape') { e.stopPropagation(); close() }
  }
  found.onpointerdown = e => { e.preventDefault(); if (!e.button) pick(e.target.closest('[data-symbol]')?.dataset.symbol) }


  const account = on => { menu.hidden = !on; person.ariaExpanded = on }
  person.onclick = () => account(menu.hidden)


  let stopped = -1e3; el.addEventListener('keydown', e => e.repeat && e.target.closest('[data-cancel]') && e.preventDefault())
  el.addEventListener('click', e => {
    const undo = e.target.closest('[data-cancel]')
    if (undo) {
      if (e.timeStamp - stopped < 400) return; stopped = e.timeStamp; const at = $$('.undo', el).indexOf(undo); dispatchEvent(new CustomEvent('cancel-order', { detail: undo.dataset.cancel }))
      if (!e.detail) { const left = $$('.undo', el); (left[Math.min(at, left.length - 1)] || $('.list button', el))?.focus({ preventScroll: true }) }
      return
    }
    const b = e.target.closest('[data-go], [data-island], [data-slide], [data-reset]'); if (!b) return
    const { go: path, island, slide, reset } = b.dataset
    if (menu.contains(b)) account(false)
    if (path) { press(b, path); go(path) }
    if (island?.startsWith('aside') && allAside(store.get(), island).length > 1) { tab = 'orders'; unfolded = true; fill(); layout(); return $('.list button', el)?.focus({ preventScroll: true }) }
    if (island) dispatchEvent(new CustomEvent('island', { detail: island }))
    if (slide) { const row = $('.row', page); row.scrollBy({ left: slide * (row.firstElementChild.offsetWidth + 24), behavior: calm ? 'instant' : 'smooth' }) }
    if (reset !== undefined) { delete document.documentElement.dataset.login; out() }
  })
  view.addEventListener('focusin', e => !landing && e.target.matches(':focus-visible') && e.target.closest('.row > button')?.scrollIntoView({ block: 'nearest', inline: 'start', behavior: calm ? 'instant' : 'smooth' }))
  addEventListener('arrived', e => { if (e.detail.name === 'app' && document.activeElement === document.body) view.focus({ preventScroll: true }) })
  view.addEventListener('scroll', arrows, true); new ResizeObserver(arrows).observe(view); addEventListener('resize', () => { moving?.end(); card.end(); tabs.end() })
  addEventListener('pointerdown', e => {
    if (!e.target.closest('.account')) account(false)
    if (unfolded && !beside() && el.contains(e.target) && !e.target.closest('aside')) { unfolded = false; layout() }
  })
  addEventListener('keydown', e => {
    if (route().name !== 'app') return
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); find.focus() }
    if (e.key !== 'Escape' || e.defaultPrevented || ['open', 'full'].includes($('#isle')?.dataset.state)) return
    if (!menu.hidden) { account(false); person.focus() }
    else if (unfolded && !beside()) { unfolded = false; layout(); $(`[data-tab=${tab}]`, el).focus() }
    else if (now.includes('/')) ($('.back', page) || $('nav [aria-current]', el))?.click()
  })

  store.on(s => {
    const says = banner(s); if (says) $('.banner span', el).textContent = says
    el.classList.toggle('cleared', !says); $('.banner button', el).inert = !says
    $('.account small:last-child', menu.children[1]).textContent = steps(s)[1].note
    menu.children[1].disabled = s.account === 'open'
    refresh()
  })

  function refresh() {
    const was = now === 'balance' && $('.numbers', page) && [['.numbers', $('.numbers', page)], ['.trends', $('.trends', page)]].map(([q, x]) => [q, x.getBoundingClientRect().top])
    fill(); const what = draw(true); if (!what) return
    moving?.end(); card.end(); if (what === 'patched') return
    if (!was || !board.flying || calm) return void move(page, [{ opacity: .3 }, { opacity: 1 }], { duration: 350 })

    for (const [q, top] of was) { const x = $(q, page); move(x, [{ transform: `translateY(${top - x.getBoundingClientRect().top}px)` }, { transform: 'none' }], { duration: 700 }) }
    move($('.charts .switch', page), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 200, easing: 'ease' }); move($('.charts .plot', page), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 120, easing: 'ease' }); rise([$('.choices', page)], { delay: 150 })
  }
  addEventListener('lands', e => { if (e.detail.page) refresh() })
  layout()
}

register('app', { base: true, html, mount,
  enter(place, { from }) {
    if (!valid(place)) place = now
    if (place !== now) return open(place, from)
    pressed = null; if (from !== 'app') stockShown?.enter?.()
    draw()
  },
})
