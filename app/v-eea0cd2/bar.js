import { $, $$, calm } from './core.js'
import { win } from './grow.js'

const solid = (d, box = 48) => `<svg viewBox="0 0 ${box} ${box}" aria-hidden="true">${d.startsWith('<') ? d : `<path d="${d}"/>`}</svg>`
export const SIGN = {
  rose: solid('<path d="M125.694.943a2.570 2.570 0 0 1 3.982 0l33.063 40.401.701.862a126 126 0 0 1 21.652 38.335 101 101 0 0 1 22.061-2.717l29.911-.219a2.570 2.570 0 0 1 2.541 3.082l-19.001 94.691C213.371 221.092 174.545 256 127.685 256c-46.729 0-85.468-34.713-92.857-80.237L15.708 80.688a2.570 2.570 0 0 1 2.541-3.083l30.013.219a101 101 0 0 1 22.022 2.696 126 126 0 0 1 22.346-39.176zM107.721 54.194a107 107 0 0 0-24.223 52.518 80.800 80.800 0 0 0-35.377-8.837l-8.903-.065 14.938 74.282c5.683 36.199 36.439 63.857 73.529 63.857 37.202 0 68.032-27.825 73.580-64.185l14.840-73.954-8.812.064a80.800 80.800 0 0 0-35.408 8.916 107 107 0 0 0-24.235-52.596l-19.965-24.395z"/><ellipse cx="159.683" cy="160.127" rx="24.019" ry="32.056"/><ellipse cx="95.632" cy="160.127" rx="24.019" ry="32.056"/>', 256),
  trade: solid('M11.994 47.986H9.746L0 38.992l9.746-8.996h2.248zM38.983 34.494a8.995 8.995 0 0 1 8.996 8.994h-26.99a8.995 8.995 0 0 1-8.995-8.994zM23.979 16.503a7.438 7.438 0 1 1 0 14.876 7.438 7.438 0 0 1 0-14.876M48 9.008l-9.746 8.996h-2.248V.013h2.248zM27.009 4.511a8.996 8.996 0 0 1 8.997 8.995H9.001A8.995 8.995 0 0 1 .007 4.511z'),
  deposit: solid('M24.02 9.009a34.24 34.24 0 0 1 23.99 32.633v3.355A3.003 3.003 0 0 1 45.008 48H2.993a3.003 3.003 0 0 1-3.004-3.003v-3.343A34.24 34.24 0 0 1 23.998 9.015zM35.978 0a6.015 6.015 0 0 1-6.017 6.016H18.079A6.015 6.015 0 0 1 12.063 0z'),
  watch: '<svg viewBox="0 0 16 16" aria-hidden="true"><path class="line" d="M4 1.500h8v13l-4-3-4 3z"/></svg>',
  transfer: solid('M32.996 41.983a3.004 3.004 0 0 1 3.003 3.004V48h-24v-3.013a3.004 3.004 0 0 1 3.003-3.004zM27.015 41.976h-6.017V17.993h6.017zM10.238 22.204a6.008 6.008 0 1 1-8.474-.002L6 17.967zM46.237 22.202a6.006 6.006 0 1 1-8.475 0L42 17.965zM48.034 11.995a3.004 3.004 0 0 1-3.004 3.004H2.97a3.004 3.004 0 0 1-3.004-3.004V8.982h48.068zM23.998 0a3.01 3.01 0 0 1 3.01 3.008v3.009H20.99V3.008A3.008 3.008 0 0 1 23.998 0'),
}
export const TOOLS = [['trade', 'Trade', 't'], ['deposit', 'Deposit', 'd'], ['transfer', 'Transfer', 'r'], ['watch', 'Watchlist', 'w'], ['rose', 'Ask Rose', 'k']]
const GROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 6.5 14 2m0 0h-4m4 0v4M6.5 9.5 2 14m0 0h4m-4 0v-4"/></svg>'
const CLOSE = '<svg class="thin" viewBox="0 0 12 12" aria-hidden="true"><path d="m1 1 10 10M11 1 1 11"/></svg>'
export const html = extra => `<div id="i-top"><div id="i-lead" aria-hidden="true"><div id="i-icons">${TOOLS.map(([t, name]) => `<i data-t="${t}">${SIGN[t]}</i><b data-t="${t}">${name}</b>`).join('')}</div><span id="i-words"></span></div>
  ${TOOLS.map(([t, name, key]) => `<button class="i-hit" data-tool="${t}" aria-label="${name}" aria-keyshortcuts="${key.toUpperCase()}"></button>`).join('')}<button class="i-icon" id="i-grow" aria-label="Full screen" hidden>${GROW}</button><button id="i-close" aria-label="Close" hidden>${CLOSE}</button>${extra}</div>`

const S = new Map, moving = new Set
const cut = { at: 0, to: 0, v: 0, near: .0006 }, slides = () => cut.at !== cut.to
const at = key => S.get(key)?.at ?? 0, busy = (...keys) => keys.some(k => moving.has(S.get(k)))
function go(key, to, snap) {
  let s = S.get(key); if (!s) S.set(key, s = { at: to, to, v: 0 })
  if (snap || calm) { s.at = s.to = to; s.v = 0; moving.delete(s); return }
  if (s.to === to) return
  const d = to - s.at, kick = 7 * d; s.to = to; s.near = Math.max(.0006, Math.min(.15, Math.abs(d) * .001))
  if (Math.sign(s.v) !== Math.sign(d) || Math.abs(s.v) < Math.abs(kick)) s.v = kick
  moving.add(s)
}
function along(s, dt, rate = 11.5) {
  const d = s.at - s.to, e = Math.exp(-rate * dt), q = s.v + rate * d; s.at = s.to + (d + q * dt) * e; s.v = (s.v - rate * q * dt) * e
  if (Math.sign(d) && Math.sign(s.at - s.to) !== Math.sign(d) || Math.abs(s.at - s.to) < s.near && Math.abs(s.v) < s.near * 20) { s.at = s.to; s.v = 0; return true }
}
const advance = dt => { for (const s of moving) if (along(s, dt)) moving.delete(s); if (slides()) along(cut, dt, cut.rate) }
const see = (e, o) => { e.style.opacity = o; e.style.visibility = o < .004 ? 'hidden' : 'visible' }, px = n => n.toFixed(2) + 'px'

export function shell({ isle, panel, steps }) {
  panel.insertAdjacentHTML('afterend', '<div id="i-strip" aria-hidden="true"><i></i><i></i></div>')
  const lead = $('#i-lead'), words = $('#i-words'), box = $('#i-box'), copy = $('#i-copy-sum'), x = $('#i-close'), grow = $('#i-grow'), segs = Object.fromEntries($$('.i-seg').map(e => [e.dataset.for, e]))
  const T = Object.fromEntries(TOOLS.map(([t, name]) => [t, { name, icon: $(`i[data-t=${t}]`, lead), word: $(`b[data-t=${t}]`, lead), hit: $(`.i-hit[data-tool=${t}]`) }])), named = Object.fromEntries(steps.map(e => [e.dataset.step, e]))
  const now = { mode: 'rest', tool: 'trade', step: '', first: 'trade', says: 'Trade', hot: null }
  const strip = $('#i-strip'), seated = $('[data-step=end] .gap'); let line = false
  let raf = 0, last = 0, led = null, live = new Map, sum = null
  const inner = () => Math.min(500, innerWidth - 24) - 40, spot = (e, o) => { if (!e?.getClientRects().length) return null; const r = e.getBoundingClientRect(); return { x: r.x - o.x - o.width / 2, y: o.bottom - r.y, w: r.width, h: r.height } }
  const parts = e => [...e.children].filter(c => !c.matches('.i-go, .i-pair'))

  function figure(step, o) {
    const e = step && $('[data-sum]', step); if (!e || !e.dataset.sum || !e.getClientRects().length) return null
    const els = $$('[data-digit]', e); if (!els.length) return null
    const r = els[0].getBoundingClientRect(); return { x: r.x - o.x - o.width / 2, y: o.bottom - r.y, k: parseFloat(getComputedStyle(els[0]).fontSize) / 40, says: e.dataset.sum, el: e }
  }


  function before() {
    const r = isle.getBoundingClientRect(), step = named[now.step], open = now.mode === 'open'
    if (!busy('bw', 'bh', 'low')) { go('bw', r.width, true); go('bh', r.height, true); go('low', innerHeight - r.bottom, true) }
    if (open && step) {
      const main = spot($('.i-main', step), r), f = figure(step, r)
      if (!busy('bx', 'by', 'bW', 'bH', 'bo')) { go('bo', +!!main, true); if (main) { go('bx', main.x, true); go('by', main.y, true); go('bW', main.w, true); go('bH', main.h, true) } }
      if (!sum && f) { go('ax', f.x, true); go('ay', f.y, true); go('ak', f.k, true) }
      now.sum = f
    } else now.sum = null
    return r
  }
  const seat = (e, on) => { e.classList.toggle('i-gone', !on); e.inert = !on }


  function aim(next, snap) {
    const from = now.mode, old = now.step, had = now.sum; Object.assign(now, { away: false }, next); now.sum = null
    const { mode, tool, step, hot } = now, W = innerWidth, open = mode === 'open', end = open && step === 'end', hush = end || mode === 'rest' && line, full = Math.min(500, W - 24), small = Math.min(350, full), rowW = Math.min(540, W - 24), n = TOOLS.length, me = open ? tool : now.first, row = mode === 'row'
    if (snap) finish()

    const here = named[step]
    if (open) { if (old !== step && named[old] && at('v' + old) > .004 && !snap) { named[old].hidden = false; seat(named[old], false); live.set(old, named[old]) } live.set(step, here); seat(here, true) } else if (here && at('v' + step) > .004) live.set(step, here)
    for (const [name, e] of live) for (const p of [...parts(e), ...$$('.i-go, .i-cancel', e)]) p.style.transform = p.style.width = ''
    const o = isle.getBoundingClientRect(), room = panel.getBoundingClientRect(), base = { x: o.x, width: o.width, bottom: room.bottom }
    const main = open && spot($('.i-main', here), base), bw = { rest: small, row: rowW, open: full, note: Math.min(380, W - 24) }[mode], bh = { rest: 60, row: 88, open: panel.offsetHeight, note: 60 }[mode]
    go('bw', bw, snap); go('bh', bh, snap); go('low', 32, snap)
    let c = 0
    TOOLS.forEach(([t], i) => {
      const { hit, wide } = T[t], first = t === me, cell = (rowW - 16) / n, mid = -rowW / 2 + 8 + cell * (i + .5), tuck = bw / 2 - 20 - (open ? 40 : 0) - 16 - (n - 2 - c) * 34; if (!first) c++
      const q = row ? { x: mid - 8, y: 20, o: 1, nx: mid - wide * .82 / 2, ny: 50, nk: .82, no: hot && hot !== t ? .7 : 1 }
        : { x: first ? -bw / 2 + 20 : tuck, y: 22, o: hush ? 0 : first ? 1 : .5, nx: (first ? -bw / 2 + 20 : tuck) + (first ? 27 : -6), ny: 22, nk: first ? 1 : .82, no: +(first && !hush && (open || now.says.startsWith(T[t].name))) }
      if (!row && !first && led === t && !snap) { for (const p of ['x', 'nx']) go(p + t, q[p], true); go('o' + t, 0, true); go('no' + t, 0, true) }
      for (const p in q) go(p + t, q[p], snap)
      hit.hidden = mode === 'note' || end || mode === 'rest' && first; hit.style.cssText = `left:calc(50% + ${row ? mid - cell / 2 : first ? -bw / 2 + 8 : tuck - 9}px);width:${row ? cell : first ? 44 + wide : 34}px;height:${row ? 72 : 44}px`
      hit.ariaExpanded = open && first
      if (row && hot === t) { const f = snap || at('bo') < .05; go('bx', mid - cell / 2 + 2, f); go('by', 80, f); go('bW', cell - 4, f); go('bH', 72, f) }
    })
    led = open || mode === 'rest' ? me : null

    if (open) {
      if (from !== 'open' && from !== 'full' && at('bo') < .05) { go('bx', at('x' + tool) - 10, true); go('by', at('bh') - 12, true); go('bW', 36, true); go('bH', 36, true) }
      if (main) { go('bx', main.x, snap); go('by', main.y, snap); go('bW', main.w, snap); go('bH', main.h, snap) }
    } else if (!row) { go('bx', -small / 2 + 10, snap); go('by', 50, snap); go('bW', 80, snap); go('bH', 40, snap) }
    go('bo', +(open ? !!main : row && !!hot), snap)
    for (const name in named) go('v' + name, +(open && name === step), snap)
    for (const s in segs) { const on = open && tool === s && step !== 'check' && !end; go('s' + s, +on, snap); segs[s].inert = !on }
    go('close', +(open && !end), snap); x.hidden = !open || end; go('grow', +(open && !end && tool === 'trade'), snap); grow.hidden = !(open && !end && tool === 'trade');
    go('sw', bw - 40, snap); go('sh', end ? 12 : 3, snap); go('sy', end ? spot(seated, base).y : 11, snap); go('so', +(end || mode === 'rest' && line), snap); panel.inert = !open; isle.classList.toggle('i-long', open && panel.scrollHeight > panel.clientHeight + 1); go('words', +(mode === 'rest'), snap)

    const button = open ? $('.i-go', here) : null, pair = !!button?.parentNode.matches('.i-pair'), shown = !!button?.getClientRects().length, half = (inner() - 16) / 2 + 16
    if (open && old !== step && at('go') === 1 && shown && !snap && !calm) button.animate([{ color: 'transparent' }, { color: 'transparent', offset: .4 }, {}], 280)
    go('gx', pair ? half : 0, snap || at('go') < .05); go('go', +shown, snap)

    const to = open && figure(here, base), same = (a, b) => a.replace(/\.0*$/, '') === b.replace(/\.0*$/, '') || a.startsWith(b) || b.startsWith(a) && b.includes('.')
    if (snap || calm) drop()
    else if (to && (sum || old !== step && had && same(had.says, to.says))) { had?.el.classList.add('i-away'); travel(had?.says ?? sum.says, to.says, to, to.x, to.y, to.k) }
    else if (now.away && had) had.el.classList.add('i-away'), travel(had.says, full2(had.says), null, -small / 2 + 20, 38.4, .375)
    else if (sum) drop()
    if (snap || calm) { draw(); still() } else { isle.classList.add('moves'); isle.classList.toggle('i-live', live.size > 0); draw(); kick() }
  }
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }

  const full2 = says => { const [a, b = ''] = says.split('.'); return a + '.' + (b + '00').slice(0, 2) }
  function travel(from, says, to, x, y, k) {
    const [short, long] = from.length < says.length ? [from, says] : [says, from]; if (!sum) go('cents', +(from === long && long !== short), true)
    sum = { to: to?.el, says }; to?.el.classList.add('i-away'); isle.classList.add('i-carried-sum'); paint(short, long.slice(short.length), short === long && to && $('em', to.el)?.textContent || ''); go('ax', x); go('ay', y); go('ak', k); go('cents', +(says === long && long !== short))
  }
  const paint = (says, rest, unit) => { copy.innerHTML = `$<span class="num">${says}</span><span class="num">${rest}</span><em>${unit}</em>`; copy.classList.toggle('empty', says === '0'); isle.classList.toggle('i-carried-unit', !!unit) }
  function drop() { if (!sum) return; $$('.i-away', panel).forEach(e => e.classList.remove('i-away')); isle.classList.remove('i-carried-sum', 'i-carried-unit'); sum = null; see(copy, 0) }


  function stripe() {
    const c = Math.min(1, Math.max(0, cut.at)), slit = 4 * win(Math.min(c, 1 - c), 0, .02), rides = now.mode !== 'full' && (now.mode === 'rest' || moving.size > 0), so = rides ? win(at('so'), .3, .9) : 0, wide = seated.clientWidth
    const lay = ([a, b], w, h, x, y, o) => { const one = Math.max(0, c * (w - slit)); for (const [e, from, long] of [[a, x, one], [b, x + one + slit, w - one - slit]]) e.style.cssText = `transform:translate(${px(from)},${px(y)});width:${px(Math.max(0, long))};height:${px(h)};border-radius:${px(Math.min(h, Math.max(0, long)) / 2)};opacity:${o};visibility:${o < .01 || long < .5 ? 'hidden' : 'visible'}`; return one + slit }
    lay(strip.children, at('sw'), at('sh'), 20, -at('sy'), so)
    if (wide) { const x = lay(seated.children, wide, 12, 0, 0, +!rides), second = seated.nextElementSibling.children[1]; if (second && now.mode !== 'rest') second.style.transform = `translateX(${px(c > .01 ? Math.min(x, wide - 120) : 0)})` }
  }

  function draw(grows = busy('bw', 'bh', 'low')) {
    const bw = at('bw'); stripe()
    if (grows) { isle.style.width = px(bw); isle.style.height = px(at('bh')); isle.style.bottom = px(at('low')) }
    for (const [t] of TOOLS) {
      const { icon, word } = T[t]; icon.style.transform = `translate(${px(at('x' + t))},${px(at('y' + t))})`; see(icon, at('o' + t))
      word.style.transform = `translate(${px(at('nx' + t))},${px(at('ny' + t))}) scale(${at('nk' + t).toFixed(4)})`; see(word, win(at('no' + t), .3, 1))
    }
    words.style.transform = `translate(${px(at('nx' + now.first) + Math.min(350, innerWidth - 24) / 2 - 47)},${px(at('ny' + now.first) - 22)})`; words.firstChild && see(words.firstChild, win(at('words'), .45, 1))
    see(x, win(at('close'), .3, 1)); see(grow, win(at('grow'), .6, 1))
    box.style.width = px(at('bW')); box.style.height = px(at('bH')); box.style.transform = `translate(${px(at('bx'))},${px(at('bH') - at('by'))})`; see(box, at('bo'))
    for (const s in segs) see(segs[s], win(at('s' + s), .45, .95))
    const wide = inner(), gx = at('gx'), half = (wide - 16) / 2 + 16, shown = win(at('go'), .45, .95)
    for (const [name, e] of live) {
      const a = at('v' + name), o = win(a, .45, .95), gone = name !== now.step
      for (const p of parts(e)) { p.style.opacity = o; p.style.transform = `translateY(${px((1 - a) * 14)})` }
      const b = $('.i-go', e); if (!b) continue
      const pair = b.parentNode.matches('.i-pair'), no = $('.i-cancel', e); b.style.opacity = gone ? o : shown; b.style.width = px(wide - gx); b.style.transform = `translateX(${px(gx - (pair ? half : 0))})`
      if (no) { const room = Math.max(0, gx - 16); no.style.width = px(room); no.style.opacity = (gone ? o : shown) * win(room, 40, 160) }
    }
    if (sum) { copy.style.transform = `translate(${px(at('ax'))},${px(44 - at('ay'))}) scale(${at('ak').toFixed(4)})`; see(copy, 1); copy.children[1].style.opacity = win(at('cents'), .4, 1); if (!busy('ax', 'ay', 'ak', 'cents')) drop() }
  }
  function frame(t) {
    raf = 0; const dt = Math.max(0, Math.min(.12, (t - last) / 1000)); last = t;
    const all = moving.size > 0, grows = busy('bw', 'bh', 'low'); advance(dt); all ? draw(grows) : stripe()
    if (all && !moving.size) still(); if (moving.size || slides()) raf = raf || requestAnimationFrame(frame)
  }

  function still() {
    cancelAnimationFrame(raf); raf = 0; drop(); if (isle.dataset.state !== 'lands') isle.style.width = isle.style.height = isle.style.bottom = ''
    for (const [name, e] of live) {
      for (const p of [...parts(e), ...$$('.i-go, .i-cancel', e)]) for (const k of ['opacity', 'transform', 'width']) p.style.removeProperty(k)
      e.inert = false; if (e.classList.contains('i-gone')) { e.classList.remove('i-gone'); e.hidden = true }
    }
    live = new Map; isle.classList.remove('moves', 'i-live'); stripe(); if (slides()) kick()
  }
  function finish() { for (const s of moving) { s.at = s.to; s.v = 0 } moving.clear(); if (raf || live.size) { draw(); still() } }

  function measure() { for (const t in T) T[t].wide = T[t].word.offsetWidth }
  const api = {
    before, aim, finish, arrive: drop, hits: T, get moving() { return !!moving.size },
    fit() { measure(); aim({}, true) },

    strip: {
      colors([to, from]) { for (const e of [strip, seated]) { e.style.setProperty('--to', to); e.style.setProperty('--from', from) } },
      look(is) { for (const e of [strip, seated]) e.className = e.className.split(' ').filter(c => c === 'gap').concat(is || []).join(' ') },
      run(to, rate = 4, push = 1.2) { if (calm) return api.strip.put(to); if (cut.to === to && cut.rate === rate) return; const shove = push * (to - cut.at); cut.to = to; cut.rate = rate; if (push && (Math.sign(cut.v) !== Math.sign(shove) || Math.abs(cut.v) < Math.abs(shove))) cut.v = shove; kick() },
      lay: () => stripe(),
      put(to) { cut.at = cut.to = to; cut.v = 0; stripe() },
      line(on, snap) { if (line === on && !snap) return; line = on; if (now.mode !== 'rest') return; for (const [t] of TOOLS) { const first = t === now.first; go('o' + t, on ? 0 : first ? 1 : .5, snap); go('no' + t, +(!on && first && now.says.startsWith(T[t].name)), snap) } go('so', +on, snap); snap || calm ? draw(false) : kick() },
    },
    follow() { if (now.mode === 'open' && Math.abs((S.get('bh')?.to ?? 0) - panel.offsetHeight) > .5) { before(); aim({}) } },
    hot(t) { if (now.mode === 'row' && now.hot !== t) aim({ hot: t }) },
    edge: () => words.firstChild.getBoundingClientRect().right,
    says(first, text) {
      if (text === now.says && first === now.first && words.firstChild) return
      const name = T[first].name, same = text.startsWith(name); words.innerHTML = `<s>${same ? `<u>${name}</u>${text.slice(name.length)}` : text}</s>`; see(words.firstChild, win(at('words'), .45, 1)); const was = now.first; now.first = first; now.says = text
      if (now.mode === 'rest' || now.mode === 'note') was !== first || !T[first].wide ? aim({}, !moving.size) : go('no' + first, +(same && !line), !moving.size), draw()
    },
  }
  return api
}
