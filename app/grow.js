import { $, $$, calm } from './core.js'
document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="${new URL('grow.css', import.meta.url)}">`)

export const mix = (a, b, t) => a + (b - a) * t, win = (t, a, b) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t) }

const springs = new Set
let last = 0, on = false
export function spring(at, draw) {
  const s = { at, to: at, v: 0, draw,
    go(to, kick = 7) { if (to === s.to && s.at === to) return; s.v += Math.sign(to - s.at) * kick; s.to = to; if (calm) { s.at = to; s.v = 0; draw(); s.done?.(); return } springs.add(s); start() },
    stop() { springs.delete(s); s.v = 0 } }
  return s
}
const start = () => { if (!on) { on = true; last = performance.now(); requestAnimationFrame(frame) } }
function frame(now) {
  const dt = Math.max(0, Math.min(.034, (now - last) / 1000)), w = 11.5, draws = new Set; last = now
  for (const s of springs) {
    const d = s.at - s.to, e = Math.exp(-w * dt), k = s.v + w * d
    s.at = s.to + (d + k * dt) * e; s.v = (s.v - w * k * dt) * e
    if (Math.sign(d) && Math.sign(s.at - s.to) !== Math.sign(d)) { s.at = s.to; s.v = 0 }
    if (Math.abs(s.at - s.to) < .0006 && Math.abs(s.v) < .02) { s.at = s.to; s.v = 0; springs.delete(s); queueMicrotask(() => s.at === s.to && s.done?.()) }
    draws.add(s.draw)
  }
  draws.forEach(f => { try { f() } catch (e) { console.error(e) } })
  if (springs.size) requestAnimationFrame(frame); else on = false
}

export function ink(pen, line, { x, w, top, low, foot, thick }) {
  const path = new Path2D, across = first => { const g = pen.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, first); g.addColorStop(.35, '#3e4bf3'); g.addColorStop(1, '#e91fff'); return g }
  for (const [a, v] of line) path.lineTo(x + w * a, low + (top - low) * v)
  const wash = new Path2D(path), fade = pen.createLinearGradient(0, top, 0, foot); wash.lineTo(x + w, foot); wash.lineTo(x, foot); wash.closePath()
  fade.addColorStop(0, '#000'); fade.addColorStop(1, '#0000')
  pen.globalAlpha = .22; pen.fillStyle = across('#8d96fa'); pen.fill(wash)
  pen.globalAlpha = 1; pen.globalCompositeOperation = 'destination-in'; pen.fillStyle = fade; pen.fillRect(x - 40, top - 40, w + 80, foot - top + 80)
  pen.globalCompositeOperation = 'source-over'; pen.lineJoin = 'round'; pen.lineWidth = thick; pen.strokeStyle = across('#182f2f'); pen.stroke(path)
}
export function paper(canvas, x, y, w, h) {
  const dpr = Math.min(2, devicePixelRatio || 1), pen = canvas.getContext('2d')
  x = Math.floor(x); y = Math.floor(y); canvas.width = Math.ceil(w) * dpr; canvas.height = Math.ceil(h) * dpr; canvas.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${Math.ceil(w)}px;height:${Math.ceil(h)}px`
  return { pen, clean() { pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, canvas.width, canvas.height); pen.setTransform(dpr, 0, 0, dpr, -x * dpr, -y * dpr) } }
}

const words = x => { const r = document.createRange(); r.selectNodeContents(x); return r.getBoundingClientRect() }
export const spot = (el, from, r = words(el)) => { const b = el.getBoundingClientRect(); return { el, x: r.x - from.x, y: r.y - from.y, w: r.width, h: r.height, dx: r.x - b.x, dy: r.y - b.y } }
const whole = (el, from) => spot(el, from, el.getBoundingClientRect())
export const put = ({ el, x: x0, y: y0, dx, dy }, x, y, k = 1, o = 1) => { el.style.transform = `translate(${(x - x0 + dx * (1 - k)).toFixed(2)}px,${(y - y0 + dy * (1 - k)).toFixed(2)}px) scale(${k.toFixed(4)})`; el.style.opacity = o }
const lift = (el, y, o, x = 0) => { el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`; el.style.opacity = o }

/* The row becomes the page. Both pages stay real: one sits in the view, the other is parked on a layer behind it, and they swap when the move turns around.
   list and sheet: the two .page elements. row: the pressed button. stock: what stockPage() gave. over: a move still closing over the same list */
export function unfold(view, { list, sheet, row, stock, over, ended }) {
  const body = view.parentNode, layer = document.createElement('div'), canvas = document.createElement('canvas'), used = new Set
  layer.className = 'rows-open'; layer.append(canvas)
  let R, S, from, draws, before = new Map, low = 1, landing = false
  const p = spring(0, draw), b = spring(0, draw)
  const origin = () => body.getBoundingClientRect()
  const travels = el => { used.add(el); el.classList.add('travels') }, still = el => { el.classList.remove('travels'); for (const k of ['transform', 'opacity', 'border-radius']) el.style.removeProperty(k) }

  function readList() {
    const o = origin(), box = row.getBoundingClientRect(), li = row.closest('li'), get = (q, how = spot) => { const x = $(q, row); return x?.getClientRects().length ? how(x, o) : null }, H = o.height
    R = { top: view.scrollTop, li, logo: get('.mark', whole), name: get('b'), note: get('small'), right: get('.worth b, button > .num:not(.chip)'), chip: get('.chip'), line: get('.spark', whole), rest: before.get(li) || { y: 0, o: 1 }, pieces: [] }
    R.logo.radius = parseFloat(getComputedStyle(R.logo.el).borderRadius); R.mid = box.y - o.y + box.height / 2; R.y = box.y - o.y; R.x = box.x - o.x; R.w = box.width
    for (let x = li; x !== list; x = x.parentNode) {
      const level = x.getBoundingClientRect()
      for (const el of x.parentNode.children) {
        if (el === x) continue
        const r = el.getBoundingClientRect(), rest = before.get(el) || { y: 0, o: 1 }, home = Math.min(0, -rest.y), away = Math.max(0, -rest.y)
        if (!r.height || r.bottom + away < o.y - 4 || r.top + home > o.bottom + 4) continue
        R.pieces.push({ el, side: r.bottom <= level.top + 2 ? -1 : r.top >= level.bottom - 2 ? 1 : 0, head: el.tagName !== 'LI', rest })
      }
      if (x.matches('.trends, .trends div > section')) R.pieces.push({ el: x, side: 0, rest: { y: 0, o: 1 } })
    }
    if (R.rest.y || R.rest.o < 1) { for (const x of Object.values(R)) if (x?.dx !== undefined) x.y -= R.rest.y; R.y -= R.rest.y; R.mid -= R.rest.y }
    travels(li); li.style.transform = li.style.opacity = ''
    R.pieces.forEach(x => travels(x.el)); for (const k of ['logo', 'name', 'note', 'right', 'chip', 'line']) if (R[k]) travels(R[k].el)
    for (const el of before.keys()) if (!used.has(el)) still(el)
    R.down = Math.max(60, H - R.y - box.height * .4)
  }
  function readSheet() {
    const o = origin(), el = stock.el, get = (q, how = spot) => { const x = $(q, el); return x?.getClientRects().length ? how(x, o) : null }
    S = { top: view.scrollTop, logo: get('header > .mark', whole), name: get('h1 > span'), quote: get('.quote'), right: get('.own b'), under: get('.own small'), plot: get('.plot', whole), now: $('.now', el) }
    S.logo.radius = parseFloat(getComputedStyle(S.logo.el).borderRadius)
    S.near = [$('.back', el), $('h1 .chip', el), $('.actions', el)]; S.late = [...el.children].filter(x => !x.hidden && !x.matches('.back, header, .actions, figure')).concat($('.grid', el), $('.axis', el)); S.line = $('.line', el)
    for (const x of [...S.near, ...S.late, S.line, S.now, ...['logo', 'name', 'quote', 'right', 'under'].map(k => S[k]?.el)]) if (x) travels(x)
  }
  const slide = (side, top) => { const by = side.top - top; if (!by) return; side.top = top; for (const x of Object.values(side)) if (x?.dx !== undefined) x.y += by; if (side === R) { R.y += by; R.mid += by } }


  function plan() {
    const same = (a, b) => a && b && a.el.textContent === b.el.textContent, line = R.line, x0 = R.name.x + R.name.w + 16, size = S.name.h, near = R.note || { x: R.name.x, y: R.name.y + R.name.h * .9, h: S.quote.h * .8125 }
    R.up = Math.max(40, R.y - S.logo.y + 30)
    from = {
      name: { ...R.name, k: same(R.name, S.name) ? R.name.w / S.name.w : R.name.h / size, same: same(R.name, S.name) }, quote: { x: near.x, y: near.y, k: near.h / S.quote.h },
      right: { x: R.right.x + R.right.w, y: R.right.y, k: same(R.right, S.right) ? R.right.w / S.right.w : R.right.h / S.right.h, same: same(R.right, S.right) },
      line: line ? { x: line.x, w: line.w, top: line.y + line.h * .08, low: line.y + line.h * .88, foot: line.y + line.h, thick: 1.3 } : { x: x0, w: Math.max(60, R.x + R.w - x0), top: R.mid - 6, low: R.mid + 6, foot: R.mid + 14, thick: 1.3 },
    }
    const { x, y, w, h } = S.plot; from.plot = { x, w, top: y + h * .2, low: y + h * .86, foot: y + h, thick: 1.8 }
    const a = from.line, z = from.plot, left = Math.min(a.x, z.x) - 8, off = R.rest.y, top = Math.min(a.top, a.top + off, z.top) - 8
    draws = paper(canvas, left, top, Math.max(a.x + a.w, z.x + z.w) + 8 - left, Math.max(a.foot, a.foot + off, z.foot) + 8 - top)
  }

  function draw() {
    if (!from) return
    const t = p.at, left = b.at, o = mix(1, R.rest.o, left), was = R.rest.y * left, along = (a, z) => mix(a, z, t)
    if ((p.to === 0 && t < .05 && !api.freed) !== landing) { landing = !landing; layer.parentNode?.classList.toggle('lands', landing) }

    if (!api.freed) for (const x of R.pieces) lift(x.el, mix(x.rest.y * left, x.side < 0 ? -R.up : x.side ? R.down : 0, t), mix(1, x.rest.o, left) * (1 - (x.head && x.side < 0 ? win(t, .02, .42) : win(t, .05, .55))))
    if (over) { low = Math.min(low, 1 - win(t, 0, .3)); over.layer.style.opacity = low }

    const { logo, name, quote, right, under } = S, ride = (R.logo.y + was - logo.y) * (1 - t), old = 1 - win(t, 0, .3), k0 = R.logo.w / logo.w
    put(logo, along(R.logo.x, logo.x), along(R.logo.y + was, logo.y), along(k0, 1), o); logo.el.style.borderRadius = along(R.logo.radius / k0, logo.radius).toFixed(2) + 'px'
    const nx = along(from.name.x, name.x), ny = along(from.name.y + was, name.y), nk = along(from.name.k, 1), qx = along(from.quote.x, quote.x), qy = along(from.quote.y + was, quote.y), qk = along(from.quote.k, 1)
    put(name, nx, ny, nk, from.name.same ? o : win(t, .3, .75)); put(quote, qx, qy, qk, win(t, .3, .75))
    const f = from.right, edge = along(f.x, right.x + right.w)
    const rk = along(f.k, 1); put(right, edge - right.w * rk, along(f.y + was, right.y), rk, f.same ? o : win(t, .4, .85))
    put(under, edge - under.w, along(from.quote.y + was, under.y), 1, win(t, .4, .85))

    R.logo.el.style.opacity = 0; if (R.line) R.line.el.style.opacity = 0
    put(R.name, nx, ny, nk / from.name.k, from.name.same ? 0 : old * o); if (R.note) put(R.note, qx, qy, qk / from.quote.k, old * o)
    const kept = f.same; put(R.right, R.right.x, R.right.y + was + (S.logo.y - R.logo.y) * t, 1, kept ? 0 : old * o); if (R.chip) put(R.chip, R.chip.x, R.chip.y + was + (S.logo.y - R.logo.y) * t, 1, old * o)
    R.li.style.borderColor = `rgb(232 237 252 / ${old})`

    const late = win(t, .5, .95); S.near.forEach((x, i) => lift(x, ride, late, i === 1 ? Math.max(0, nx + name.w * nk - name.x - name.w) : 0)); S.late.forEach(x => x.style.opacity = late); S.line.style.opacity = 0
    const thin = from.line, g = from.plot, at = Object.fromEntries(Object.keys(thin).map(k => [k, along(thin[k] + (/top|low|foot/.test(k) ? was : 0), g[k])])), line = stock.line()
    draws.clean(); ink(draws.pen, line, at); canvas.style.opacity = R.line ? o : win(t, .04, .34)
    const { plot } = S, end = at.low + (at.top - at.low) * line.at(-1)[1]
    S.now.style.transform = `translate(${(at.x + at.w - plot.x - plot.w).toFixed(2)}px,${(end - plot.y - plot.h * parseFloat(S.now.style.top) / 100).toFixed(2)}px)`; S.now.style.opacity = win(t, .6, .95)
  }


  let scrolled = 0
  const follow = () => layer.style.translate = `0 ${scrolled - view.scrollTop}px`
  const park = page => { const o = origin(), r = page.getBoundingClientRect(); page.inert = true; page.style.cssText = `position:absolute;left:${r.x - o.x}px;top:${r.y - o.y}px;width:${r.width}px`; layer.append(page) }
  const seat = (page, top) => { page.inert = false; page.style.cssText = ''; view.style.transition = 'none'; view.replaceChildren(page); view.scrollTop = top; scrolled = view.scrollTop; view.style.transition = ''; follow() }
  function begin() { for (const x of [list, sheet]) x.getAnimations().forEach(a => a.cancel()); if (!layer.isConnected) { view.before(layer); view.addEventListener('scroll', follow) } stock.growing(true) }
  const api = {
    layer, p, get row() { return row }, get stock() { return stock }, sheet,
    places: () => new Map([...R.pieces, { el: R.li, rest: R.rest, side: 0, me: true }].map(x => [x.el, x.me ? { y: 0, o: 1 } : { y: mix(x.rest.y * b.at, x.side < 0 ? -R.up : x.side ? R.down : 0, p.at), o: +x.el.style.opacity || 0 }])),
    open() {
      if (over) { before = over.places(); over.free(); b.at = 1; b.v = 0; b.go(0, 0) }
      begin(); if (R) slide(R, view.scrollTop); else readList()
      park(list); seat(sheet, 0); if (S) slide(S, 0); else readSheet()
      plan(); draw(); p.go(1)
    },
    close(top, redraw) {
      begin(); if (S) slide(S, view.scrollTop); else { readSheet(); p.at = p.to = 1 }
      park(sheet); seat(list, top)
      const [changed, now] = redraw(); if (!now) { api.end(); return false }
      if (changed || !R) { row = now; R = null; before = new Map; over = null; readList() } else slide(R, view.scrollTop)
      stock.home(); plan(); draw(); p.go(0); return true
    },
    free() { api.freed = true; view.removeEventListener('scroll', follow) },
    end() {
      p.stop(); b.stop(); layer.parentNode?.classList.remove('lands'); layer.remove(); view.removeEventListener('scroll', follow); from = null
      for (const el of used) if (!api.freed || el !== R.li && !R.pieces.some(x => x.el === el)) still(el)
      if (R) R.li.style.removeProperty('border-color')
      for (const page of [list, sheet]) if (page.parentNode === layer) { page.remove(); page.inert = false; page.style.cssText = '' }
      stock.growing(false); ended?.(api)
    },
  }
  p.done = () => api.end()
  return api
}

/* The amount becomes the receipt. The form and the review are both real and both there while it moves: the one you are on keeps its place in the panel,
   the other is laid over it exactly where it stood. The number you typed gets a copy, because it leaves one and lands in the other.
   flow: what holds the steps. order and review: the two steps. room: the panel, when its own height should follow */
export function fold({ isle, flow, order, review, room, ended }) {
  const under = document.createElement('div'), box = document.createElement('div'), figure = document.createElement('div'), used = new Set, q = (s, r) => { const x = $(s, r); return x?.getClientRects().length ? x : null }
  under.className = 'folds'; box.className = 'i-box'; under.append(box); figure.className = 'figure num'; figure.ariaHidden = under.ariaHidden = true
  const p = spring(0, draw), e = spring(0, draw)
  let F, P, plan, extra = 0, onReview = false
  const zero = { x: 0, y: 0 }, keep = (...list) => list.forEach(x => { if (x) used.add(x) }), at = x => x && spot(x, zero), all = x => x && spot(x, zero, x.getBoundingClientRect())
  const lines = r => new Map($$('p', r).filter(x => x.getClientRects().length).map(x => [x.firstChild.textContent, { label: at(x.firstChild), value: at(x.lastChild), p: x }]))

  function readForm() {
    const label = $('#i-much label', order), signs = q('i', label), num = $('.i-num', label), text = $('s', num), a = (signs || num).getBoundingClientRect(), b = words(text.firstChild ? text : num)
    F = { tall: room?.offsetHeight, logo: all($('#i-pick .mark', order)), name: at($('#i-pick > span', order)), price: at($('#i-line span', order)), rows: lines($('#i-sum', order)), box: all($('#i-sum', order)), button: all($('#i-check', order)),
      sum: { x: a.x, y: b.y, h: b.height, size: getComputedStyle(label).fontSize, says: (signs ? '$' : '') + $('input', num).value }, hides: [signs, num], fades: ['#i-way', '#i-pick', '#i-sum', '#i-limit', '#i-set'].map(s => q(s, order)).filter(Boolean) }
    F.logo.radius = parseFloat(getComputedStyle(F.logo.el).borderRadius)
  }
  function readReview() {
    P = { tall: room?.offsetHeight, logo: all($('.mark', review)), name: at($('h2', review)), about: at($('#i-about', review)), rows: lines($('.i-rows', review)), box: all($('.i-rows', review)), button: all($('#i-place', review)), cancel: all($('#i-cancel', review)), pair: $('.i-pair', review) }
    P.logo.radius = parseFloat(getComputedStyle(P.logo.el).borderRadius)
  }

  function match() {
    const into = review.dataset.into, was = { 'Left after': 'Buying power' }
    plan = [...P.rows].map(([name, z]) => {
      const price = /rice$/.test(name) && name !== 'Limit price' && F.price, a = F.rows.get(name) || F.rows.get(was[name]), sum = z.value.el.id === into
      return { z, a, from: price || a?.label, same: price || a && !was[name], sum, kept: a && !sum && a.value.el.textContent === z.value.el.textContent }
    })

    plan.forEach((x, i) => { if (x.from) return; const up = plan.slice(0, i).findLast(x => x.from), down = plan.slice(i).find(x => x.from); if (!up || !down) { const n = up || down; if (n) x.from = { y: n.from.y + x.z.label.y - n.z.label.y }; return } const [a, z] = [up, down].map(n => n.z.label.y); x.from = { y: mix(up.from.y, down.from.y, (x.z.label.y - a) / (z - a)) } })
    const total = plan.find(x => x.sum), says = total.z.value.el.textContent, typed = says.startsWith(F.sum.says) ? F.sum.says : says
    figure.innerHTML = `${typed}<span>${says.slice(typed.length)}</span>`; figure.style.fontSize = F.sum.size; figure.style.transform = ''; flow.append(figure)
    const f = at(figure); figure.at = f; total.k = total.z.value.h / f.h
    keep(...F.fades, ...F.hides, F.logo.el, F.name.el, F.price?.el, F.button.el, P.logo.el, P.name.el, P.about.el, P.button.el, P.cancel.el)
    for (const x of plan) keep(x.z.label.el, x.z.value.el, x.a?.label.el, x.a?.value.el)
  }


  const passed = z => { const to = plan.find(x => x.sum).z.value.y; return F.box.w < 400 && z.value.y > Math.min(F.sum.y, to) - 4 && z.value.y < Math.max(F.sum.y, to) }
  function draw() {
    if (!plan) return
    const t = p.at, out = 1 - win(t, 0, .35), come = win(t, .4, .85), along = (a, z) => mix(a, z, t), see = (x, o) => { if (x) (x.el || x).style.opacity = o }
    if (room) { const tall = along(F.tall, P.tall) + extra * e.at, own = onReview ? P.tall : F.tall; isle.style.height = tall.toFixed(2) + 'px'; $('header', room).style.transform = `translateY(${(own - tall).toFixed(2)}px)` }
    F.fades.forEach(x => see(x, out)); F.hides.forEach(x => see(x, 0)); [F.logo, F.name, F.price].forEach(x => see(x, 0))
    const o = under.at; box.style.cssText = `width:${along(F.box.w, P.box.w).toFixed(2)}px;height:${along(F.box.h, P.box.h).toFixed(2)}px;transform:translate(${(along(F.box.x, P.box.x) - o.x).toFixed(2)}px,${(along(F.box.y, P.box.y) - o.y).toFixed(2)}px)`

    const k = along(F.logo.w / P.logo.w, 1); put(P.logo, along(F.logo.x, P.logo.x), along(F.logo.y, P.logo.y), k); P.logo.el.style.borderRadius = (along(F.logo.radius, P.logo.radius) / k).toFixed(2) + 'px'
    put(P.name, along(F.name.x, P.name.x), along(F.name.y, P.name.y), along(F.name.h / P.name.h, 1)); P.name.el.style.color = `rgb(${along(143, 255)} ${along(161, 255)} ${along(161, 255)})`
    put(P.about, along(F.name.x, P.name.x), along(F.logo.y, P.logo.y) + P.about.y - P.logo.y, 1, come)

    for (const { z, a, from, same, sum, kept, k: small } of plan) {
      const y = from ? along(from.y, z.label.y) : z.label.y, by = y - z.label.y
      put(z.label, z.label.x, y, 1, same ? 1 : come); if (a) { put(a.label, a.label.x, y, 1, same ? 0 : out) }
      if (sum) {
        const f = figure.at, s = along(1, small); put(f, along(F.sum.x, z.value.x + z.value.w - f.w * small), along(F.sum.y, z.value.y), s); figure.lastChild.style.opacity = win(t, .5, .9)
        see(z.value, 0); if (a) see(a.value, out)
      } else { put(z.value, z.value.x, a ? along(a.value.y, z.value.y) : z.value.y + by, 1, kept ? passed(z) ? Math.max(out, come) : 1 : come); if (a) see(a.value, kept ? 0 : out) }
    }

    const me = onReview ? P.button : F.button, w = along(F.button.w, P.button.w), h = along(F.button.h, P.button.h), x = along(F.button.x, P.button.x), y = along(F.button.y, P.button.y), first = 1 - win(t, .05, .4), then = win(t, .4, .8)
    me.el.style.cssText = `width:${w.toFixed(2)}px;height:${h.toFixed(2)}px;margin-bottom:${(me.h - h).toFixed(2)}px;transform:translate(${(x - me.x).toFixed(2)}px,${(y - me.y).toFixed(2)}px);color:rgb(0 0 0 / ${onReview ? then : first});--other:rgb(0 0 0 / ${onReview ? first : then})`
    see(onReview ? F.button : P.button, 0)
    const { cancel } = P, space = Math.max(0, x - (P.button.x - cancel.x - cancel.w) - cancel.x)
    cancel.el.style.cssText = `width:${space.toFixed(2)}px;height:${h.toFixed(2)}px;margin-bottom:${(cancel.h - h).toFixed(2)}px;transform:translate(0,${(y - cancel.y).toFixed(2)}px);opacity:${space > 6 ? come : 0}`
  }

  const api = {
    leave(from) { onReview = from; if (onReview ? !P : !F) onReview ? readReview() : readForm(); return api },
    go(to, tall) {
      const fresh = !plan; onReview = to
      if (to ? !P : !F) to ? readReview() : readForm()
      flow.classList.add('folding'); room?.classList.add('folding-room'); flow.prepend(under)
      const [gone, here, where] = to ? [order, review, F] : [review, order, P], o = flow.getBoundingClientRect(); under.at = { x: o.x, y: o.y }
      here.inert = false; here.style.cssText = ''; gone.hidden = false; gone.inert = true; gone.style.cssText = `position:absolute;left:0;top:0;width:${o.width}px`
      const mark = (to ? F.box : P.box), now = mark.el.getBoundingClientRect(); gone.style.top = `${mark.y - now.y}px`
      if (fresh) { p.at = p.to = to ? 0 : 1; match() } else { const f = figure.at; figure.style.transform = ''; Object.assign(f, at(figure)) }
      F.button.el.dataset.other = 'Place order'; P.button.el.dataset.other = 'Review'
      if (fresh && room) { extra = tall - (to ? F.tall : P.tall); if (Math.abs(extra) > 1) { e.at = 1; e.go(0, 0) } else extra = 0 }
      draw(); p.go(+to)
    },
    end() {
      p.stop(); e.stop(); if (!plan) return ended?.()
      plan = null; under.remove(); figure.remove(); flow.classList.remove('folding'); room?.classList.remove('folding-room'); isle.style.removeProperty('height'); if (room) $('header', room).style.removeProperty('transform')
      for (const x of used) for (const k of ['transform', 'opacity', 'color', 'width', 'height', 'margin-bottom', 'border-radius', '--other']) x.style.removeProperty(k)
      for (const x of [order, review]) { x.style.cssText = ''; x.inert = false; x.hidden = x !== (onReview ? review : order) }
      ended?.()
    },
  }
  p.done = () => api.end()
  return api
}

/* One logo travels from where it was to where it is now, over a step that has just changed. into() finds the new one, once it is there. Gives back a way to end it early */
export function carry(flow, was, into) {
  const a = was.getBoundingClientRect(), copy = was.cloneNode(true), r = parseFloat(getComputedStyle(was).borderRadius), side = getComputedStyle(was).fontSize
  return () => {
    const x = into(), z = x.getBoundingClientRect(), o = flow.getBoundingClientRect(), k = z.width / a.width, r2 = parseFloat(getComputedStyle(x).borderRadius) / k
    copy.style.cssText += `;position:absolute;z-index:3;left:${a.x - o.x}px;top:${a.y - o.y}px;width:${a.width}px;height:${a.height}px;margin:0;font-size:${side};transform-origin:0 0;will-change:transform;pointer-events:none`; flow.append(copy); x.style.visibility = 'hidden'
    const end = () => { p.stop(); copy.remove(); x.style.visibility = '' }, p = spring(0, () => { const t = p.at; copy.style.transform = `translate(${mix(0, z.x - a.x, t).toFixed(2)}px,${mix(0, z.y - a.y, t).toFixed(2)}px) scale(${mix(1, k, t).toFixed(4)})`; copy.style.borderRadius = mix(r, r2, t).toFixed(2) + 'px' })
    copy.style.borderRadius = r + 'px'; p.done = end; p.go(1); return end
  }
}
