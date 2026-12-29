import { $, $$, STOCKS, SECTORS, TRENDING, mark, rise, store, usd, calm, held } from './core.js'
import { book, price, volume } from './market.js'
import { facts, short } from './facts.js'
import { menu } from './menu.js'
import { card } from './panel.js'
import { chart } from './candles.js'
import { company } from './company.js'
import { desk } from './desk.js'

const line = d => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`, CROSS = line('m3 3 10 10M13 3 3 13')
const STATS = [['Last trade price', 'last'], ['Change', 'day'], ['Volume', 'volume'], ['Cap', 'cap'], ['High', 'high'], ['Low', 'low']]
export const html = `<nav><div id="i-tabs" role="group" aria-label="Open stocks"></div><button class="i-icon" id="i-add" aria-label="Open another stock">${line('M8 2v12M2 8h12')}</button><button class="i-icon" id="i-shrink" aria-label="Leave full screen">${CROSS}</button></nav>
  <div id="i-side"></div>
  <div id="i-stats"><h3>Key stats</h3><dl>${STATS.map(([name, id]) => `<div><dt>${name}</dt><dd class="num" data-k="${id}"></dd></div>`).join('')}</dl><em>Sample data</em></div>
  <div id="i-room"><section id="i-chart" class="i-card" aria-label="Price chart"></section><section id="i-tape" class="i-card" aria-label="Time and sales"></section><section id="i-company" class="i-card" aria-label="Company numbers"></section><section id="i-desk" class="i-card" aria-label="News and Rose"></section></div>`

export function terminal(choose) {
  const row = $('#i-tabs'), room = $('#i-room'), tape = card($('#i-tape'), { title: 'Time &amp; sales', name: 'time and sales' })
  const panels = [chart($('#i-chart')), company($('#i-company')), desk($('#i-desk'))], MOST = 12
  let symbol, shown, list = [], used = []
  tape.body.innerHTML = '<p><span>Time</span><span>Price</span><span>Size</span><span>Total</span></p><div class="num" role="region" aria-label="Latest sales" tabindex="0"></div>'
  const each = (what, ...rest) => panels.forEach(p => p[what]?.(...rest))


  function opens(k) {
    used = [k, ...used.filter(x => x !== k)]
    if (!list.length) list = [...new Set([...held(store.get()), ...TRENDING])].slice(0, MOST - 1)
    if (list.includes(k)) return
    list.push(k); const mine = held(store.get()), idle = x => { const i = used.indexOf(x); return i < 0 ? 99 : i }
    if (list.length > MOST) { const [out] = [...list].filter(x => x !== k && !mine.includes(x)).sort((a, b) => idle(b) - idle(a)); list = list.filter(x => x !== (out || list[0])) }
  }
  function paintTabs() {
    if (list.join() !== row.dataset.open) { const back = row.contains(document.activeElement); row.dataset.open = list.join(); row.innerHTML = list.map(k => `<div data-s="${k}"><button>${mark(k)}<span>${k}</span><span class="chip ${STOCKS[k].day < 0 ? 'down' : 'up'}"></span></button><button class="i-icon" aria-label="Close ${k}">${CROSS}</button></div>`).join(''); if (back) $(`[data-s="${symbol}"] button`, row).focus({ preventScroll: true }) }
    $$('div', row).forEach(t => { const k = t.dataset.s, on = k === symbol; t.classList.toggle('on', on); t.children[0].ariaPressed = on; t.children[1].hidden = !on || list.length < 2; $('.chip', t).textContent = usd(price(k)) })
  }
  row.onclick = e => {
    const t = e.target.closest('[data-s]'), b = e.target.closest('button'); if (!b) return
    if (b.ariaLabel?.startsWith('Close')) { const i = list.indexOf(t.dataset.s), next = list[i + 1] || list[i - 1]; list = list.filter(k => k !== t.dataset.s); choose(next) }
    else choose(t.dataset.s)
  }
  menu($('#i-add'), { width: 320, search: 'Search stocks', items: () => Object.entries(STOCKS).map(([k, x]) => ({ value: k, label: k, note: x.name, icon: mark(k), side: usd(price(k)), group: x.sector })).sort((a, b) => SECTORS.indexOf(a.group) - SECTORS.indexOf(b.group)), value: () => symbol, pick: choose })


  const edges = () => { row.classList.toggle('more-left', row.scrollLeft > 2); row.classList.toggle('more-right', row.scrollLeft < row.scrollWidth - row.clientWidth - 2) }
  row.onscroll = edges; new ResizeObserver(edges).observe(row)
  row.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && row.scrollWidth > row.clientWidth) { e.preventDefault(); row.scrollLeft += e.deltaY } }, { passive: false })
  room.addEventListener('pick', e => { choose(e.detail); $('.on button', row)?.focus({ preventScroll: true }) })
  room.addEventListener('big', e => {
    const id = e.target.id, big = room.dataset.big !== id; if (big) room.dataset.big = id; else delete room.dataset.big
    $$('.i-card', room).forEach(c => { c.hidden = big && c.id !== id; const b = $('.i-big', c); b.ariaPressed = big && c.id === id; b.ariaLabel = b.ariaLabel.replace(...big && c.id === id ? ['bigger', 'smaller'] : ['smaller', 'bigger']) })
    each('resize'); if (!calm) e.target.animate([{ opacity: .4 }, { opacity: 1 }], 260)
  })

  function paint() {
    const b = book(symbol), p = price(symbol), f = facts(symbol), from = STOCKS[symbol].price / (1 + STOCKS[symbol].day / 100), day = (p / from - 1) * 100
    const now = { last: usd(p), day: `${day < 0 ? '−' : '+'}${Math.abs(day).toFixed(2)}%`, volume: volume(symbol).toFixed(1) + 'M', cap: short(f.cap), high: usd(b.high), low: usd(b.low) }
    $$('#i-stats dd').forEach(x => { if (x.textContent !== now[x.dataset.k]) x.textContent = now[x.dataset.k] })
    $('#i-stats [data-k=day]').className = `num ${day < 0 ? 'fell' : 'rose'}`
    $('div', tape.body).innerHTML = b.tape.map(x => `<p><span>${x.t}</span><span><span class="chip ${x.up ? 'up' : 'down'}">${usd(x.p)}</span></span><span>${x.n}</span><span>${usd(x.p * x.n)}</span></p>`).join('')
    paintTabs()
  }
  return {
    show(s) { opens(s); const same = s === shown; symbol = shown = s; paint(); if (!same) each('show', s); $('.on', row).scrollIntoView({ block: 'nearest', inline: 'nearest' }); edges() },
    tick() { paint(); each('tick') },
    resize() { each('resize') },
    enter(ms) { rise([$('#i-stats'), ...$$('.i-card', room), $('#i-own')], { delay: ms * .46, y: 34, duration: 620 }); rise([...row.children, $('#i-add'), $('#i-shrink')], { delay: ms * .6, gap: 40, y: -14, duration: 480 }); each('enter', ms * .55) },
    small() { if (!room.dataset.big) return false; $(`#${room.dataset.big} .i-big`).click(); return true },
    fresh() { list = []; used = []; shown = null; this.small() },
  }
}
