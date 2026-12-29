import { $, $$ } from './core.js'
import { spring, mix, win } from './grow.js'
const TURN = 360 / 7
const HUB = 205 / 400
const rect = (x, o) => { const r = x.getBoundingClientRect(); return { x: r.x - o.x, y: r.y - o.y, w: r.width, h: r.height } }
const words = (node, o, text) => { const r = document.createRange(); r.selectNodeContents(node); if (text) r.setEnd(node, node.data.trimEnd().length); return rect(r, o) }
const move = (el, x, y, k = 1, o = 1) => { el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${k.toFixed(4)})`; el.style.opacity = o }
const angle = x => { const m = new DOMMatrix(getComputedStyle(x).transform); return Math.atan2(m.b, m.a) * 180 / Math.PI }

let live = null
export const end = () => live?.end()
export const now = () => live && { at: live.p.at, v: live.p.v }
export function change(view, { list, sheet, card, to, was, from, landed }) {
  live?.end()
  const body = view.parentNode, o = body.getBoundingClientRect(), gone = to ? list : sheet, out = document.createElement('div'), over = document.createElement('div'), used = new Set, keep = x => { used.add(x); return x }
  out.className = 'pick-out'; over.className = 'pick-over'; over.ariaHidden = true; out.inert = true; body.append(out, over); out.append(gone); gone.style.cssText = `position:absolute;left:${was.x - o.x}px;top:${was.y - o.y}px;width:${was.width}px`
  const row = card.closest('.row'); row.classList.add('pick-moves'); if (was.slid) row.scrollLeft = was.slid

  const cover = $('.cover', sheet), top = $('.list-head', sheet), small = $('small', card), A = { ...rect(card, o), r: 8, title: words($('b', card), o), count: words(small.firstChild, o, true), chip: rect($('i', small), o) }, Z = { ...rect(cover, o), r: 16, title: words($('h1', cover), o), count: words($('span', top), o), chip: rect($('.chip', top), o) }
  const pic = $('.art img', card), pic2 = $('.art img', cover), size = (img, box) => { const s = img.style.transform; img.style.transition = 'none'; img.style.transform = 'none'; const r = rect(img, o); img.style.transform = s; img.style.transition = ''; return { x: r.x - box.x, y: r.y - box.y, w: r.width ?? r.w, h: r.h } }
  if (pic) { A.spin = angle(pic); A.pic = size(pic, A); Z.pic = size(pic2, Z) }
  const px = (e, k) => parseFloat(getComputedStyle(e)[k]) || 0, name = $('b', card), head = $('h1', cover), lines = e => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map(x => Math.round(x.y))).size }, big = px(head, 'fontSize'), shrink = px(name, 'fontSize') / big
  const breaks = lines(name) + lines(head) > 2; if (breaks) { A.title = rect(name, o); Z.title = rect(head, o) }

  const says = (node, cls) => { const e = document.createElement('span'); e.className = 'pick-says num ' + cls; e.textContent = node.textContent.trim(); return e }, count = $('span', top), chip = $('.chip', top)
  const box = document.createElement('div'); box.className = 'pick-box'; const art = $('.art', cover).cloneNode(true); art.style.zIndex = 'auto'; box.append(art); const img = $('img', art)
  if (img) img.style.cssText = `left:0;top:0;right:auto;width:${Z.pic.w}px;transition:none;transform-origin:50% ${HUB * 100}%`
  const dark = says(count, 'dark'), tag = says(chip, chip.className), white = says(count, 'white'), glass = says($('i', small), 'glass'), title = document.createElement('span'); title.className = 'pick-title'; title.textContent = head.textContent; title.style.fontSize = big + 'px'
  const small2 = breaks && title.cloneNode(true); if (breaks) { title.style.cssText += `;white-space:normal;text-wrap:pretty;width:${Z.title.w + .5}px`; small2.style.cssText = `font-size:${shrink * big}px;white-space:normal;width:${A.title.w + .5}px;line-height:${getComputedStyle(name).lineHeight};letter-spacing:${getComputedStyle(name).letterSpacing}` }
  const arrow = $('.icon', card)?.cloneNode(true); if (arrow) { arrow.style.cssText = 'position:absolute;width:22px;height:22px;transition:none'; arrow.at = +getComputedStyle($('.icon', card)).opacity }
  title.style.lineHeight = breaks ? getComputedStyle(head).lineHeight : Z.title.h + 'px'; const tight = px(head, 'letterSpacing'), loose = breaks ? tight : tight + (A.title.w / shrink - Z.title.w) / title.textContent.length
  dark.style.lineHeight = white.style.lineHeight = Z.count.h + 'px'
  const thin = parseFloat(getComputedStyle(count).letterSpacing) || 0, airy = thin + (A.count.w * Z.count.h / A.count.h - Z.count.w) / dark.textContent.length
  box.append(title, ...small2 ? [small2] : [], white, glass); if (arrow) box.append(arrow); over.append(dark, tag, box)

  const pieces = [], brim = rect(row, o), edge = brim.x + brim.w, faded = row.classList.contains('more') && A.x + A.w > edge - 110
  for (let x = card; x !== list; x = x.parentNode) for (const el of x.parentNode.children) { if (el === x) continue; const r = el.getBoundingClientRect(), c = x.getBoundingClientRect(); if (r.height) pieces.push({ el: keep(el), x: x === card ? Math.sign(r.x - c.x) : 0, y: x === card ? 0 : r.bottom <= c.top + 2 ? -1 : 1 }) }
  keep(row); keep(card).style.visibility = 'hidden'; keep(cover).style.visibility = 'hidden'; keep(count).style.visibility = keep(chip).style.visibility = 'hidden'
  const back = keep($('.back', sheet)), note = keep($('small', top)), rows = $$('.bands li', sheet).map(keep)
  for (const x of used) x.classList.add('pick-moves')

  const p = spring(from?.at ?? 1 - to, draw); p.v = from?.v ?? 0
  function draw() {
    const t = p.at, along = (a, z) => mix(a, z, t), x = along(A.x, Z.x), y = along(A.y, Z.y), w = along(A.w, Z.w), h = along(A.h, Z.h), foot = y + h - Z.y - Z.h
    box.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`; box.style.width = w.toFixed(2) + 'px'; box.style.height = h.toFixed(2) + 'px'; box.style.borderRadius = along(A.r, Z.r).toFixed(2) + 'px'
    if (img) { const k = along(A.pic.w, Z.pic.w) / Z.pic.w, big = Z.pic.w; img.style.transform = `translate(${(along(A.pic.x, Z.pic.x) - big * (1 - k) / 2).toFixed(2)}px,${(along(A.pic.y, Z.pic.y) - Z.pic.h * (1 - k) * HUB).toFixed(2)}px) rotate(${along(A.spin, TURN).toFixed(2)}deg) scale(${k.toFixed(4)})` }
    if (faded) { const a = win(t, 0, .4); over.style.webkitMask = over.style.mask = a < 1 ? `linear-gradient(90deg, #000 ${edge - 110}px, rgb(0 0 0 / ${a.toFixed(3)}) ${edge}px)` : '' }
    title.style.letterSpacing = along(loose, tight).toFixed(3) + 'px'; dark.style.letterSpacing = white.style.letterSpacing = along(airy, thin).toFixed(3) + 'px'
    move(title, along(A.title.x, Z.title.x) - x, along(A.title.y, Z.title.y) - y, along(shrink, 1), breaks ? win(t, .3, .7) : 1)
    if (small2) move(small2, along(A.title.x, Z.title.x) - x, along(A.title.y, Z.title.y) - y, along(1, 1 / shrink), 1 - win(t, .15, .5))
    const cx = along(A.count.x, Z.count.x), cy = along(A.count.y, Z.count.y), ck = along(A.count.h / Z.count.h, 1), gx = along(A.chip.x, Z.chip.x), gy = along(A.chip.y, Z.chip.y), gk = along(A.chip.h / Z.chip.h, 1)
    move(dark, cx, cy, ck); move(white, cx - x, cy - y, ck); move(tag, gx, gy, gk); move(glass, gx - x, gy - y, gk)
    if (arrow) move(arrow, w - 42, h - 40, 1, arrow.at * (1 - win(t, 0, .25)))

    row.style.transform = `translateY(${(y - A.y).toFixed(2)}px)`
    for (const q of pieces) move(q.el, q.x > 0 ? x + w - A.x - A.w : q.x < 0 ? x - A.x : 0, q.y < 0 ? y - A.y : q.y > 0 ? y + h - A.y - A.h : 0, 1, 1 - win(t, q.x ? .1 : 0, q.x ? .6 : .4))

    move(back, 0, Math.min(40, y - Z.y), 1, win(t, .6, .97)); move(note, 0, foot, 1, win(t, .8, .99))
    rows.forEach((el, i) => move(el, 0, foot + (18 + i * 16) * (1 - t), 1, win(t, .28 + Math.min(i, 6) * .05, .74 + Math.min(i, 6) * .035)))
  }
  const me = live = { p, end() {
    if (live !== me) return; live = null; p.stop(); out.remove(); over.remove()
    for (const x of used) { x.classList.remove('pick-moves'); for (const k of ['transform', 'opacity', 'visibility']) x.style[k] = '' } gone.style.cssText = ''
  } }
  p.done = () => { me.end(); landed?.() }; draw(); p.go(to, from ? 0 : 7); if (p.at === to) me.end(); return me
}
