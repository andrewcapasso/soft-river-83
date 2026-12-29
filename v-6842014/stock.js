import { $, $$, store, go, move, rise, usd, STOCKS, mark, calm, shares, wording, position } from './core.js'
import { cut, tradingDays } from './market.js'
import { spring, mix, ink, paper } from './grow.js'
import { star } from './watch.js'
import { waiting as waitsFor } from './fates.js'

const RANGES = {
  '1D': { days: 1, steps: 78, label: 12, axis: { hour: 'numeric', minute: '2-digit' }, read: { hour: 'numeric', minute: '2-digit' } },
  '1W': { days: 5, steps: 13, label: 13, axis: { weekday: 'short', day: 'numeric' }, read: { weekday: 'short', hour: 'numeric', minute: '2-digit' } },
  '1M': { days: 22, steps: 3, label: 9, axis: { month: 'short', day: 'numeric' }, read: { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' } },
  '1Y': { days: 252, steps: 1, label: 42, axis: { month: 'short', day: 'numeric' }, read: { month: 'short', day: 'numeric', year: 'numeric' } },
}
const OPEN = 9.5 * 60, SESSION = 6.5 * 60

function history(symbol) {
  const out = {}
  for (const [name, r] of Object.entries(RANGES)) {
    const n = r.days * r.steps, candles = cut(symbol, r.days, 78 / r.steps), days = tradingDays(r.days), prices = [candles[0].o, ...candles.map(c => c.c)]
    const at = (d, step) => new Date(+days[d] + (OPEN + step * SESSION / r.steps) * 6e4)
    const starts = i => at(Math.floor(i / r.steps), i % r.steps)
    const time = i => i ? at(Math.floor((i - 1) / r.steps), (i - 1) % r.steps + 1) : starts(0)
    const top = Math.max(...prices), bottom = Math.min(...prices)
    out[name] = { ...r, n, prices, starts, time, top, bottom, line: prices.map((v, i) => [i / n, (v - bottom) / (top - bottom)]), change: (prices[n] / prices[0] - 1) * 100, high: Math.max(...candles.map(c => c.h)), low: Math.min(...candles.map(c => c.l)) }
  }
  return out
}
const STOPS = [[24, 47, 47], [62, 75, 243], [233, 31, 255]], inked = t => { const [a, b, k] = t < .35 ? [STOPS[0], STOPS[1], t / .35] : [STOPS[1], STOPS[2], (t - .35) / .65]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k))})` }
const say = (date, how) => date.toLocaleString('en-US', how)
const fact = (name, value) => `<div><dt>${name}</dt><dd class="num">${value}</dd></div>`

const height = (line, x) => { let i = 1; while (i < line.length - 1 && line[i][0] < x) i++; const [a, p] = line[i - 1], [b, q] = line[i]; return p + (q - p) * (x - a) / (b - a) }
const pair = (one, two) => [...new Set([...one, ...two].map(([x]) => x))].sort((a, b) => a - b).map(x => [x, height(one, x), height(two, x)])

let before = 'app/invest'
addEventListener('leaving', ({ detail: { name, place } }) => { if (name === 'app' && place && !(place.split('/').pop() in STOCKS)) before = 'app/' + place })

let showing
store.on(() => showing?.())

export function stockPage(symbol) {
  const s = STOCKS[symbol], past = history(symbol), today = past['1D'], year = past['1Y']
  const el = document.createElement('article')
  el.className = 'stock'
  el.innerHTML = `
    <button class="back"><svg viewBox="0 0 12 10" aria-hidden="true"><path d="M5 1 1 5l4 4M1 5h11"/></svg>Back</button>
    <header>${mark(symbol)}
      <div class="who"><h1><span>${s.name}</span><span class="chip num"></span></h1><p class="quote num"></p></div>
      <div class="own num"><b></b><small></small></div>
    </header>
    <div class="actions">
      <button class="main">Trade</button><button class="mode">Open in Trade mode</button>${star(symbol)}
      <div class="ranges" role="group" aria-label="Chart range">${Object.keys(RANGES).map(r => `<button>${r}</button>`).join('')}</div>
    </div>
    <figure>
      <div class="plot" role="slider" tabindex="0" aria-label="${s.name} price over time" aria-valuemin="0">
        <svg class="grid" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path/></svg>
        <svg class="line" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
          <path class="wash"/><path class="ink"/></svg>
        <i class="now" aria-hidden="true"></i><div class="cross" aria-hidden="true" hidden><i></i><output class="num"><b></b> <span></span></output></div>
      </div>
      <div class="axis num" aria-hidden="true"></div>
    </figure>
    <section class="yours" hidden><h2>Your position</h2><dl></dl></section>
    <section><h2>Key Information <small>Sample prices</small></h2>
      <div class="key"><div class="about"><h3>About</h3><p>${s.about}</p></div>
      <dl>${fact('Open today', usd(today.prices[0])) + fact('High today', usd(today.high)) + fact('Low today', usd(today.low))
        + fact('52 week high', usd(year.high)) + fact('52 week low', usd(year.low))}</dl></div>
    </section>`

  $('.back', el).onclick = () => go(before)
  const ask = detail => () => dispatchEvent(new CustomEvent('island', { detail }))
  $('.main', el).onclick = ask('trade'); $('.mode', el).onclick = ask('terminal')


  const chart = $('.plot', el), cross = $('.cross', el), [area, line] = $$('.line > path', el), buttons = $$('.ranges button', el)
  let r, at = null, held = false, name = '1D'
  const x = i => i / r.n * 100, y = i => 86 - (r.prices[i] - r.bottom) / (r.top - r.bottom) * 66
  function show(next) {
    r = past[name = next]; read(null)
    buttons.forEach((b, i) => { b.ariaPressed = b.textContent === name; if (b.textContent === name) b.parentNode.style.setProperty('--at', i) })
    const d = 'M' + r.prices.map((_, i) => `${(x(i) * 10).toFixed(1)} ${y(i).toFixed(2)}`).join('L')
    line.setAttribute('d', d); area.setAttribute('d', d + 'V100H0Z')
    const gap = 1000 * r.label / r.n / 3
    $('.grid path', el).setAttribute('d', Array.from({ length: Math.floor(1000 / gap + .001) + 1 }, (_, i) => `M${(i * gap).toFixed(1)} 0V100`).join(''))
    const labels = []
    for (let i = 0; i < r.n; i += r.label) labels.push(`<span style="left:${x(i)}%">${say(r.starts(i), r.axis).replace(/ [AP]M/, '')}</span>`)
    $('.axis', el).innerHTML = labels.join('')
    chart.ariaValueMax = r.n; $('.now', el).style.top = y(r.n) + '%'
  }

  const bend = spring(1, bent), chip = $('h1 .chip', el), canvas = document.createElement('canvas')
  let both, sheet, tall, counted = today.change
  const now = () => bend.at === 1 || !both ? r.line : both.map(([x, a, b]) => [x, mix(a, b, bend.at)])
  const say2 = n => { counted = n; chip.textContent = `${n < 0 ? '' : '+'}${n.toFixed(2)}%`; chip.className = `chip num ${n < 0 ? 'down' : 'up'}` }
  function bent() {
    if (held || !both || !sheet) return
    const line = now(), [, end] = line.at(-1)
    sheet.clean(); ink(sheet.pen, line, { x: 0, w: sheet.w, top: tall * .2, low: tall * .86, foot: tall, thick: 1.8 })
    $('.now', el).style.transform = `translateY(${((r.line.at(-1)[1] - end) * tall * .66).toFixed(2)}px)`
  }
  function over() { canvas.remove(); line.parentNode.style.opacity = ''; $('.now', el).style.transform = '' }
  function unroll() {
    const box = chart.getBoundingClientRect(); tall = box.height
    sheet = Object.assign(paper(canvas, -8, 0, box.width + 16, tall + 2), { w: box.width }); $('.line', el).after(canvas); line.parentNode.style.opacity = 0
  }
  bend.done = () => { both = null; if (!held) over() }
  function turn(to) {
    if (to === name) return
    const from = now(), a = counted; [line, area, line.parentNode].forEach(x => x.getAnimations().forEach(a => a.cancel())); show(to); const b = r.change
    if (calm) return say2(b)
    both = pair(from, r.line); bend.stop(); bend.at = 0; bend.to = 0; if (!held) unroll()
    bend.go(1, 5); bent(); [$('.axis', el), $('.grid', el)].forEach(x => held || x.animate([{ opacity: 0 }, { opacity: 1 }], 400))
    const t0 = performance.now(), count = t => { if (r.change !== b) return; const u = Math.min(1, Math.max(0, (t - t0) / 450)); say2(u < 1 ? mix(a, b, 1 - (1 - u) ** 4) : b); if (u < 1) requestAnimationFrame(count) }; requestAnimationFrame(count)
  }
  const draw = (delay = 0) => Promise.all([
    move(line.parentNode, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: 900, delay }),
    move(area, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: delay + 200 }),
  ])
  function read(i) {
    at = i; cross.hidden = i === null
    const j = i ?? r.n, price = usd(r.prices[j]), time = say(r.time(j), r.read)
    chart.ariaValueNow = j; chart.ariaValueText = `${price}, ${time}`
    cross.style.setProperty('--ink', inked(x(j) / 100)); cross.style.setProperty('--x', x(j) + '%'); cross.style.setProperty('--y', y(j) + '%')
    $('b', cross).textContent = price; $('span', cross).textContent = time
  }
  buttons.forEach(b => b.onclick = () => turn(b.textContent))
  chart.onpointermove = chart.onpointerdown = e => {
    const box = chart.getBoundingClientRect()
    read(Math.round(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * r.n))
  }
  chart.onpointerleave = chart.onblur = () => read(null)
  chart.onfocus = () => { if (chart.matches(':focus-visible')) read(r.n) }
  chart.onkeydown = e => {
    const now = at ?? r.n, to = { ArrowLeft: now - 1, ArrowDown: now - 1, ArrowRight: now + 1, ArrowUp: now + 1, PageDown: now - 10, PageUp: now + 10, Home: 0, End: r.n }[e.key]
    if (e.key === 'Escape' && at !== null) { e.stopPropagation(); return read(null) }
    if (to === undefined || e.metaKey || e.ctrlKey || e.altKey) return
    e.preventDefault(); read(Math.min(r.n, Math.max(0, to)))
  }


  const yours = $('.yours', el), set = (x, html) => { if (x.said !== html) x.innerHTML = x.said = html }
  function update() {
    const s0 = store.get(), mine = position(s0, symbol), owns = mine.shares > 1e-9, waiting = s0.orders.filter(o => o.symbol === symbol && o.state === 'waiting'), hid = yours.hidden
    set($('.quote', el), owns ? `${symbol} · <b>${usd(s.price)}</b>` : `${symbol} · ${s.sector}`)
    set($('.own b', el), usd(owns ? mine.value : s.price)); set($('.own small', el), owns ? shares(mine.shares) : 'Price')
    yours.hidden = !waiting.length
    $('dl', yours).innerHTML = waiting.map(o => fact(o.why ? waitsFor(o) : 'Waiting', wording(o))).join('')
    $('h2', yours).textContent = waiting.length > 1 ? 'Your orders' : 'Your order'
    if (hid && !yours.hidden && el.isConnected && !held) rise([yours])
  }
  show('1D'); say2(today.change); update(); showing = update

  return {
    el, line: now, home: () => turn('1D'),
    growing(on) {
      if (on) { showing = update; for (const a of el.getAnimations({ subtree: true })) if (!(a instanceof CSSTransition)) a.cancel(); el.style.opacity = ''; if (!held && both) over() }
      held = on; if (!on && both) el.isConnected ? (unroll(), bent()) : (bend.stop(), bend.at = bend.to = 1, both = null, over())
    },
    enter() {
      el.getAnimations().forEach(a => a.cancel()); el.style.opacity = ''; if (held) return
      showing = update; update()
      return Promise.all([rise([...el.children].filter(c => !c.hidden)), draw(180)])
    },
    leave() {
      if (showing === update) showing = null
      return move(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 })
    },
  }
}
