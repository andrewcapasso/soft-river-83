import { $, $$, EASE, STOCKS, calm, few, mark, move, position, store, usd } from './core.js'
import { price, year } from './market.js'
import { facts, short } from './facts.js'
import { chooser } from './menu.js'
import { card, pills, tip } from './panel.js'

const FIRM = ['Estimates', 'Analyst ratings', 'Price target', 'Dividends', 'Financials'], FUND = ['Holdings', 'Dividends']
const BLUE = '#93a7f5', HIGH = '#52b28a', LOW = '#e93b23', UP = '#3bc378', DOWN = '#f59595', ORANGE = '#f7704f', WHITE = '#fff', SALES = '#8b95ff'
const RATINGS = [['strongBuy', 'Strong buy', '#2f9e63'], ['buy', 'Buy', '#1f6b47'], ['hold', 'Neutral', '#3a5454'], ['sell', 'Sell', '#7d4343'], ['strongSell', 'Strong sell', '#c05c5c']]
const SIDES = { hold: 0, buy: 1, strongBuy: 2, strongSell: 3, sell: 4 }

const cash = n => { const a = Math.abs(n); return a >= 1000 ? short(n) : (n < 0 ? '−' : '') + (a < .1 && Math.abs(a * 100 - Math.round(a * 100)) > 1e-6 ? '$' + a.toPrecision(2) : usd(a)) }
const count = n => `${few(n)} ${few(n) === '1' ? 'share' : 'shares'}`
const percent = (n, sign = '+') => `${Math.abs(n) < .05 ? '' : n < 0 ? '−' : sign}${Math.abs(n).toFixed(1)}%`
const tone = n => n < 0 ? 'fell' : 'rose', day = (d, o) => d.toLocaleDateString('en-US', o)
const sum = list => list.reduce((a, b) => a + b, 0)
function ticks(lo, hi, many = 4) {
  const rough = (hi - lo) / many || 1, p = 10 ** Math.floor(Math.log10(rough)), step = [1, 2, 5, 10].find(n => n * p >= rough * .8) * p, out = []
  for (let i = Math.ceil(lo / step - 1e-6); i * step <= hi + step * 1e-6; i++) out.push(i * step)
  return Object.assign(out, { step })
}
function plain(n, { step }) {
  if (!n) return '$0'
  if (Math.abs(n) >= 1e6) return short(n).replace(/(\.\d*?)0+(?=\D)/, '$1').replace(/\.(?=\D)/, '')
  const places = step >= 1 ? 0 : Math.max(2, -Math.floor(Math.log10(step) + 1e-9))
  return (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: places, maximumFractionDigits: places })
}
const apart = (list, gap, lo, hi) => {
  const order = list.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y); let at = lo - gap
  order.forEach(o => at = o.y = Math.max(o.y, at + gap)); at = hi + gap
  order.reverse().forEach(o => at = o.y = Math.min(o.y, at - gap)); return order.sort((a, b) => a.i - b.i).map(o => o.y)
}

const f = n => +n.toFixed(2)
const text = (x, y, words, kind = '', side = 'middle') => `<text x="${f(x)}" y="${f(y)}" class="${kind}" text-anchor="${side}">${words}</text>`
const rule = (x, y0, y1, kind = 'co-grid') => `<path class="${kind}" d="M${Math.floor(x) + .5} ${f(y0)}V${f(y1)}"/>`
const path = (points, color, kind = '') => `<g class="co-wipe"><path class="co-line ${kind}" stroke="${color}" d="M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}"/></g>`
const dot = (x, y, r, color) => `<circle class="co-dot" cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${color}"/>`
function bar(key, x, w, base, end, color) {
  const h = Math.abs(end - base), r = Math.min(4, w / 2, h), s = end < base ? 1 : -1, y = base - s * h
  return h < .1 ? '' : `<path class="co-bar" data-k="${key}" data-h="${f(base - end)}" data-base="${f(base)}" style="transform-origin:0 ${f(base)}px" fill="${color}" d="M${f(x - w / 2)} ${f(base)}V${f(y + s * r)}q0 ${f(-s * r)} ${f(r)} ${f(-s * r)}h${f(w - 2 * r)}q${f(r)} 0 ${f(r)} ${f(s * r)}V${f(base)}z"/>`
}
const names = (list, x, y, slot, need, last = list.length - 1) => { const every = Math.ceil(need / slot); return list.map((n, i) => (last - i) % every ? '' : text(x(i), y, n)).join('') }

/* One drawing that fits its box, with a tooltip, arrow keys and a table for screen readers.
   make(w, h) → { art, cursor (svg drawn around 0,0), spots: [{ x, y, to: [x, y] of the cursor, title, rows: [[name, value, color, class]] }], start (first spot the keys reach), jump, both (find the nearest by x and y), said (a sentence instead of the table) } */
function plot(label, make) {
  const x = document.createElement('div'); let now, at = -1
  x.className = 'co-plot num'; x.tabIndex = 0; x.role = 'group'
  x.innerHTML = '<div class="co-art" aria-hidden="true"></div><div class="co-say"></div><p class="co-say" aria-live="polite"></p>'
  const [art, table, said] = x.children, t = tip(x)
  const off = () => { at = -1; t.hide(); $('.co-at', art)?.classList.remove('on') }
  const show = (i, aloud) => {
    const s = now?.spots[i]; if (!s) return
    if (i !== at) { const c = $('svg:last-child .co-at', art); c.setAttribute('transform', `translate(${s.to.map(f)})`); c.classList.add('on') }
    at = i; t.show(s.x, s.y, `<b>${s.title}</b>${s.rows.map(([n, v, color, kind = '']) => `<p>${color ? `<i style="background:${color}"></i>` : ''}<span>${n}</span><em class="${kind}">${v}</em></p>`).join('')}`)
    if (aloud) said.textContent = `${s.title}. ${s.rows.map(([n, v]) => `${n} ${v}`).join(', ')}`
  }
  x.onpointermove = e => {
    if (!now) return; const b = x.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top, far = s => Math.hypot(s.x - px, now.both ? s.y - py : 0)
    show(now.spots.reduce((best, s, i) => far(s) < far(now.spots[best]) ? i : best, 0))
  }
  x.onpointerleave = off; x.onblur = off; x.onfocus = () => { if (at < 0) show(now?.start || 0, true) }
  x.onkeydown = e => {
    const last = now?.spots.length - 1, by = now?.jump || 1, from = at < 0 ? now?.start || 0 : at, to = { ArrowRight: Math.min(last, from + by), ArrowLeft: Math.max(0, from - by), Home: 0, End: last }[e.key]
    if (to >= 0) { e.preventDefault(); show(to, true) }
  }
  return { el: x, get busy() { return x.getAnimations({ subtree: true }).length > 0 }, draw(delay) {
    const w = x.clientWidth, h = x.clientHeight; if (w < 120 || h < 80) return
    const kept = delay === undefined ? at : -1; off(); now = make(w, h); x.ariaLabel = typeof label === 'function' ? label() : label
    const heads = [...new Set(now.spots.flatMap(s => s.rows.map(r => r[0])))]
    table.innerHTML = now.said ? `<p>${now.said}</p>` : `<table><tr><td></td>${heads.map(n => `<th scope="col">${n}</th>`).join('')}</tr>${now.spots.map(s => `<tr><th scope="row">${s.title}</th>${heads.map(n => `<td>${s.rows.find(r => r[0] === n)?.[1] ?? ''}</td>`).join('')}</tr>`).join('')}</table>`
    const old = $('svg:last-child', art), was = Object.fromEntries($$('.co-bar', old || x).map(b => [b.dataset.k, b.dataset])); $$('svg', art).forEach(s => s !== old && s.remove())
    art.insertAdjacentHTML('beforeend', `<svg width="${w}" height="${h}"><g class="co-at">${now.cursor}</g>${now.art}</svg>`)
    const svg = art.lastChild; if (delay === undefined || calm) { old?.remove(); if (kept >= 0) show(Math.min(kept, now.spots.length - 1)); return }
    if (old) { $$('.co-bar', old).forEach(b => b.style.opacity = 0); old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'both' }).finished.then(() => old.remove(), () => {}) }
    $$('.co-wipe', svg).forEach(g => move(g, [{ clipPath: 'inset(-20px 100% -20px -20px)' }, { clipPath: 'inset(-20px -20px -20px -20px)' }], { duration: 900, delay, easing: EASE.soft }))
    $$('.co-dot', svg).forEach(c => { c.style.transformOrigin = `${c.getAttribute('cx')}px ${c.getAttribute('cy')}px`; move(c, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: delay + 640 * c.getAttribute('cx') / w }) })
    $$('.co-bar', svg).forEach((b, i) => { const o = was[b.dataset.k], same = o && o.h * b.dataset.h > 0; move(b, [{ transform: same ? `translateY(${o.base - b.dataset.base}px) scaleY(${o.h / b.dataset.h})` : 'scaleY(0)' }, { transform: 'none' }], { duration: 620, delay: delay + (old ? 0 : i * 14), easing: old ? EASE.resize : EASE.enter }) })
    $$('text, .co-grow', svg).forEach(n => { if (n.matches('.co-grow')) move(n, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }], { duration: 760, delay }); else move(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: delay + 80 }) })
  } }
}

export function company(box) {
  const frame = card(box, { tabs: FIRM, onTab: () => build(0), name: 'company numbers' }); frame.tools.innerHTML = '<em class="co-sample">Sample data</em>'
  let symbol, info, built, plots = [], measure = 'Revenue', look = 'Trend', span = 4, money = 'Revenue and profit', counted
  const firm = () => STOCKS[symbol].name, draw = delay => plots.forEach(p => p.draw(delay))
  const node = (kind, html = '') => { const x = document.createElement('div'); x.className = kind; x.innerHTML = html; return x }
  const note = words => node('co-none', `${mark(symbol)}<p>${words}</p>`)


  const KEYS = { Revenue: 'revenue', EPS: 'eps', EBITDA: 'ebitda' }
  const missed = q => { const v = q[KEYS[measure]]; return (v.actual - v.avg) / Math.abs(v.avg) * 100 }
  const quarterRows = q => { const v = q[KEYS[measure]]; return [['High', cash(v.high), HIGH], ['Average', cash(v.avg), BLUE], ['Low', cash(v.low), LOW], ...q.past ? [['Reported', cash(v.actual), WHITE]] : []] }
  function trend(w, h) {
    const list = info.quarters.slice(9 - span, 9 + span), v = list.map(q => q[KEYS[measure]]), T = 26, B = 28, L = 54, R = 62
    let lo = Math.min(...v.flatMap(x => [x.low, x.actual ?? x.low])), hi = Math.max(...v.flatMap(x => [x.high, x.actual ?? x.high])); const pad = (hi - lo) * .08; lo -= pad; hi += pad
    const slot = (w - L - R) / list.length, x = i => L + slot * (i + .5), y = n => T + (hi - n) / (hi - lo) * (h - T - B), marks = ticks(lo, hi, h > 260 ? 5 : 4), half = list.length <= 8 ? 2 : 1, now = L + slot * span
    const line = (key, color, kind) => path(v.map((q, i) => [x(i), y(q[key])]), color, kind), last = v.at(-1), ends = apart([last.high, last.avg, last.low].map(y), 15, T + 6, h - B - 4)
    return {
      cursor: `<path d="M0 ${T}V${h - B}"/>`, start: span - 1,
      art: Array.from({ length: list.length * half + 1 }, (_, i) => i === span * half ? '' : rule(L + slot / half * i, T, h - B)).join('') + rule(now, T - 22, h - B, 'co-now')
        + text(now - 12, 10, 'Reported', 'co-soft', 'end') + `<path class="co-key" d="M${f(now - 82)} 6h12"/>` + text(now + 12, 10, 'Expected', 'co-soft', 'start')
        + marks.map(n => text(0, y(n) + 4, plain(n, marks), 'co-soft', 'start')).join('') + names(list.map(q => q.name), x, h - 4, slot, 52, span - 1)
        + line('high', HIGH, 'co-dash') + line('low', LOW, 'co-dash') + line('avg', BLUE) + v.map((q, i) => dot(x(i), y(q.high), 2.5, HIGH) + dot(x(i), y(q.low), 2.5, LOW) + dot(x(i), y(q.avg), 4.5, BLUE)).join('')
        + v.map((q, i) => list[i].past ? `<path class="co-real" d="M${f(x(i) - 9)} ${f(y(q.actual))}h18"/>` : '').join('')
        + ['High', 'Average', 'Low'].map((n, i) => text(w - R + 10, ends[i] + 4, n, '', 'start')).join(''),
      spots: list.map((q, i) => ({ x: x(i), y: y(v[i].avg), to: [x(i), 0], title: q.name, rows: quarterRows(q) })),
    }
  }
  function surprise(w, h) {
    const list = info.quarters.slice(9 - span, 9), by = list.map(missed), T = 26, B = 52, lo = Math.min(0, ...by), hi = Math.max(0, ...by), slot = Math.min(w / span, 150), L = (w - slot * span) / 2
    const x = i => L + slot * (i + .5), y = n => T + (hi - n) / (hi - lo || 1) * (h - T - B)
    return {
      cursor: `<rect x="${f(-slot / 2 + 4)}" width="${f(slot - 8)}" height="${h - 22}" rx="8"/>`, start: span - 1,
      art: list.map((q, i) => rule(x(i), 0, h - 24)).join('') + `<path class="co-zero" d="M0 ${f(y(0))}H${w}"/>` + list.map((q, i) => bar(q.name, x(i), 24, y(0), y(by[i]), by[i] < 0 ? DOWN : UP) + text(x(i), y(by[i]) + (by[i] < 0 ? 18 : -8), percent(by[i]), `co-halo ${tone(by[i])}`)).join('') + names(list.map(q => q.name), x, h - 4, slot, 52),
      spots: list.map((q, i) => ({ x: x(i), y: h / 2, to: [x(i), 0], title: q.name, rows: [['Reported', cash(q[KEYS[measure]].actual)], ['Expected', cash(q[KEYS[measure]].avg)], ['Difference', percent(by[i]), '', tone(by[i])]] })),
    }
  }


  function reading() {
    const { strongBuy, buy } = info.ratings, all = sum(Object.values(info.ratings)), yes = strongBuy + buy, part = yes / all
    return `${yes} of ${all} say buy <small>${part >= .6 ? 'Optimistic' : part < 1 / 3 ? 'Cautious' : 'Neutral'}</small>`
  }
  function pentagon(w, h) {
    const all = sum(Object.values(info.ratings)), most = Math.max(...Object.values(info.ratings)) * 1.08, r = Math.min((h - 44) / 1.81, (w - 112) / 1.9), cx = w / 2, cy = (h - 1.81 * r) / 2 + r
    const at = (i, k) => [cx + r * k * Math.sin(i * Math.PI * .4), cy - r * k * Math.cos(i * Math.PI * .4)], ring = k => [0, 1, 2, 3, 4].map(i => at(i, k).map(f)).join(' ')
    const sides = RATINGS.map(([key, name]) => { const i = SIDES[key], n = info.ratings[key]; return { i, name, n, p: at(i, .1 + .9 * n / most) } }).sort((a, b) => a.i - b.i)
    const aside = Math.max(0, 43 - r * .588)
    const label = ({ i, name, n }) => { const [x, y] = at(i, 1); return text(x + [0, 12, aside, -aside, -12][i], y + [-9, 4, 18, 18, 4][i], `${name} <tspan>${n}</tspan>`, 'co-soft', ['middle', 'start', 'middle', 'middle', 'end'][i]) }
    return {
      cursor: `<circle r="8" fill="${ORANGE}55"/>`, both: true,
      art: `<polygon class="co-web" points="${ring(1)}"/><polygon class="co-hole" points="${ring(.1)}"/>${sides.map(({ i }) => `<path class="co-spoke" d="M${at(i, .1).map(f)}L${at(i, 1).map(f)}"/>`).join('')}<g class="co-grow" style="transform-origin:${f(cx)}px ${f(cy)}px"><polygon class="co-shape" points="${sides.map(s => s.p.map(f)).join(' ')}"/>${sides.map(s => `<circle cx="${f(s.p[0])}" cy="${f(s.p[1])}" r="3.5" fill="${ORANGE}"/>`).join('')}</g>${sides.map(label).join('')}`,
      spots: sides.map(s => ({ x: s.p[0], y: s.p[1], to: s.p, title: s.name, rows: [['Analysts', `${s.n} of ${all}`], ['Share', percent(s.n / all * 100, '')]] })),
    }
  }
  function months(w, h) {
    const T = 24, B = 28, R = 84, most = Math.max(...info.was.map(m => sum(RATINGS.map(([k]) => m[k])))), slot = (w - R) / 6, x = i => slot * (i + .5), size = (h - T - B) / most, thick = Math.min(24, slot * .6)
    const middles = {}, stacks = info.was.map((m, i) => { let y = T; y += (most - sum(RATINGS.map(([k]) => m[k]))) * size; return RATINGS.map(([k, , color]) => { const tall = m[k] * size, top = y; y += tall; middles[k] = top + tall / 2; return tall ? `<rect x="${f(x(i) - thick / 2)}" y="${f(top)}" width="${f(thick)}" height="${f(Math.max(1, tall - 2))}" rx="${Math.min(2, tall / 4)}" fill="${color}"/>` : '' }).join('') })
    const ends = apart(RATINGS.map(([k]) => middles[k]), 15, T + 4, h - B - 4)
    return {
      cursor: `<rect x="${f(-slot / 2 + 2)}" y="${T - 10}" width="${f(slot - 4)}" height="${h - T + 8}" rx="8"/>`, start: 5,
      art: stacks.map((s, i) => `<g class="co-wipe">${s}</g>`).join('') + names(info.was.map(m => m.name), x, h - 4, slot, 28) + RATINGS.map(([, name], i) => text(w - R + 4, ends[i] + 4, name, 'co-soft', 'start')).join(''),
      spots: info.was.map((m, i) => ({ x: x(i), y: h / 2, to: [x(i), 0], title: m.name, rows: RATINGS.map(([k, name, color]) => [name, m[k], color]) })),
    }
  }


  function target(w, h) {
    const now = price(symbol), { low, avg, high } = info.target, list = year(symbol), past = list.map(c => c.c), days = list.map(c => c.t), end = past.length - 1, T = 14, B = 28, L = 48, R = 132, all = [...past, low, avg, high]
    const lo = Math.min(...all), hi = Math.max(...all), x1 = w - R, x0 = L + (x1 - L) * .74, x = i => L + (x0 - L) * i / end, y = n => T + (hi - n) / (hi - lo) * (h - T - B), marks = ticks(lo, hi, h > 260 ? 5 : 4)
    const ends = [['High', high, HIGH], ['Average', avg, BLUE], ['Low', low, LOW]], spread = apart(ends.map(e => y(e[1])), 36, T + 6, h - B - 12), from = n => (n / now - 1) * 100
    const firsts = days.flatMap((d, i) => i && d.getMonth() !== days[i - 1].getMonth() ? [i] : []), every = Math.ceil(52 / ((x0 - L) / 12))
    return {
      cursor: `<path d="M0 ${T}V${h - B}"/>`, start: end, jump: 5, said: `${firm()} is ${usd(now)} today and was ${usd(past[0])} a year ago. Price targets: ${ends.map(([n, v]) => `${n.toLowerCase()} ${usd(v)}, ${percent(from(v))}`).join('; ')}.`,
      art: firsts.map(i => rule(x(i), T, h - B)).join('') + rule(x0, T, h - B, 'co-now') + marks.map(n => text(0, y(n) + 4, plain(n, marks), 'co-soft', 'start')).join('')
        + firsts.map((i, n) => (firsts.length - 1 - n) % every || x0 - x(i) < 48 ? '' : text(x(i), h - 4, day(days[i], { month: 'short' }))).join('') + text(x0, h - 4, 'Today')
        + path(past.map((n, i) => [x(i), y(n)]), WHITE, 'co-price') + ends.map(([, v, color]) => path([[x0, y(now)], [x1, y(v)]], color, 'co-dash')).join('') + dot(x0, y(now), 4.5, WHITE) + ends.map(([, v, color]) => dot(x1, y(v), 4, color)).join('')
        + ends.map(([n, v], i) => text(x1 + 14, spread[i] - 4, n, 'co-soft', 'start') + text(x1 + 14, spread[i] + 12, `${usd(v)} <tspan class="${tone(from(v))}" dx="4">${percent(from(v))}</tspan>`, 'co-value', 'start')).join(''),
      spots: [...past.map((n, i) => ({ x: x(i), y: y(n), to: [x(i), 0], title: i === end ? 'Today' : day(days[i], { month: 'short', day: 'numeric', year: 'numeric' }), rows: [['Price', usd(n), WHITE]] })), { x: x1, y: y(avg), to: [x1, 0], title: 'Price target', rows: ends.map(([n, v, color]) => [n, `${usd(v)} ${percent(from(v))}`, color]) }],
    }
  }


  const mine = () => position(store.get(), symbol).shares, date = (d, o) => day(d, { month: 'short', day: 'numeric', ...o })
  const paid = () => { const { yearly, yield: rate } = info.dividends, own = mine()
    return [['Yield', `${(rate * 100).toFixed(2)}%`], ['A year', `${cash(yearly)} a share`], ...own > 1e-9 ? [[`Your ${count(own)}`, `${usd(own * yearly)} a year`]] : []] }
  const list = rows => rows.map(([n, v]) => `<div><dt>${n}</dt><dd class="num">${v}</dd></div>`).join('')
  function payments(w, h) {
    const { past, next, yearly } = info.dividends, own = mine(), all = [...past.map(p => p.each), yearly / 4], each = all[8], lo = Math.min(...all), hi = Math.max(...all), T = 30, B = 28, R = 124, floor = h - B, x1 = w - R, slot = x1 / 9, x = i => slot * (i + .5)
    const rise = Math.min((floor - T) * .52, 130), top = T + (floor - T) * .46 - rise / 2, low = top + rise, y = n => hi - lo < hi * 1e-6 ? (top + low) / 2 : low - (n - lo) / (hi - lo) * (low - top), last = x(8), turns = all.flatMap((n, i) => !i || Math.abs(n / all[i - 1] - 1) > 1e-6 ? [i] : []), end = y(each)
    return {
      cursor: `<rect x="${f(-slot / 2 + 2)}" y="8" width="${f(slot - 4)}" height="${h - 8}" rx="8"/>`, start: 8,
      art: past.map((p, i) => rule(x(i), 12, floor)).join('') + rule(slot * 8, 12, floor, 'co-now') + `<g class="co-wipe"><path class="co-line" stroke="${SALES}" d="M${past.map((p, i) => `${i ? `H${f(x(i) - slot / 2)}V${f(y(p.each))}` : `0 ${f(y(p.each))}`}`).join('')}H${f(slot * 8)}"/><path class="co-line co-dash" stroke="${SALES}" d="M${f(slot * 8)} ${f(y(all[7]))}V${f(end)}H${f(last - 6)}"/></g>`
        + past.map((p, i) => dot(x(i), y(p.each), 4.5, SALES)).join('') + `<circle class="co-dot co-ring" cx="${f(last)}" cy="${f(end)}" r="6"/>`
        + turns.map(i => text(x(i), y(all[i]) - 14, cash(all[i]) + (i ? ` <tspan class="${tone(all[i] - all[i - 1])}" dx="2">${percent((all[i] / all[i - 1] - 1) * 100)}</tspan>` : ''), 'co-halo')).join('') + names(past.map(p => p.name), x, h - 4, slot, 42) + text(last, h - 4, date(next))
        + text(x1 + 10, end - 20, 'Next payment', 'co-soft', 'start') + text(x1 + 10, end + 5, own > 1e-9 ? usd(own * each) : cash(each), 'co-big', 'start') + text(x1 + 10, end + 25, own > 1e-9 ? `for ${count(own)}` : 'a share', 'co-soft', 'start'),
      spots: [...past.map((p, i) => ({ x: x(i), y: y(p.each), to: [x(i), 0], title: p.name, rows: [['A share', cash(p.each), SALES]] })), { x: last, y: end, to: [last, 0], title: `Next, ${date(next, { year: 'numeric' })}`, rows: [['A share', cash(each)], ...own > 1e-9 ? [[count(own), usd(own * each)]] : []] }],
    }
  }


  function financials(w, h) {
    const { years } = info, both = money !== 'Margin', edge = years.map(q => q.income / q.revenue * 100), v = both ? years.flatMap(q => [q.revenue, q.income]) : edge, T = 12, B = 28, L = 54, lo = Math.min(0, ...v), hi = Math.max(0, ...v)
    const slot = Math.min((w - L) / years.length, 120), from = L + (w - L - slot * years.length) / 2, x = i => from + slot * (i + .5), y = n => T + (hi - n) / (hi - lo || 1) * (h - T - B), marks = ticks(lo, hi, h > 260 ? 5 : 4), thick = Math.min(24, both ? slot * .32 : slot * .5), zero = y(0)
    return {
      cursor: `<rect x="${f(-slot / 2 + 1)}" width="${f(slot - 2)}" height="${h - 22}" rx="6"/>`, start: years.length - 1,
      art: [...years, 0].map((q, i) => rule(from + slot * i, T, h - B)).join('') + marks.map(n => text(0, y(n) + 4, both ? plain(n, marks) : `${n < 0 ? '−' : ''}${+Math.abs(n).toFixed(1)}%`, 'co-soft', 'start')).join('') + `<path class="co-zero" d="M${L} ${f(zero)}H${w}"/>`
        + years.map((q, i) => both ? bar(q.year + 'r', x(i) - thick / 2 - 1, thick, zero, y(q.revenue), SALES) + bar(q.year + 'p', x(i) + thick / 2 + 1, thick, zero, y(q.income), q.income < 0 ? DOWN : UP) : bar(q.year + 'p', x(i), thick, zero, y(edge[i]), edge[i] < 0 ? DOWN : UP)).join('') + names(years.map(q => q.year), x, h - 4, slot, 40),
      spots: years.map((q, i) => ({ x: x(i), y: h / 2, to: [x(i), 0], title: q.year, rows: [['Revenue', short(q.revenue), SALES], [q.income < 0 ? 'Loss' : 'Profit', short(q.income), q.income < 0 ? DOWN : UP], ['Margin', percent(edge[i], '')]] })),
    }
  }


  const add = (...items) => frame.body.append(...items), chart = (label, make) => { const p = plot(label, make); plots.push(p); return p.el }
  const BUILD = {
    Estimates() {
      const row = node('co-row'), right = node('co-right')
      right.append(chooser('Chart', ['Trend', 'Surprise'], look, v => { look = v; draw(0) }), chooser('Time', [[2, '±6m'], [4, '±1y'], [8, '±2y']], span, v => { span = v; draw(0) }))
      row.append(pills('Measure', ['Revenue', 'EPS', 'EBITDA'], measure, v => { measure = v; draw(0) }), right)
      add(row, chart(() => `${firm()} ${measure}, ${look === 'Trend' ? 'expected and reported' : 'reported against expected'}, by quarter`, (w, h) => (look === 'Trend' ? trend : surprise)(w, h)))
    },
    'Analyst ratings'() {
      const two = node('co-two'), left = node('co-side', `<h4>${reading()}</h4>`)
      left.append(chart(() => `${firm()} analyst ratings`, pentagon)); two.append(left, chart(() => `${firm()} analyst ratings, last six months`, months)); add(two)
    },
    'Price target'() { add(chart(() => `${firm()} price over the past year, and price targets`, target)) },
    Dividends() {
      if (!info.dividends) return add(note(`${firm()} doesn’t pay a dividend`))
      const dl = document.createElement('dl'); dl.className = 'co-facts'; dl.innerHTML = list(paid()); counted = mine(); add(dl, chart(() => `${firm()} dividends a share, last eight quarters and next`, payments))
    },
    Financials() {
      const row = node('co-row'), key = node('co-legend', `<span><i style="background:${SALES}"></i>Revenue</span><span><i style="background:${UP}"></i>Profit</span><span><i style="background:${DOWN}"></i>Loss</span>`)
      const legend = () => { key.hidden = money === 'Margin' && !info.years.some(q => q.income < 0); key.children[0].hidden = money === 'Margin'; [1, 2].forEach(i => key.children[i].hidden = !info.years.some(q => q.income < 0 === (i === 2))) }
      row.append(pills('Show', ['Revenue and profit', 'Margin'], money, v => { money = v; legend(); draw(0) }), key); row.legend = legend; legend()
      add(row, chart(() => `${firm()} ${money.toLowerCase()} by year`, financials))
    },
    Holdings() {
      const { inside, cap, fee } = info, dl = document.createElement('dl'), most = Math.max(...inside.map(i => i[1])), held = node('co-held')
      dl.className = 'co-facts'; dl.innerHTML = list([['Size', short(cap)], ['Yearly fee', `${fee}%`], ...inside.length ? [[`These ${inside.length}`, `${percent(sum(inside.map(i => i[1])), '')} of the fund`]] : []])
      held.innerHTML = inside.map(([k, n]) => `<button type="button" data-s="${k}" aria-label="${STOCKS[k].name}, ${n}% of the fund. Open">${mark(k)}<b>${k}</b><span>${STOCKS[k].name}</span><u><i style="width:${n / most * 100}%"></i></u><em class="num">${n.toFixed(1)}%</em></button>`).join('')
      held.style.setProperty('--rows', Math.ceil(inside.length / 2))
      held.onclick = e => { const b = e.target.closest('button'); if (b) box.dispatchEvent(new CustomEvent('pick', { bubbles: true, detail: b.dataset.s })) }
      add(dl, inside.length ? held : note('Holds gold, not companies'))
    },
  }
  function build(delay) {
    plots = []; frame.body.replaceChildren(); frame.body.scrollTop = 0; frame.body.dataset.tab = built = frame.open; BUILD[built](); draw(delay)
    if (!calm && delay !== undefined) $$('.co-facts > div, .co-held button, .co-none, .co-side h4', frame.body).forEach((x, i) => move(x, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: delay + i * 26 }))
    $$('.co-held u i', frame.body).forEach((x, i) => move(x, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 700, delay: (delay || 0) + i * 26 }))
  }
  return {
    show(s) {
      const before = info; symbol = s; info = facts(s); frame.tabs(info.fund ? FUND : FIRM)
      if (built !== frame.open || built === 'Holdings' || built === 'Dividends' && !(before?.dividends && info.dividends)) return build(0)
      if (built === 'Dividends') { counted = mine(); $('.co-facts', frame.body).innerHTML = list(paid()) }
      if (built === 'Analyst ratings') $('h4', frame.body).innerHTML = reading()
      if (built === 'Financials') $('.co-row', frame.body).legend()
      draw(0)
    },
    tick() {
      if (built === 'Price target' && !plots[0].busy) draw()
      if (built !== 'Dividends' || !info.dividends) return
      const own = mine(); if (own !== counted) { counted = own; $('.co-facts', frame.body).innerHTML = list(paid()); draw() }
    },
    resize() { draw() },
    enter(ms) { if (info) build(ms) },
  }
}
