import { $, calm, mix, clamp, win, usd, put, number, show, measure, ROLL, STOCKS, own, total, change, size, page } from './page.js'
const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 400) : ms)), few = n => n.toLocaleString('en-US', { maximumFractionDigits: 4 })
const el = (parent, tag, cls, html = '', id = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; if (id) e.id = id; parent.append(e); return e }
const L = (d, box = 16) => `<svg class="l" viewBox="0 0 ${box} ${box}" aria-hidden="true"><path d="${d}"/></svg>`, art = f => `<img src="art/${f}.svg" alt="">`
const NEXT = L('m4.5 2 4 4-4 4', 12), BACK = L('M14 8H2m5-5L2 8l5 5'), CROSS = L('m1 1 10 10M11 1 1 11', 12), PLUS = L('M6 1v10M1 6h10', 12), TICK = L('m1.5 6.5 3 3 6-7', 12), MARK = L('M4 1.5h8v13l-4-3-4 3z')

const S = new Map, moving = new Set; let on = false, last = 0, roll = null
const k = key => S.get(key)?.at ?? 0
function go(key, to, { rate = 11.5, push = 7, snap } = {}) {
  let s = S.get(key); if (!s) S.set(key, s = { at: to, to, v: 0, rate })
  if (snap || calm) { s.at = s.to = to; s.v = 0; moving.delete(s); return }
  if (s.to === to) return; const d = to - s.at, kick = push * d; s.to = to; s.rate = rate; s.near = Math.max(.0006, Math.min(.05, Math.abs(d) * .0006))
  if (Math.sign(s.v) !== Math.sign(d) || Math.abs(s.v) < Math.abs(kick)) s.v = kick
  moving.add(s); wake()
}
const wake = () => { if (!on) { on = true; document.body.classList.remove('still'); last = performance.now(); requestAnimationFrame(frame) } }
function frame(now) {
  const dt = Math.min(.034, (now - last) / 1000); last = now
  for (const s of moving) {
    const d = s.at - s.to, e = Math.exp(-s.rate * dt), q = s.v + s.rate * d; s.at = s.to + (d + q * dt) * e; s.v = (s.v - s.rate * q * dt) * e
    if (Math.sign(d) && Math.sign(s.at - s.to) !== Math.sign(d) || Math.abs(s.at - s.to) < s.near && Math.abs(s.v) < s.near * 20) { s.at = s.to; s.v = 0; moving.delete(s) }
  }
  if (roll && (roll.t += dt) >= ROLL) { const f = roll.done; roll = null; r = 1; f() } else if (roll) r = roll.t / ROLL
  draw(); if (moving.size || roll) requestAnimationFrame(frame); else { on = false; document.body.classList.add('still') }
}

const TOOLS = [['trade', 'Trade', art('Icons/exchange-trade-white'), 't'], ['deposit', 'Deposit', art('Icons/deposit-white'), 'd'], ['transfer', 'Transfer', art('Icons/balance-white'), 'r'], ['watch', 'Watchlist', MARK, 'w'], ['rose', 'Ask Rose', art('Rose/rose-white'), 'k']]
const VIEWS = {
  trade: { tool: 'trade', seg: 'trade', num: 1, go: 'Review' }, review: { tool: 'trade', num: 1, go: 'Place order', back: 'trade' }, stocks: { tool: 'trade', back: 'trade' },
  deposit: { tool: 'deposit', num: 1, go: 'Deposit' }, banks: { tool: 'deposit', back: 'deposit' },
  transfer: { tool: 'transfer', seg: 'transfer', num: 1, go: 'Transfer' }, send: { tool: 'transfer', seg: 'transfer', num: 1, go: 'Send' }, people: { tool: 'transfer', back: 'send' },
  watch: { tool: 'watch' }, rose: { tool: 'rose' },
}
const BANKS = [['Checking', 'Sample bank, ending 4021'], ['Savings', 'Sample bank, ending 7730']], PEOPLE = [['Top Secret Wallet', '7xKp…9fQe'], ['Phone Wallet', 'Bv3n…t1Lm']]
const LISTS = [['Long-term bets', ['High Conviction', 'Accumulating']], ['TradFi Favs', ['Low Beta', 'Buybacks']], ['Tech Watch', ['Top Performer', 'Moonshot Potential', 'Edge Tech']]], saved = new Set
const D = { side: 'buy', sym: 'AAPL', watch: 'AAPL', bank: 0, to: null, flip: false, text: '' }
const logo = s => `<u class="logo">${STOCKS[s].name[0]}</u>`, field = (id, icon, small, b, tag = 'button') => `<${tag} class="row" ${id ? `data-to="${id}"` : ''}><u>${icon}</u><span><small>${small}</small><b>${b}</b></span>${id ? NEXT : ''}</${tag}>`
const BANK = art('Icons/bank-white'), WALLET = art('Icons/wallet-white'), head = (to, words) => `<button class="back" data-to="${to}">${BACK}${words}</button>`
const HTML = {
  trade: () => `<button class="row" data-to="stocks">${logo(D.sym)}<span><b>${STOCKS[D.sym].name}</b><small>${D.sym}</small></span>${NEXT}</button>
    <div class="slab main"><div class="slot"></div><p class="hint n"></p><div class="pair n" style="margin-top:20px"><span>${D.side === 'buy' ? 'Buying power' : 'You own'}</span><b>${usd(limit('trade'))}</b></div><div class="pair n"><span>Fees</span><b>$0.00</b></div></div>`,
  review: () => `<div class="slot" style="margin-left:2px"></div><div class="slab main"><div class="pair n"><span>Shares</span><b>About ${few(cents() / STOCKS[D.sym].price)}</b></div><div class="pair n"><span>Sample price</span><b>${usd(STOCKS[D.sym].price)}</b></div><div class="pair n"><span>Fees</span><b>$0.00</b></div>
    <div class="pair n up" style="margin-top:14px"><span>${D.side === 'buy' ? 'Estimated cost' : 'You get about'}</span><b>${usd(cents())}</b></div></div>`,
  stocks: () => head('trade', 'Choose a stock') + `<div class="list main">${Object.entries(STOCKS).map(([s, x]) => `<button data-stock="${s}">${logo(s)}<span><b>${x.name}</b><small class="n">${usd(x.price)}</small></span>${s === D.sym ? TICK : NEXT}</button>`).join('')}</div>`,
  deposit: () => field('banks', BANK, 'From', BANKS[D.bank][0]) + `<div class="slab main" style="height:140px"><p class="dim">Deposit</p><div class="slot" style="margin-top:15px"></div><p class="hint n"></p></div>` + field('', art('Logos/petal-symbol-white'), 'To', 'Petal Brokerage', 'div'),
  banks: () => head('deposit', 'Where from?') + `<div class="list main">${BANKS.map(([b, s], i) => `<button data-bank="${i}"><u>${BANK}</u><span><b>${b}</b><small>${s}</small></span>${i === D.bank ? TICK : NEXT}</button>`).join('')}</div>`,
  transfer: () => `<div class="ends ${D.flip ? 'flipped' : ''}"><div class="slab main"><p class="dim">From</p><div class="slot" style="margin-top:12px"></div><p class="hint n"></p></div><div class="slab"><p class="dim">To</p><p class="to n">$0</p></div>
    <div class="acct a1"><b>Petal Wallet</b><small class="n">${usd(own.usdc)} USDC</small></div><div class="acct a2"><b>Petal Brokerage</b><small class="n">${usd(own.cash)}</small></div><button id="flip" aria-label="Swap direction">${L('M4.5 13V2m0 0L2 4.500M4.500 2 7 4.500M11.500 3v11m0 0 2.500-2.500M11.500 14 9 11.500')}</button></div>`,
  send: () => field('', WALLET, 'From', 'Petal Wallet', 'div') + `<div class="slab main" style="height:140px"><p class="dim">Send</p><div class="slot" style="margin-top:15px"></div><p class="hint n"></p></div>` + (D.to === null ? field('people', '', 'To', 'Choose a wallet') : field('people', WALLET, 'To', PEOPLE[D.to][0]) + `<p class="hint" style="padding:0 4px">Check that it’s right. A send can’t be undone.</p>`),
  people: () => head('send', 'Who gets it?') + `<div class="list main">${PEOPLE.map(([b, s], i) => `<button data-person="${i}"><u>${WALLET}</u><span><b>${b}</b><small>${s}</small></span>${i === D.to ? TICK : NEXT}</button>`).join('')}</div>`,
  watch: () => `<div class="chips">${['AAPL', 'NVDA', 'DIS'].map(s => `<button data-watch="${s}" aria-pressed="${s === D.watch}">${logo(s)}${STOCKS[s].name}</button>`).join('')}</div><div class="list main">${LISTS.map(([n, tags], i) => `<button data-list="${i}"><span><b>${n}</b>${tags.map(t => `<i>${t}</i>`).join('')}</span>${saved.has(i + D.watch) ? TICK : PLUS}</button>`).join('')}</div>`,
  rose: () => `<form class="slab main"><input id="ask" autocomplete="off" placeholder="Ask Rose anything" aria-label="Ask Rose"><button id="askgo" aria-label="Ask">${L('M7 12V2M2.500 6.500 7 2l4.500 4.500', 14)}</button></form><p id="answer" role="status"></p><div class="asks">${ASKS.map(([q]) => `<button data-ask="${q}">${q}</button>`).join('')}</div>`,
}
const share = c => `${Math.round(c / total() * 100)}%`, top = () => ['AAPL', 'NVDA', 'AMZN', 'DIS'].sort((a, b) => own[b] - own[a])[0]
const ASKS = [['How much is in cash?', /cash|spend|dollar|usdc/i, () => `${share(own.cash + own.usdc)} of it. ${usd(own.cash)} is ready to trade, and ${usd(own.usdc)} is USDC.`], ['What do I own most of?', /most|own|biggest|stock/i, () => `${STOCKS[top()].name}. It’s ${usd(own[top()])}, or ${share(own[top()])} of everything.`]]

const bar = $('#bar'), inn = $('#in'), box = el(inn, 'div', 'a', '', 'box'), views = {}, segs = {}, tools = {}
for (const v in VIEWS) { views[v] = el(inn, 'section', 'view'); views[v].inert = true }
for (const [t, words] of [['trade', ['Buy', 'Sell']], ['transfer', ['Transfer', 'Send']]]) { segs[t] = el(inn, 'div', 'seg', words.map(w => `<button>${w}</button>`).join('')) }
for (const [t, name, icon, key] of TOOLS) tools[t] = { icon: el(inn, 'span', 'a tool', icon), name: el(inn, 'span', 'a name', name), hit: el(inn, 'button', 'hit'), key }
for (const [t, name] of TOOLS) { tools[t].hit.ariaLabel = name; tools[t].hit.dataset.tool = t }
const X = el(inn, 'button', '', CROSS, 'x'); X.ariaLabel = 'Close'
const E = {}; for (const [id, cls] of [['ghost', 'a'], ['amount', 'a n'], ['caret', 'a'], ['what', 'a'], ['state', 'a'], ['msg', 'a'], ['landed', 'a'], ['becomes', 'a']]) E[id] = el(inn, 'div', cls, '', id)
E.caret.innerHTML = '<i></i>'; E.landed.textContent = 'Just landed'; for (const e of [E.landed, E.becomes]) e.style.cssText = 'font-size:15px;line-height:20px'
const typed = el(inn, 'input', '', '', 'typed'); typed.inputMode = 'decimal'; typed.autocomplete = 'off'; typed.ariaLabel = 'Dollars'
const no = el(inn, 'button', '', '<span>Cancel</span>', 'no'), G = el(inn, 'button', '', '<span>Review</span>', 'go'), undo = el(inn, 'button', '', 'Undo', 'undo')
const stage = $('#stage'), home = number(stage), ink = number(stage), white = number(inn), power = $('#power'), wallet = $('#wallet'), TINY = 15 / 64
let W, H, dpr, mode = 'rest', view = 'trade', tool = 'trade', hot = null, busy = false, r = 0, trip = null, homeAt = total()

const cents = () => Math.round((parseFloat(D.text) || 0) * 100)
let keys = []
function write(next) {
  const [whole, part] = (next || '0').split('.'), now = '$' + (+whole).toLocaleString('en-US') + (part === undefined ? '' : '.' + part), A = E.amount, slow = { duration: 260, easing: 'cubic-bezier(.1,0,0,1)' }
  const before = new Map(keys.map((q, i) => [q, A.children[i]]).filter(([, e]) => e).map(([q, e]) => [q, { x: e.offsetLeft, c: e.textContent }])), fresh = !next || !D.text; let d = 0, c = 0
  keys = [...now].map(s => s === ',' ? 'c' + c++ : s === '$' || s === '.' ? s : 'd' + d++); D.text = next; A.classList.toggle('empty', !next)
  A.innerHTML = [...now].map(s => `<span>${s}</span>`).join('') + `<span>${part === undefined ? '.00' : '0'.repeat(2 - part.length)}</span>`
  if (!calm && mode === 'panel') {
    keys.forEach((q, i) => { const e = A.children[i], old = before.get(q), same = old && old.c === e.textContent && !(fresh && q[0] === 'd'); before.delete(q); if (!same) e.animate([{ transform: 'translateY(55%)', opacity: 0 }, { transform: 'none', opacity: 1 }], slow); else if (Math.abs(old.x - e.offsetLeft) > .5) e.animate([{ transform: `translateX(${old.x - e.offsetLeft}px)` }, { transform: 'none' }], slow) })
    for (const { x, c } of before.values()) { const e = document.createElement('i'); e.textContent = c; e.style.cssText = `position:absolute;left:${x}px;top:0;font-style:normal`; A.append(e); e.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(45%)', opacity: 0 }], { duration: 160, easing: 'ease-out' }).finished.then(() => e.remove(), () => {}) }
  }
  typed.value = next; check()
}
const wide = () => { const c = E.amount.children[keys.length]; return { all: E.amount.offsetWidth, typed: E.amount.offsetWidth - (c?.offsetWidth || 0) } }
const limit = v => v === 'deposit' ? 2500000 : v === 'send' ? own.usdc : v === 'transfer' ? (D.flip ? own.cash : own.usdc) : D.side === 'buy' ? own.cash : own[D.sym]
const ok = () => cents() >= 100 && cents() <= limit(view) && (view !== 'send' || D.to !== null)
const UNIT = () => ({ trade: D.side === 'buy' ? 'to buy' : 'to sell', deposit: 'USD', transfer: D.flip ? 'USD' : 'USDC', send: 'USDC' })[view] || ''
function check() {
  const h = $q('.hint'), over = VIEWS[view].num && cents() > limit(view); if (VIEWS[view].num) G.disabled = !ok()
  if (h && view !== 'review') { h.classList.toggle('no', over); h.textContent = over ? view === 'deposit' ? `Up to ${usd(limit(view))} at a time` : D.side === 'sell' && view === 'trade' ? `You own ${usd(limit(view))}` : `You have ${usd(limit(view))}` : view === 'trade' ? `Sample price ${usd(STOCKS[D.sym].price)}` : '' }
  const to = $q('.to'); if (to) to.textContent = E.amount.classList.contains('empty') ? '$0' : [...E.amount.children].slice(0, keys.length).map(e => e.textContent).join('')
}
const $q = s => views[view].querySelector(s)
function label(words) { const old = G.lastElementChild; if (old.textContent === words) return; [...G.children].slice(0, -1).forEach(e => e.remove()); const e = el(G, 'span', '', words); if (calm || mode !== 'panel') return old.remove(); e.animate([{ opacity: 0 }, { opacity: 0, offset: .4 }, { opacity: 1 }], 280); old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: 'forwards' }).finished.then(() => old.remove(), () => {}) }

const INNER = () => Math.min(500, W - 24) - 40
function spots(v) {
  const q = VIEWS[v], e = views[v], foot = q.go ? 96 : 20; e.style.bottom = foot + 'px'; const o = e.getBoundingClientRect(), at = s => { const x = e.querySelector(s); if (!x) return null; const b = x.getBoundingClientRect(); return { x: b.x - o.x - INNER() / 2, y: foot + o.bottom - b.y, w: b.width, h: b.height } }
  return { h: (q.seg ? 104 : 48) + e.offsetHeight + foot, main: at('.main'), slot: at('.slot') }
}
let led = null, P
function aim(snap) {
  const o = { snap }, slim = W < 700, full = Math.min(500, W - 24), small = Math.min(350, full), rowW = Math.min(540, W - 24), n = TOOLS.length, open = mode === 'panel', lead = open ? tool : 'trade', said = mode === 'msg' || mode === 'land'
  if (open) P = spots(view)
  const bw = { rest: small, row: rowW, panel: full, msg: Math.max(small, Math.min(full, need)), land: Math.min(520, W - 24) }[mode], bh = { rest: 60, row: 88, panel: P?.h, msg: 60, land: 184 }[mode]
  go('bw', bw, o); go('bh', bh, o); let c = 0
  TOOLS.forEach(([t], i) => {
    const T = tools[t], me = t === lead, cell = (rowW - 16) / n, mid = -rowW / 2 + 8 + cell * (i + .5), nameW = T.wide, tuck = bw / 2 - 20 - (open ? 40 : 0) - 16 - (n - 2 - c) * 34; if (!me) c++
    const q = mode === 'row' ? { x: mid - 8, y: 20, o: 1, nx: mid - nameW * .82 / 2, ny: 50, ns: .82, no: hot && hot !== t ? .7 : 1 } : { x: me ? -bw / 2 + 20 : tuck, y: 22, o: said ? 0 : me ? 1 : .5, nx: (me ? -bw / 2 + 20 : tuck) + (me ? 27 : -6), ny: 23, ns: me ? 1 : .82, no: said || !me ? 0 : 1 }
    if (open && !me && led === t && !snap) { go('x' + t, q.x, { snap: true }); go('o' + t, 0, { snap: true }); go('nx' + t, q.nx, { snap: true }); go('no' + t, 0, { snap: true }) }
    for (const p in q) go(p + t, q[p], o)
    const s = T.hit.style; T.hit.hidden = said; s.left = bw / 2 + (mode === 'row' ? mid - cell / 2 : me ? -bw / 2 + 8 : tuck - 9) + 'px'; s.top = '8px'; s.height = (mode === 'row' ? 72 : 44) + 'px'; s.width = (mode === 'row' ? cell : me ? 44 + nameW : 34) + 'px'; T.hit.ariaExpanded = open && me
    if (mode === 'row' && hot === t) { const f = { snap: snap || k('bo') < .05 }; go('bx', mid - cell / 2 + 2, f); go('by', 80, f); go('bW', cell - 4, f); go('bH', 72, f) }
  })
  led = open ? tool : null
  if (open) { const f = { snap }; go('bx', P.main.x, f); go('by', P.main.y, f); go('bW', P.main.w, f); go('bH', P.main.h, f) } else if (mode !== 'row') { go('bx', -small / 2 + 10, o); go('by', 50, o); go('bW', 80, o); go('bH', 40, o) }
  go('bo', open || mode === 'row' && hot ? 1 : 0, o)
  for (const v in VIEWS) go('v' + v, +(open && v === view), o); for (const s in segs) go('s' + s, +(open && VIEWS[view].seg === s), o)
  const q = VIEWS[view], num = !!(open && q.num), half = (INNER() - 16) / 2, rev = view === 'review' && (open || said)
  go('go', +(open && !!q.go), o); go('gx', view === 'review' ? half + 16 : 0, o); go('close', +open, o)

  const w = wide(), scale = said ? .375 : view === 'review' ? .8 : 1
  if (num) { go('ax', P.slot.x, o); go('ay', P.slot.y, o) } else if (said) { go('ax', -bw / 2 + 20, o); go('ay', 39, o) }
  if (num || said) go('as', scale, o); go('ao', +(num || mode === 'msg' && !plain), o); go('cents', +(said || view === 'review'), o); go('reach', w.typed, { snap: snap || k('go0') !== 1 && !num }); go('ghost', +(num && view !== 'review'), o)
  go('what', +(rev || mode === 'msg' && !plain && !!E.what.textContent), o); go('ws', w.all * scale + (said ? 5 : 8), { snap: snap || k('what') < .05 }); go('state', +(mode === 'msg' && !plain), o); go('msg', +(mode === 'msg' && plain), o)
  X.hidden = !open; undo.hidden = !(mode === 'msg' && plain && undoing); inn.style.pointerEvents = said && !plain ? 'none' : ''
  for (const v in VIEWS) views[v].inert = !(open && v === view); for (const s in segs) segs[s].inert = !(open && VIEWS[view].seg === s)
  G.inert = !(open && q.go); no.inert = !(open && view === 'review'); typed.hidden = !(num && view !== 'review')
  if (num) { const s = typed.style; s.left = full / 2 + P.slot.x + 'px'; s.top = P.h - P.slot.y + 'px'; s.width = Math.min(P.slot.w, view === 'transfer' ? 260 : 999) + 'px' }
}
let need = 0, plain = false, undoing = null

function draw() {
  const bw = k('bw'), bh = k('bh'), c = bw / 2, bx = (W - bw) / 2, by = H - 32 - bh, slim = W < 700, side = Math.max(slim ? 20 : 44, (W - 1100) / 2), big = slim ? .78 : 1, topY = 84 + (H < 760 ? 24 : 44)
  put(label0, side, topY); put(under, side, topY + 27 + 77 * big, 1, k('under')); const y1 = H - 206, y0 = Math.min(topY + 172, y1 - 90); page(W, H, dpr, k('more'), side, W - side * 2, y0, y1)
  bar.style.width = bw + 'px'; bar.style.height = bh + 'px'; bar.style.transform = `translate(${bx}px,${by}px)`; skin.style.opacity = 1 - win(bh, 60, 150)
  put(box, c + k('bx'), bh - k('by'), 1, k('bo')); box.style.width = k('bW') + 'px'; box.style.height = k('bH') + 'px'
  for (const [t] of TOOLS) { const T = tools[t]; put(T.icon, c + k('x' + t), k('y' + t), 1, k('o' + t)); put(T.name, c + k('nx' + t), k('ny' + t), k('ns' + t), win(k('no' + t), .3, 1)) }
  for (const v in VIEWS) { const a = k('v' + v), e = views[v].style; e.opacity = win(a, .45, .95); e.visibility = a < .45 ? 'hidden' : 'visible'; e.transform = `translate(-50%,${((1 - a) * 14).toFixed(2)}px)` }
  for (const s in segs) { const a = win(k('s' + s), .45, .95), e = segs[s].style; e.opacity = a; e.visibility = a < .004 ? 'hidden' : 'visible'; e.transform = 'translateX(-50%)' }
  const inner = INNER(), left = c - inner / 2, gx = k('gx'), ga = win(k('go'), .45, .95); G.style.width = inner - gx + 'px'; G.style.opacity = ga; G.style.visibility = ga < .004 ? 'hidden' : 'visible'; G.style.transform = `translateX(${left + gx}px)`
  const room = Math.max(0, gx - 16); no.style.width = room + 'px'; no.style.transform = `translateX(${left}px)`; no.style.opacity = ga * win(room, 40, 160); no.style.visibility = room < 8 || ga < .01 ? 'hidden' : 'visible'
  const ax = c + k('ax'), ay = bh - k('ay'), s = k('as'), ao = win(k('ao'), .3, .9); put(E.amount, ax, ay, s, ao); const cs = E.amount.children[keys.length]; if (cs) cs.style.opacity = win(k('cents'), .4, 1)
  put(E.ghost, ax + k('reach') + 11, ay, 1, win(k('ghost'), .45, .95) * ao); put(E.caret, ax + (D.text ? k('reach') + 2 : -5), ay + 4, 1, mode === 'panel' && VIEWS[view].num && view !== 'review' && k('ghost') > .8 && document.activeElement === typed ? 1 : 0)
  put(E.what, ax + k('ws'), ay, s, win(k('what'), .45, .95)); put(E.state, bw - 20 - (stateW || 0), 20, 1, win(k('state'), .45, .95)); put(E.msg, c - (msgW + (undoing ? 48 : 0)) / 2, 20, 1, win(k('msg'), .45, .95)); X.style.opacity = k('close')

  show(home, homeAt, homeAt, 1, 0); put(home.box, side, topY + 23 + 16 * (1 - k('hold')), big, k('hold'))
  if (trip) {
    const x = k('Tx'), y = k('Ty'), ts = k('Ts'), plus = win(k('plus'), .15, .6); show(ink, trip.n, trip.now, r, plus); show(white, trip.n, trip.now, r, plus); put(ink.box, x, y, ts, trip.away ? 1 : 0); put(white.box, x - bx, y - by, ts, 1)
    const l = win(k('card'), .5, .95), named = trip.name ? win(r, .1, .5) : 0; put(E.landed, 26, 22, 1, l * (1 - named)); put(E.becomes, 26, 22, 1, l * named)
  } else for (const e of [ink.box, white.box, E.landed, E.becomes]) put(e, 0, 0, 1, 0)
  power.style.opacity = k('power'); wallet.style.opacity = k('wallet'); light()
}
const label0 = $('#label'), under = $('#under'), skin = $('#skin i'); let stateW = 0, msgW = 0

INK.skin = '#0A1919'
const LIGHT = { ground: 'skin', petals: [petal([.86, .9], 152, 2.4, .8, [.014, .16], 0, [0, 0], [.9, 1.1], ['skin', 'blue', 'fuscia', 'fuscia1'], [.08, .4, .68, 1], { turn: 5, x: .06, y: .05 }), petal([1.42, .95], 168, 2, .55, [.012, .12], 0, [0, 0], [.9, 1.1], ['skin', 'fuscia', 'fuscia1', 'orange2'], [.1, .42, .75, 1], { turn: 6, x: .05, y: .05, late: .4, flow: .07 }), NONE] }
const cv = $('#color'), gl = cv.getContext('webgl2', { antialias: false, alpha: true }); let U, lit = 0
if (gl) {
  const pr = gl.createProgram(), add = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); gl.attachShader(pr, o) }
  add(gl.VERTEX_SHADER, 'void main(){ gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1); }')
  add(gl.FRAGMENT_SHADER, `out vec4 o; uniform vec2 uBox; uniform float uReach; ${GLSL}
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 p=(gl_FragCoord.xy-uBox*.5)/uBox.y; vec2 k=vec2(uBox.x/uBox.y*.5,-.5); float d=length((p-k)*vec2(.62,1.)); float a=smoothstep(0.,.55,uReach-d); vec3 c=gradient(p); c+=(h(gl_FragCoord.xy)+h(gl_FragCoord.xy+7.3)-1.)*1.3/255.; o=vec4(c*a,a); }`)
  gl.linkProgram(pr); gl.useProgram(pr); U = Object.fromEntries(['Box', 'Reach', 'G[0]'].map(n => [n[0], gl.getUniformLocation(pr, 'u' + n)]))
}
function light() { const q = k('wash'); cv.style.visibility = q < .004 ? 'hidden' : 'visible'; if (!gl || q < .004) return; gl.uniform2f(U.B, cv.width, cv.height); gl.uniform1f(U.R, q * 2.3); gl.uniform1fv(U.G, numbers(LIGHT, 3 + (performance.now() - lit) / 1000 * 2.2)); gl.drawArrays(gl.TRIANGLES, 0, 3) }
const drift = () => { if (k('wash') > .004 && !calm) { if (!on) light(); requestAnimationFrame(drift) } }

function dress(v) { views[v].innerHTML = HTML[v](); views[v].style.width = INNER() + 'px' }
function set(m) { mode = m; aim(); draw() }
function row(on) { if (busy || mode === 'panel') return; if (!on) hot = null; set(on ? 'row' : 'rest') }
function open(v, { focus = true } = {}) {
  if (busy) return; const from = mode, q = VIEWS[v]; if (from !== 'panel' && k('bo') < .05) { const T = 'x' + q.tool; go('bx', k(T) - 10, { snap: true }); go('by', k('bh') - 12, { snap: true }); go('bW', 36, { snap: true }); go('bH', 36, { snap: true }) }
  view = v; tool = q.tool; hot = null; mode = 'panel'; dress(v); if (q.go) label(q.go); E.ghost.textContent = UNIT(); if (v === 'review') E.what.textContent = `of ${STOCKS[D.sym].name}`
  if (q.seg) { const i = +(v === 'send' || v === 'trade' && D.side === 'sell'); segs[q.seg].style.setProperty('--at', i); [...segs[q.seg].children].forEach((b, n) => b.ariaPressed = n === i) }
  check(); aim(); pressed = performance.now(); draw()
  if (focus) (q.num && v !== 'review' ? typed : v === 'rose' ? $('#ask') : v === 'review' ? G : views[v].querySelector('button'))?.focus({ preventScroll: true })
}
function close(focus = true) { if (mode !== 'panel') return; const t = tool; set('rest'); if (focus) tools[t].hit.focus({ preventScroll: true }) }
let pressed = 0, timer
const V0 = { trade: 'trade', deposit: 'deposit', transfer: 'transfer', watch: 'watch', rose: 'rose' }
bar.addEventListener('pointerenter', e => { clearTimeout(timer); if (e.pointerType === 'mouse' && mode === 'rest') timer = setTimeout(() => mode === 'rest' && row(true), 70) })
bar.addEventListener('pointerleave', e => { clearTimeout(timer); if (e.pointerType === 'mouse' && mode === 'row') timer = setTimeout(() => mode === 'row' && row(false), 260) })
let touch = false; bar.addEventListener('pointerdown', e => touch = e.pointerType !== 'mouse' && mode === 'rest')
for (const [t] of TOOLS) {
  const h = tools[t].hit; h.onpointerenter = () => { if (mode === 'row' && !busy) { hot = t; aim() } }; h.onfocus = () => { if (mode === 'row') { hot = t; aim() } }
  h.onclick = () => { if (touch) { touch = false; return row(true) } if (mode === 'panel' && t === tool && !VIEWS[view].back) return close(); open(V0[t]) }
}
bar.addEventListener('click', e => { if (touch && mode === 'rest') { touch = false; row(true) } })
X.onclick = () => close(); for (const e of [stage, $('#top')]) e.addEventListener('pointerdown', () => mode === 'panel' ? close(false) : mode === 'row' && row(false))
inn.addEventListener('click', e => {
  const b = e.target.closest('.view button'); if (!b || !b.isConnected) return; const { to, stock, bank, person, watch, list, ask } = b.dataset
  if (to) open(to); if (stock) { D.sym = stock; open('trade') } if (bank) { D.bank = +bank; open('deposit') } if (person) { D.to = +person; open('send') }
  if (watch) { D.watch = watch; dress('watch'); views.watch.querySelector(`[data-watch=${watch}]`).focus({ preventScroll: true }) } if (list) keep(+list); if (ask) answer(ask)
  if (b.id === 'flip') { D.flip = !D.flip; b.parentNode.classList.toggle('flipped', D.flip); E.ghost.textContent = UNIT(); check(); typed.focus({ preventScroll: true }) }
})
segs.trade.onclick = e => { const i = [...segs.trade.children].indexOf(e.target); if (i >= 0) { D.side = i ? 'sell' : 'buy'; if (i && !own[D.sym]) D.sym = top(); open('trade') } }
segs.transfer.onclick = e => { const i = [...segs.transfer.children].indexOf(e.target); if (i >= 0) open(i ? 'send' : 'transfer') }
typed.oninput = () => { let v = typed.value.replace(/[^\d.]/g, '').replace(/^0+(?=\d)/, ''); const m = v.match(/^\d{0,6}(\.\d{0,2})?/); v = m ? m[0] : ''; write(v === '0' ? '' : v); aim(); draw() }
typed.onkeydown = e => { if (e.key === 'Enter' && ok()) { e.preventDefault(); act() } }; typed.onfocus = typed.onblur = () => draw()
G.onclick = () => act(); no.onclick = () => open('trade')
views.rose.addEventListener('submit', e => { e.preventDefault(); const q = $('#ask').value.trim(); if (q) answer(q) }); views.rose.addEventListener('input', () => $('#askgo').classList.toggle('on', !!$('#ask').value.trim()))
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const at = TOOLS.findIndex(([t]) => tools[t].hit === document.activeElement)
  if (e.key === 'Escape') { if (mode === 'panel') VIEWS[view].back ? open(VIEWS[view].back) : close(); else if (mode === 'row') row(false) }
  else if (mode === 'row' && ['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); tools[TOOLS[(at + (e.key === 'ArrowRight' ? 1 : TOOLS.length - 1)) % TOOLS.length][0]].hit.focus() }
  else if (!busy && mode !== 'panel') { const t = TOOLS.find(x => x[3] === e.key.toLowerCase()); if (t) { e.preventDefault(); open(V0[t[0]]) } else if (e.key === '/') { e.preventDefault(); row(true); tools.trade.hit.focus() } }
})

const busyEdge = on => { if (on) return bar.classList.add('busy'); if (bar.classList.contains('busy')) { bar.classList.replace('busy', 'fading'); setTimeout(() => bar.classList.remove('fading'), 500) } }
function status(words) { E.state.textContent = words; stateW = E.state.offsetWidth }
function say(what, state) { E.what.textContent = what; status(state); need = 20 + wide().all * .375 + 5 + E.what.offsetWidth * .375 + 24 + stateW + 20; plain = false; bar.focus?.(); document.activeElement?.blur?.(); set('msg') }
function count(a, b, f, ms = 700) { const t0 = performance.now(), step = t => { const u = calm ? 1 : clamp((t - t0) / ms); f(mix(a, b, 1 - (1 - u) ** 4)); if (u < 1) requestAnimationFrame(step); else f(b) }; requestAnimationFrame(step) }
const tell = s => $('#said').textContent = s
function money(patch, skip) {
  const a = { ...own }, t = total(); change(patch); go('more', 0, { snap: true }); go('more', 1, { rate: 6, push: 3 })
  if (skip !== 'cash' && own.cash !== a.cash) count(a.cash, own.cash, v => power.textContent = usd(Math.round(v))); if (skip !== 'usdc' && own.usdc !== a.usdc) count(a.usdc, own.usdc, v => wallet.textContent = usd(Math.round(v)))
  if (skip !== 'total' && total() !== t) count(t, total(), v => { homeAt = Math.round(v); draw() })
}
async function act() {
  if (busy || !ok() || performance.now() - pressed < 350 && view === 'review') return
  if (view === 'trade') return open('review'); const n = cents(), s = STOCKS[D.sym].name, v = view, sym = D.sym; busy = true; busyEdge(true)
  if (v === 'review' && D.side === 'buy') { say(`of ${s}`, 'Buying'); await wait(1900); busyEdge(false); status('Yours'); tell(`Bought ${usd(n)} of ${s}`); draw(); money({ cash: own.cash - n, [sym]: own[sym] + n }); await wait(1500); return rest() }
  if (v === 'review') { say(`of ${s}`, 'Selling'); await wait(1900); return land(n, 'cash', { cash: own.cash + n, [sym]: own[sym] - n }) }
  if (v === 'deposit') { say('', 'On its way'); await wait(1700); return land(n, 'total', { cash: own.cash + n }) }
  if (v === 'transfer') { const flip = D.flip; say(flip ? 'into USDC' : 'into dollars', 'On its way'); await wait(1900); return land(n, flip ? 'usdc' : 'cash', flip ? { cash: own.cash - n, usdc: own.usdc + n } : { cash: own.cash + n, usdc: own.usdc - n }) }
  say(`to ${PEOPLE[D.to][0]}`, 'Sending'); await wait(1900); busyEdge(false); status('Sent'); tell(`Sent ${usd(n)} to ${PEOPLE[D.to][0]}`); draw(); money({ usdc: own.usdc - n }); await wait(1500); rest()
}
function rest() { busy = false; plain = false; undoing = null; view = 'trade'; tool = 'trade'; write(''); set(bar.matches(':hover') && matchMedia('(hover: hover)').matches ? 'row' : 'rest') }

async function land(n, where, patch) {
  const small = { cash: power, usdc: wallet }[where], before = where === 'total' ? total() : own[where], now = before + n, snap = { snap: true }, bw = k('bw')
  trip = { n, now, away: false, name: { cash: 'Buying power', usdc: 'Petal Wallet' }[where] }; r = 0; E.becomes.textContent = trip.name || ''
  go('Tx', (W - bw) / 2 + 20, snap); go('Ty', H - 32 - 60 + 30 - 38.5 * TINY, snap); go('Ts', TINY, snap); go('plus', 0, snap); go('card', 0, snap); go('ao', 0, snap); busyEdge(false); lit = performance.now()
  const f = Math.min(520, W - 24); set('land'); go('Tx', (W - f) / 2 + 26); go('Ty', H - 32 - 99); go('Ts', W < 700 ? .78 : 1); go('plus', 1); go('card', 1); go('wash', 1, { rate: 5, push: 3 }); drift(); tell(`${usd(n)} just landed`)
  await wait(720); const gone = { total: 'hold', cash: 'power', usdc: 'wallet' }[where]; go(gone, 0); await (calm ? (r = 1, draw()) : new Promise(done => { roll = { t: 0, done }; wake() })); await wait(420)
  const slim = W < 700, side = Math.max(slim ? 20 : 44, (W - 1100) / 2); trip.away = true
  if (small) { small.textContent = usd(now); const b = small.getBoundingClientRect(), s = (slim ? 14 : 16) / 64; go('Tx', b.x, { rate: 10, push: 4 }); go('Ty', b.y + b.height / 2 - 38.5 * s); go('Ts', s) }
  else { go('Tx', side, { rate: 10, push: 4 }); go('Ty', 84 + (H < 760 ? 24 : 44) + 23); go('Ts', slim ? .78 : 1); go('under', 0); setTimeout(() => go('under', 1), calm ? 0 : 420) }
  go('card', 0); go('wash', 0, { rate: 5, push: 3 }); busy = false; rest(); busy = true; setTimeout(() => money(patch, where === 'total' ? 'total' : where), calm ? 0 : 200)
  await wait(900); if (small) go(gone, 1, snap); else { homeAt = now; go('hold', 1, snap) } trip = null; busy = false; draw()
}

async function keep(i) {
  const key = i + D.watch, had = saved.has(key), words = on => { E.msg.textContent = `${D.watch} was ${on ? 'added to' : 'removed from'} “${LISTS[i][0]}”`; msgW = E.msg.offsetWidth }
  had ? saved.delete(key) : saved.add(key); words(!had); need = msgW + 48 + 60; plain = true; busy = true; const me = undoing = () => { had ? saved.add(key) : saved.delete(key); words(had); tell(E.msg.textContent); need = msgW + 60; undoing = null; aim(); draw(); hold = performance.now() + 1500 }
  document.activeElement?.blur(); set('msg'); busyEdge(true); tell(E.msg.textContent); let hold = performance.now() + 3000; while (performance.now() < hold) await wait(100); busyEdge(false); if (plain) rest()
}
undo.onclick = () => undoing?.()

function answer(q) {
  const hit = ASKS.find(([a]) => a === q) || ASKS.find(([, about]) => about.test(q)), says = hit ? hit[2]() : 'In this demo I only know your balance. Try one of these.'; $('#ask').value = q; $('#askgo').classList.add('on')
  $('#answer').innerHTML = says.split(/(?<= )/).map(w => `<span>${w}</span>`).join(''); if (!calm) [...$('#answer').children].forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 180 + i * 34, easing: 'cubic-bezier(.1,0,0,1)', fill: 'backwards' })); aim(); draw()
}

function fit() {
  ({ clientWidth: W, clientHeight: H } = stage); dpr = size(W, H); const cw = Math.min(520, W - 24); cv.style.width = cw + 'px'; cv.style.height = '184px'; cv.width = cw * dpr; cv.height = 184 * dpr; gl?.viewport(0, 0, cv.width, cv.height)
  measure([ink, home, white]); for (const [t] of TOOLS) tools[t].wide = tools[t].name.offsetWidth; for (const s in segs) segs[s].style.width = INNER() + 'px'; for (const v in VIEWS) views[v].style.width = INNER() + 'px'; aim(true); draw()
}
for (const [q, v] of [['more', 1], ['hold', 1], ['power', 1], ['wallet', 1], ['under', 1], ['wash', 0]]) go(q, v, { snap: true })
power.textContent = usd(own.cash); wallet.textContent = usd(own.usdc); write(''); fit(); addEventListener('resize', fit); document.fonts.ready.then(fit)
window.bar = { open, close, row, write: v => { write(v); aim(); draw() }, act, own, total, get mode() { return mode }, get view() { return view }, get busy() { return busy }, k, D }
