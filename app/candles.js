import { $, STOCKS, calm, position, store } from './core.js'
import { FRAMES, candles, price } from './market.js'
import { card } from './panel.js'
import { chooser } from './menu.js'

const STYLES = ['Candlestick', 'Bars', 'Line', 'Area'], LEFT = 20, TOP = 12, FOOT = 34
const UP = '#15d971', DOWN = '#f33e3e', LINE = '#8b95ff', BLUE = '#3e4bf3', QUIET = '#8fa1a1', CHIP = '#1c3333', BOX = '#122121', EDGE = '#2a4646'
const STEPS = { '5 min': [1, 3, 6, 12, 18, 39], '15 min': [1, 2, 4, 6, 13], '1 hour': [1, 2, 3], '1 day': [1, 2, 5, 10] }
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), money = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const shares = m => m < 1 ? Math.round(m * 1000) + 'K' : m.toFixed(m < 10 ? 2 : 1) + 'M'
const day = t => t.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), clock = t => t.toTimeString().slice(0, 5)
const glide = (a, b, dt, slow) => { const x = b + (a - b) * Math.exp(-dt / slow); return calm || Math.abs(x - b) <= Math.abs(b) * 1e-5 ? b : x }

export function chart(box) {
  const { body } = card(box, { title: 'Price chart' })
  body.innerHTML = '<div class="row"><p class="num" aria-hidden="true"></p></div><div class="plot" tabindex="0" role="application" aria-describedby="i-chart-words"><canvas aria-hidden="true"></canvas></div><p class="say" id="i-chart-words"></p><p class="say" aria-live="polite"></p>'
  const plot = $('.plot', body), art = $('canvas', body), ink = art.getContext('2d'), words = $('.row p', body), [about, said] = body.querySelectorAll('.say')
  let symbol, frame = '15 min', style = 'Candlestick', list = [], marks = [], groups = [], lines = []
  let W = 0, H = 0, right = 64, view, aim, slow = 60, touched, scale, live, wipe = 1, wiping, timer, busy, before
  let pointer, at = -1, key
  $('.row', body).prepend(chooser('Time per candle', FRAMES, frame, v => { frame = v; change() }), chooser('Chart style', STYLES, style, v => { style = v; change() }))


  const span = () => W - right - LEFT, bar = v => span() / v.count
  function load() {
    list = candles(symbol, frame); live ??= { ...list.at(-1) }
    if (marks.length === list.length && +marks[0].t === +list[0].t && marks.frame === frame) return
    groups = []; marks = list.map(({ t }) => { const id = frame === '1 day' ? t.getMonth() : t.toDateString(); if (groups.at(-1)?.id !== id) groups.push({ id, n: 0 }); return { t, g: groups.length - 1, k: groups.at(-1).n++ } }); marks.frame = frame
    if (frame === '1 day') { const part = Math.max(0, 21 - groups[0].n); marks.forEach(m => { if (!m.g) m.k += part }); groups[0].n += part }
  }
  function tell() {
    const hi = Math.max(...list.map(c => c.h)), lo = Math.min(...list.map(c => c.l)), from = list[0].t, single = groups.length < 2
    plot.ariaLabel = `${symbol} price chart. Arrow keys move, plus and minus zoom`
    about.textContent = `${STOCKS[symbol].name}, ${frame} candles, ${single ? `${day(from)} from ${clock(from)}` : `${day(from)} to ${day(list.at(-1).t)}`}. Started at $${money(list[0].o)}, now $${money(price(symbol))}. Highest $${money(hi)}, lowest $${money(lo)}.`
  }
  function own() {
    const s = store.get(), { average } = position(s, symbol), old = lines
    lines = average ? [{ v: average, name: `Average ${money(average)}` }] : []
    for (const o of s.orders) if (o.symbol === symbol && o.state === 'waiting' && o.type === 'limit' && o.limit > 0) { const name = `${o.side === 'sell' ? 'Sell' : 'Buy'} at ${money(o.limit)}`; if (!lines.some(l => l.name === name)) lines.push({ v: o.limit, name, order: true }) }
    lines.forEach(l => l.x = old.find(o => o.name === l.name)?.x)
  }
  function whole() {
    const n = list.length, d = devicePixelRatio, raw = span() / n * d; let w = Math.floor(raw); if (groups.length > 1 && span() - w / d * n > span() * .035) w++
    const count = span() / Math.max(3, w / d); return { count, end: Math.max(n, count) }
  }
  const fit = v => { const n = list.length, count = clamp(v.count, Math.min(12, n), Math.max(n, whole().count)); return { count, end: count >= n ? count : clamp(v.end, count, n) } }
  function look(v, how = 60) { aim = fit(v); slow = how; touched = true; run() }
  const reset = () => { aim = whole(); slow = 110; touched = false; run() }
  const zoom = (by, x) => { const f = clamp((x - LEFT) / span(), 0, 1), spot = aim.end - aim.count * (1 - f), { count } = fit({ count: aim.count * by, end: aim.end }); look({ count, end: spot + count * (1 - f) }) }


  function range(v) {
    const a = Math.max(0, Math.floor(v.end - v.count + .01)), b = Math.min(list.length, Math.ceil(v.end - .01)), solid = STYLES.indexOf(style) < 2; let hi = -Infinity, lo = Infinity, vol = 0
    for (let i = a; i < b; i++) { const c = list[i]; hi = Math.max(hi, solid ? c.h : c.c); lo = Math.min(lo, solid ? c.l : c.c); vol = Math.max(vol, c.v) }
    const room = (hi - lo) * .45, top = hi, low = lo; for (const l of lines) if (l.order && l.v < top + room && l.v > low - room) { hi = Math.max(hi, l.v); lo = Math.min(lo, l.v) }
    return { hi, lo, vol }
  }
  function measure() {
    W = plot.clientWidth; H = plot.clientHeight; flows(); if (W < 200 || H < 100) return W = 0
    ink.font = FONT(); right = Math.ceil(ink.measureText(money(Math.max(...list.map(c => c.h)))).width) + 28
    return W
  }
  const FONT = () => `12px ${getComputedStyle(plot).fontFamily}`
  const snap = () => { view = { ...aim }; scale = range(aim); live = { ...list.at(-1) } }
  function change() {
    if (!symbol) return
    const old = W && before && !calm ? art.cloneNode() : null; if (old) { old.getContext('2d').drawImage(art, 0, 0); old.style.cssText = art.style.cssText }
    live = null; load(); own(); tell(); at = -1; key = null; read(); if (!measure()) return
    aim = whole(); touched = false; snap(); paint()
    if (!old) return
    plot.append(old); old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, easing: 'ease-in' }).onfinish = () => old.remove(); art.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 110, fill: 'backwards', easing: 'ease-out' })
  }
  const run = () => { if (busy || !W) return; busy = true; before = performance.now(); requestAnimationFrame(step) }
  function step(now) {
    const dt = clamp(now - before, 0, 64), last = list.at(-1), want = range(aim); before = now; busy = false; if (!W) return
    let more = false; const to = (from, goal, how) => { for (const k in goal) { from[k] = glide(from[k], goal[k], dt, how); more ||= from[k] !== goal[k] } }
    to(view, aim, slow); to(scale, want, 90); to(live, { c: last.c, h: last.h, l: last.l }, 170)
    if (wiping) { const t = clamp((now - wiping) / 1100, 0, 1); wipe = t < .5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2; if (t < 1) more = true; else wiping = 0 }
    paint(); if (more) { busy = true; requestAnimationFrame(step) }
  }
  function times(w) {
    const out = [], size = groups.at(-2)?.n || groups[0].n, wide = size * w, many = groups.length > 1, steps = STEPS[frame], every = [1, 2, 3, 5, 10, 20].find(n => n * wide >= 83) || 20
    const far = steps.find(s => s * w >= 83), near = steps.find(s => s * w >= 41 && (!far || far % s === 0)), a = Math.max(0, Math.floor(view.end - view.count)), b = Math.min(list.length, Math.ceil(view.end))
    for (let i = a; i < b; i++) {
      const { t, g, k } = marks[i], start = k === 0 && many, left = g === groups.length - 1 ? Infinity : (groups[g].n - k) * w
      if (start) out.push({ i, start, text: (groups.length - 1 - g) % every ? '' : frame === '1 day' ? t.toLocaleDateString('en-US', { month: 'short' }) : day(t) })
      else if (near && k % near === 0 && left >= 32) out.push({ i, text: far && k % far === 0 && left >= 62 ? frame === '1 day' ? day(t) : clock(t) : '' })
    }
    const first = out.find(m => m.text); if (many && first && frame !== '1 day' && !out.some(m => m.start && m.text)) first.text = `${day(marks[first.i].t)} ${first.text}`
    return out
  }
  function paint() {
    if (!W || !scale) return
    const d = devicePixelRatio, px = v => Math.round(v * d) / d, end = W - right, floor = H - FOOT, tall = Math.round((floor - TOP) * .17), room = floor - TOP - tall - 16
    if (art.width !== Math.round(W * d) || art.height !== Math.round(H * d)) { art.width = Math.round(W * d); art.height = Math.round(H * d); art.style.cssText = `width:${W}px;height:${H}px` }
    ink.setTransform(d, 0, 0, d, 0, 0); ink.clearRect(0, 0, W, H); ink.font = FONT(); ink.textBaseline = 'middle'; ink.lineWidth = 1
    const w = bar(view), from = view.end - view.count, x = i => LEFT + (i - from) * w, y = v => TOP + (scale.hi - v) / (scale.hi - scale.lo || 1) * room, value = p => scale.hi - (p - TOP) / room * (scale.hi - scale.lo)
    const a = Math.max(0, Math.floor(from)), b = Math.min(list.length, Math.ceil(view.end)), get = i => i === list.length - 1 ? { ...list[i], ...live } : list[i], near = (scale.hi - scale.lo) * .01, inside = v => v <= scale.hi + near && v >= scale.lo - near
    const rule = (x1, y1, x2, y2, color, dots = [1, 4]) => { ink.beginPath(); ink.setLineDash(dots); ink.strokeStyle = color; const n = .5 / d * Math.round(d); if (x1 === x2) x1 = x2 = px(x1) + n; else y1 = y2 = px(y1) + n; ink.moveTo(x1, y1); ink.lineTo(x2, y2); ink.stroke(); ink.setLineDash([]) }
    const chip = (left, mid, text, fill, color = '#fff', edge) => { const wide = Math.ceil(ink.measureText(text).width) + 12; ink.fillStyle = fill; ink.beginPath(); ink.roundRect(px(left) + .5, px(mid) - 10.5, wide, 21, 5); ink.fill(); if (edge) { ink.strokeStyle = edge; ink.stroke() } ink.fillStyle = color; ink.textAlign = 'left'; ink.fillText(text, px(left) + 6.5, mid + 1) }


    at = -1; let cross = null
    if (key != null) { at = clamp(key, 0, list.length - 1); cross = { x: x(at + .5), y: y(get(at).c), price: get(at).c } }
    else if (pointer && pointer.x >= LEFT && pointer.x <= end && pointer.y < H) { at = clamp(Math.floor(from + (pointer.x - LEFT) / w), 0, list.length - 1); const over = pointer.y >= TOP && pointer.y <= TOP + room; cross = { x: x(at + .5), y: over ? pointer.y : null, price: over ? value(pointer.y) : null } }
    if (cross && (cross.x < LEFT || cross.x > end)) cross = null
    const when = cross && (t => frame === '1 day' ? t.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : groups.length > 1 ? `${day(t)} ${clock(t)}` : clock(t))(list[at].t), whenWide = when && ink.measureText(when).width + 12, whenAt = when && clamp(cross.x - whenWide / 2, LEFT, end - whenWide)


    ink.textAlign = 'center'
    for (const m of times(w)) {
      const mx = x(m.i); if (mx < LEFT - 1 || mx > end) continue
      if (!m.start || m.text || w * groups.at(-1).n > 14) rule(mx, TOP, mx, floor, m.start ? '#ffffff1f' : '#ffffff4d', m.start ? [] : [1, 4])
      const half = ink.measureText(m.text).width / 2, tx = Math.max(mx, LEFT + half); if (!m.text || tx + half > end + 6 || when && tx + half > whenAt - 6 && tx - half < whenAt + whenWide + 6) continue
      ink.fillStyle = '#cfdada'; ink.fillText(m.text, tx, H - 15)
    }

    const last = live.c, lastY = inside(last) ? y(last) : -99, off = cross?.y == null ? 99 : lastY - cross.y, tagY = Math.abs(off) < 23 ? cross.y + (off < 0 ? -23 : 23) : lastY, gap = (scale.hi - scale.lo) / Math.max(2, room / (room > 260 ? 40 : 22)), ten = 10 ** Math.floor(Math.log10(gap)), jump = [1, 2, 2.5, 4, 5, 10].map(n => n * ten).find(n => n >= gap && (n * 100 % 1 < 1e-6 || n * 100 % 1 > 1 - 1e-6)) || .01
    ink.textAlign = 'left'; ink.fillStyle = QUIET
    for (let v = Math.ceil((scale.lo - near) / jump) * jump; inside(v); v += jump) { const p = y(v); if (Math.abs(p - tagY) > 19 && !(cross?.y != null && Math.abs(p - cross.y) < 19)) ink.fillText(money(v), end + 14, p + 1) }


    const line = style === 'Line' || style === 'Area', done = calm ? 1 : clamp((wipe - .75) * 4, 0, 1)
    ink.save(); ink.beginPath(); ink.rect(LEFT, 0, (end - LEFT) * wipe, floor + 1); ink.clip()
    const up = new Path2D, down = new Path2D, one = Math.max(1, Math.round(d)) / d; let wide = Math.max(1, Math.round(Math.min(w * .62, 11) * d)); if ((wide - Math.round(one * d)) % 2) wide += wide * 1 + 1 <= w * d - 1 && wide < 3 ? 1 : -1; wide = Math.max(one, wide / d)
    for (let i = a; i < b; i++) {
      const c = get(i), mid = px(x(i + .5) - one / 2), left = mid - (wide - one) / 2, to = c.c >= c.o ? up : down, v = Math.max(1, px(c.v / scale.vol * tall))
      to.rect(left, floor - v, wide, v); if (line) continue
      const hi = px(y(c.h)), o = px(y(c.o)), cl = px(y(c.c)); to.rect(mid, hi, one, Math.max(one, px(y(c.l)) - hi))
      if (style === 'Candlestick') to.rect(left, Math.min(o, cl), wide, Math.max(one, Math.abs(o - cl))); else { const arm = Math.max(1, px(w * .32)); to.rect(mid - arm, o, arm, one); to.rect(mid + one, cl, arm, one) }
    }
    ink.fillStyle = line ? '#36504f' : UP; ink.fill(up); if (!line) ink.fillStyle = DOWN; ink.fill(down)
    if (line) {
      const path = new Path2D, first = Math.max(0, a - 1), stop = Math.min(list.length, b + 1); for (let i = first; i < stop; i++) path.lineTo(x(i + .5), y(get(i).c))
      if (style === 'Area') { const under = new Path2D(path); under.lineTo(x(stop - .5), floor - tall - 8); under.lineTo(x(first + .5), floor - tall - 8); const g = ink.createLinearGradient(0, TOP, 0, floor - tall - 8); g.addColorStop(0, '#8b95ff59'); g.addColorStop(1, '#8b95ff00'); ink.fillStyle = g; ink.fill(under) }
      ink.strokeStyle = LINE; ink.lineWidth = 1.5; ink.lineJoin = 'round'; ink.stroke(path); ink.lineWidth = 1
    }
    ink.restore()


    ink.globalAlpha = done; const taken = []
    for (const l of lines) {
      if (!inside(l.v)) continue
      const p = y(l.v), long = ink.measureText(l.name).width + 14, clear = q => q >= LEFT && q + long <= end && !taken.some(t => Math.abs(t.p - p) < 24 && q < t.x + t.long + 6 && q + long + 6 > t.x) && !(() => { for (let i = Math.max(a, Math.floor(from + (q - LEFT) / w)); i <= Math.min(b - 1, from + (q + long - LEFT) / w); i++) { const c = get(i); if (y(line ? c.c : c.h) < p + 13 && y(line ? c.c : c.l) > p - 13) return true } })()
      if (l.x == null || !busy && !clear(l.x)) { l.x = LEFT + 6; for (let q = LEFT + 6; q + long < end; q += 12) if (clear(q)) { l.x = q; break } }
      while (taken.some(t => Math.abs(t.p - p) < 24 && l.x < t.x + t.long + 6 && l.x + long + 6 > t.x) && l.x + long < end) l.x += 12
      rule(LEFT, p, end, p, '#8fa1a1b0', [4, 4]); if (l.x + long <= end) { taken.push({ p, x: l.x, long }); chip(l.x, p, l.name, BOX, '#cfdada', EDGE) }
    }
    if (inside(last)) {
      rule(LEFT, lastY, end, lastY, LINE); if (line && list.length <= view.end + .5) { ink.fillStyle = LINE; ink.beginPath(); ink.arc(x(list.length - .5), lastY, 3, 0, 7); ink.fill() }
      chip(end + 7, tagY, money(price(symbol)), BLUE)
    }
    ink.globalAlpha = 1
    if (cross) {
      rule(cross.x, TOP, cross.x, floor, '#ffffff8c', [3, 3]); if (cross.y != null) { rule(LEFT, cross.y, end, cross.y, '#ffffff8c', [3, 3]); chip(end + 7, cross.y, money(cross.price), CHIP, '#fff', EDGE) }
      if (line) { ink.fillStyle = '#fff'; ink.beginPath(); ink.arc(cross.x, y(get(at).c), 3.5, 0, 7); ink.fill() }
      chip(whenAt, H - 16, when, CHIP, '#fff', EDGE)
    } else at = -1
    read(); plot.classList.toggle('pan', view.count < list.length - .5)
  }
  function read() {
    const c = list[at], short = W < (list[0]?.o < 1000 ? 640 : 760)
    const now = c ? [['Open', c.o], ['High', c.h], ['Low', c.l], ['Close', c.c]].map(([k, v]) => `<span>${short ? k[0] : k}</span> ${money(v)}`).concat(`<span>${short ? 'V' : 'Volume'}</span> ${shares(c.v)}`).map(x => `<b>${x}</b>`).join('') : ''
    if (words.dataset.now !== now) { words.dataset.now = now; words.innerHTML = now }
  }


  const room = box.parentElement, scrolls = () => room.scrollHeight > room.clientHeight + 1, flows = () => plot.classList.toggle('flows', scrolls())
  const fingers = new Map; let drag, pinch, hold
  const spot = e => { const r = plot.getBoundingClientRect(); return { x: e.clientX - r.x, y: e.clientY - r.y } }
  const begin = () => { const [a, b] = [...fingers.values()]; clearTimeout(hold); drag = b ? null : { x: a.x, end: aim.end, moved: false, speed: 0, when: performance.now() }; pinch = b ? { far: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), count: aim.count, on: aim.end - aim.count * (1 - ((a.x + b.x) / 2 - LEFT) / span()) } : null }
  plot.onpointerdown = e => {
    if (e.button || !W) return
    plot.setPointerCapture(e.pointerId); key = null; if (e.pointerType === 'mouse') pointer = spot(e); fingers.set(e.pointerId, spot(e)); begin(); aim = fit(view)
    if (e.pointerType !== 'mouse') hold = setTimeout(() => { if (drag && !drag.moved) { drag.scrub = true; pointer = [...fingers.values()][0]; run() } }, 300)
  }
  plot.onpointermove = e => {
    const p = spot(e), mouse = e.pointerType === 'mouse'; if (fingers.has(e.pointerId)) fingers.set(e.pointerId, p)
    if (pinch && fingers.size > 1) { const [a, b] = [...fingers.values()], { count } = fit({ count: pinch.count * pinch.far / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), end: aim.end }); pointer = null; return look({ count, end: pinch.on + count * (1 - ((a.x + b.x) / 2 - LEFT) / span()) }, 25) }
    if (drag && !drag.scrub) {
      if (!drag.moved && Math.abs(p.x - drag.x) > 3) { drag.moved = true; clearTimeout(hold); plot.classList.add('held') }
      if (drag.moved) { const now = performance.now(), end = drag.end - (p.x - drag.x) / bar(aim), dt = Math.max(1, now - drag.when); drag.speed = drag.speed * .6 + (end - (drag.at ?? end)) / dt * .4; drag.at = end; drag.when = now; pointer = mouse ? p : null; return look({ count: aim.count, end }, 12) }
    }
    if (mouse || drag?.scrub) { if (mouse) key = null; pointer = p; run() }
  }
  const lift = e => {
    if (!fingers.delete(e.pointerId)) return
    clearTimeout(hold); plot.classList.remove('held')
    if (drag?.moved && e.type === 'pointerup' && performance.now() - drag.when < 60) look({ count: aim.count, end: aim.end + drag.speed * 180 }, 180)
    else if (e.type === 'pointerup' && drag && !drag.moved && e.pointerType !== 'mouse') { pointer = spot(e); run() }
    drag = pinch = null; if (fingers.size) { begin(); drag && (drag.moved = true) }
  }
  plot.onpointerup = plot.onpointercancel = lift
  plot.onpointerleave = e => { if (e.pointerType === 'mouse' && !drag) { pointer = null; run() } }
  plot.ondblclick = reset
  plot.addEventListener('wheel', e => {
    const pinches = e.ctrlKey || e.metaKey, side = !pinches && Math.abs(e.deltaX) > Math.abs(e.deltaY); if (!pinches && !side && scrolls()) return
    e.preventDefault(); if (!W) return
    const by = e.deltaMode ? 16 : 1, { x } = spot(e)
    if (side) look({ count: aim.count, end: aim.end + e.deltaX * by / bar(aim) }, 40)
    else zoom(Math.exp(clamp(e.deltaY * by, -120, 120) * (e.ctrlKey ? .012 : .002)), x)
  }, { passive: false })
  plot.onkeydown = e => {
    if (!W || e.metaKey || e.ctrlKey || e.altKey) return
    const n = list.length - 1, now = key ?? (at < 0 ? null : at), go = i => { key = clamp(i, 0, n); pointer = null; if (key < aim.end - aim.count) look({ count: aim.count, end: key + aim.count }); else if (key + 1 > aim.end) look({ count: aim.count, end: key + 1 }); run(); const c = list[key], t = c.t; said.textContent = `${day(t)}${frame === '1 day' ? '' : ' ' + clock(t)}. Open ${money(c.o)}, high ${money(c.h)}, low ${money(c.l)}, close ${money(c.c)}, volume ${shares(c.v)}` }
    const middle = () => key == null ? W - right : LEFT + (key + .5 - aim.end + aim.count) * bar(aim), by = e.shiftKey ? 10 : 1
    const does = { ArrowLeft: () => go(now == null ? n : now - by), ArrowRight: () => go(now == null ? n : now + by), Home: () => go(0), End: () => go(n), '+': () => zoom(.8, middle()), '=': () => zoom(.8, middle()), '-': () => zoom(1.25, middle()), _: () => zoom(1.25, middle()), 0: reset }[e.key]
    if (does) { e.preventDefault(); does() }
  }
  plot.onfocus = () => { if (plot.matches(':focus-visible') && !pointer) { key = Math.min(list.length - 1, Math.floor(aim?.end ?? list.length) - 1); run() } }
  plot.onblur = () => { key = null; if (!plot.matches(':hover')) pointer = null; run() }
  store.on(() => { if (symbol && W && box.checkVisibility({ visibilityProperty: true })) { own(); run() } })
  document.fonts?.ready.then(() => { if (symbol && measure()) run() })

  return {
    show(s) { symbol = s; change() },
    tick() { if (!symbol || !W) return; flows(); load(); run() },
    resize() { if (!symbol) return; load(); if (!measure()) return; aim = touched && aim ? fit(aim) : whole(); snap(); paint() },
    enter(ms) {
      if (!symbol) return
      live = null; load(); own(); tell(); pointer = key = null; if (!measure()) return
      aim = whole(); touched = false; snap(); clearTimeout(timer); if (calm) return paint()
      wipe = 0; wiping = 0; paint(); timer = setTimeout(() => { wiping = performance.now(); run() }, ms)
    },
  }
}
