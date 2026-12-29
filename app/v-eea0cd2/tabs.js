import { $, $$ } from './core.js'
import { mix, win } from './grow.js'
const glide = (t, rate = 11.5, push = 7) => t <= 0 ? 0 : 1 + (-1 + (push - rate) * t) * Math.exp(-rate * t)
const LASTS = 1.15, OWN = 'h1:not(.big), .numbers, .choices > *, .bands li, .picks, .label, .power, .wallets > *'
const flower = new Image; flower.src = new URL('art/silhouette-02.svg', import.meta.url); flower.decode().catch(() => {})

const PAD = 16
function letters(el, from) {
  const node = el.firstChild, words = node?.data?.trimEnd() || '', r = document.createRange(), dot = words.search(/\.|$/), out = new Map; let y = 0, h = 0
  ;[...words].forEach((c, i) => {
    r.setStart(node, i); r.setEnd(node, i + 1); const b = r.getBoundingClientRect(), left = words.slice(i + 1, Math.max(i + 1, dot)).replace(/\D/g, '').length
    out.set(/\d/.test(c) ? 'd' + (i < dot ? left : dot - i) : c === ',' ? ',' + left : c, { c, x: b.x - from.x, w: b.width }); y = b.y - from.y; h = b.height
  })
  return { cols: out, y, h, worth: parseFloat(words.replace(/[^\d.]/g, '')) || 0 }
}
function roller(parent, like) {
  const box = document.createElement('div'), cells = new Map; box.className = 'roller num'; box.ariaHidden = true; box.style.fontSize = getComputedStyle(like).fontSize; parent.append(box)
  let end, state = new Map, y0 = 0, up = true
  const cell = key => { if (!cells.has(key)) { const e = document.createElement('i'); if (key[0] === 'd') { e.className = 'd'; e.innerHTML = '<s></s><s></s>' } box.append(e); cells.set(key, { e, a: e.children[0], b: e.children[1] }) } return cells.get(key) }
  function paint(key, { c, x, w, v, o }, h) {
    const { e, a, b } = cell(key); e.style.transform = `translateX(${x.toFixed(2)}px)`; e.style.opacity = o; e.style.visibility = o < .004 ? 'hidden' : 'visible'; e.style.width = w + 'px'; e.style.height = h + (a ? 2 * PAD : 0) + 'px'
    if (!a) { if (e.textContent !== c) e.textContent = c; return }
    const n = Math.floor(v + 1e-6), f = Math.max(0, v - n), A = (n % 10 + 10) % 10 + '', B = (n + 11) % 10 + '', far = h * .8
    if (a.textContent !== A) a.textContent = A; if (b.textContent !== B) b.textContent = B
    a.style.opacity = 1 - win(f, .35, .9); b.style.opacity = win(f, .1, .65); a.style.transform = `translateY(${(-f * far).toFixed(2)}px)`; b.style.transform = `translateY(${((1 - f) * far).toFixed(2)}px)`
  }
  return {
    get now() { return { cols: state, y: y0 } },
    aim(from, to) {
      up = to.worth >= from.worth; y0 = from.y; end = { ...to, was: from.y, start: new Map }
      for (const [k, q] of from.cols) end.start.set(k, { ...q, o: q.o ?? 1, v: q.v ?? +q.c })
      box.style.lineHeight = to.h + 'px'
    },
    draw(t) {
      state = new Map; y0 = mix(end.was, end.y, glide(t)); box.style.transform = `translate(0,${y0.toFixed(2)}px)`
      for (const key of new Set([...end.start.keys(), ...end.cols.keys()])) {
        const A = end.start.get(key), B = end.cols.get(key), place = key[0] === 'd' ? +key.slice(1) : 0, k = glide(t), r = glide(t - .03 * Math.max(0, place + 2) * .8, 8.6, 5), q = { c: (B || A).c, w: (B || A).w }
        q.x = A && B ? mix(A.x, B.x, k) : (B || A).x; q.o = A && B ? mix(A.o, 1, win(k, 0, .5)) : B ? win(k, .35, .9) : A.o * (1 - win(k, 0, .35))
        if (key[0] === 'd') { const v0 = A ? A.v : +B.c + (up ? -1 : 1), goal = B ? +B.c : A.v, m = n => ((n % 10) + 10) % 10; q.v = B ? v0 + (up ? m(goal - v0) > 9.98 ? 0 : m(goal - v0) : -(m(v0 - goal) > 9.98 ? 0 : m(v0 - goal))) * r : A.v }
        state.set(key, q); paint(key, q, end.h)
      }
      for (const [key, { e }] of cells) if (!state.has(key)) { e.remove(); cells.delete(key) }
    },
  }
}

let live = null
export const end = () => live?.end(), busy = () => !!live
const box = (el, from) => { const r = el.getBoundingClientRect(); return { x: r.x - from.x, y: r.y - from.y, w: r.width, h: r.height } }
const heading = page => { const h = $('h1.big', page); return h && /^[+−]?\$[\d,]/.test(h.textContent) ? h : null }

export function look(view, page, chart) {
  const o = view.parentNode.getBoundingClientRect(), h = heading(page), trends = $('.trends > header', page), tile = $('.wallet-tile span', page)
  return { o, page, top: box(page, o), number: live?.number ? { ...live.number.now, worth: live.worth } : h && letters(h, o), trends: trends && box(trends, o), tile: live?.tile || tile && { ...box(tile, o), k: 1, o: 1 }, sunk: live ? live.sunk : +!(chart && page.contains(chart.el)) }
}
export function change(view, was, page, chart) {
  const body = view.parentNode, { o } = was; live?.end(true)
  const out = document.createElement('div'), over = document.createElement('div'); out.className = 'tabs-out'; over.className = 'tabs-over'; out.inert = true; body.append(out, over)
  out.append(was.page); Object.assign(was.page.style, { position: 'absolute', left: was.top.x + 'px', top: was.top.y + 'px', width: was.top.w + 'px' })
  const here = !!chart && page.contains(chart.el), leaves = !!chart && was.page.contains(chart.el), M = { sunk: was.sunk, worth: 0, number: null, tile: null }, touched = new Set, style = (el, k, v) => { touched.add(el); el.style[k] = v }

  let home = 0; const h = heading(page), oldH = heading(was.page), sup = h && $('sup', h)
  if (h && was.number) {
    const to = letters(h, o); home = to.y; M.worth = to.worth; M.number = roller(over, h); M.number.aim(was.number, to)
    style(h, 'color', 'transparent'); if (sup) style(sup, 'color', 'var(--text)'); if (oldH) style(oldH, 'visibility', 'hidden')
  }

  const trends = $('.trends', page), oldTrends = $('.trends', was.page), th = trends && box($('header', trends), o), rise = th && was.trends ? Math.min(was.trends.y, Math.max(o.height + 20, th.y)) - th.y : 0
  if (oldTrends) oldTrends.style.visibility = 'hidden'

  const mine = $$(OWN, page).filter(x => x.getBoundingClientRect().top < o.bottom + 60), old = $$(OWN, was.page)
  if (h && !was.number) mine.unshift(h); if (oldH && !h) old.push(oldH)
  const lone = leaves || here && was.sunk > .01 ? [$('.under', chart.el), $('.switch', chart.el)] : []

  const tileEl = $('.wallet-tile span', page), oldTile = $('.wallet-tile span', was.page), face = tileEl || oldTile || was.tile?.k > .02 ? document.createElement('div') : null; let A, B
  if (face) {
    face.className = 'tabs-tile'; face.innerHTML = '<b></b><i></i>'; over.append(face); const plot = (here || leaves) && box($('.plot', chart.el), o)
    const piece = final => { const r = plot && chart.where('usdc', final); return r ? { x: plot.x + r.x, y: plot.y + r.y, w: r.w, h: r.h, k: 0, o: +!r.melts, melts: r.melts } : plot ? { x: plot.x + plot.w - 3, y: plot.y + chart.strip() - 6.5, w: 3, h: 13, k: 0, o: 0 } : null }
    A = was.tile && (oldTile || was.tile.k > .001) ? was.tile : piece(false); B = tileEl ? { ...box(tileEl, o), k: 1, o: 1 } : piece(true); A ||= { ...B, o: 0, alone: true }; B ||= { ...A, o: 0, alone: true }
    if (tileEl) style(tileEl, 'visibility', 'hidden'); if (oldTile) oldTile.style.visibility = 'hidden'
  }
  chart?.hide(face ? 'usdc' : '')
  let raf, began

  function draw(t) {
    const k = glide(t); M.number?.draw(t); if (sup && M.number) { style(sup, 'opacity', win(k, .5, .95)); style(sup, 'transform', `translateY(${(M.number.now.y - home).toFixed(2)}px)`) }
    if (trends) { style(trends, 'transform', `translateY(${(rise * (1 - k)).toFixed(2)}px)`); if (rise < 0) style(trends, 'opacity', 1 - win(k, 0, .3) + win(k, .9, 1)) }
    for (const x of old) { x.style.opacity = 1 - win(k, 0, .4); x.style.transform = `translateY(${(14 * k).toFixed(2)}px)` }
    mine.forEach((x, i) => { const late = x.matches('.label') ? .16 : tileEl ? .14 + i * .03 : Math.min(i, 6) * .03; style(x, 'opacity', win(glide(t - late), .3, .85)); style(x, 'transform', `translateY(${(26 * (1 - glide(t - .03 - late))).toFixed(2)}px)`) })
    for (const x of lone) style(x, 'opacity', leaves ? 1 - win(k, 0, .4) : win(k, .4, .9))
    if (leaves || here && was.sunk > .01) { M.sunk = mix(was.sunk, +leaves, k); chart.sink(M.sunk) } else M.sunk = +!here
    if (!face) return
    const q = M.tile = { x: mix(A.x, B.x, k), y: mix(A.y, B.y, k), w: mix(A.w, B.w, k), h: mix(A.h, B.h, k), k: mix(A.k, B.k, k), o: B.o ? mix(A.o, 1, A.alone ? win(k, .4, .9) : win(k, 0, .3)) : A.o * (1 - (B.alone ? win(k, 0, .4) : win(k, .6, .97))) }
    if (B.melts) chart.hide('usdc', win(k, .5, .9))
    Object.assign(face.style, { transform: `translate(${q.x.toFixed(2)}px,${q.y.toFixed(2)}px)`, width: q.w + 'px', height: q.h + 'px', borderRadius: Math.min(q.w, q.h) * mix(.5, .24, q.k) + 'px', opacity: q.o })
    face.style.setProperty('--k', win(q.k, .45, 1)); face.lastChild.style.opacity = win(q.k, .5, .95)
  }
  const frame = now => { began ??= now - 8; const t = (now - began) / 1000; if (t >= LASTS) return M.end(); draw(t); raf = requestAnimationFrame(frame) }
  M.end = again => {
    if (live !== M) return; live = null; cancelAnimationFrame(raf); if (!again) draw(9)
    for (const x of touched) for (const p of ['color', 'opacity', 'transform', 'visibility']) x.style[p] = ''
    out.remove(); over.remove(); if (chart && !again) { chart.hide(''); if (here) chart.sink(0) }
  }
  live = M; draw(0); raf = requestAnimationFrame(frame)
}
