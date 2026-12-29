import { $ as find, $$ as all, calm, EASE, move, store, register, go, swap, route } from './core.js'
import { STEPS, CHECKS, SAMPLE } from './kyc-steps.js'
import { corner } from './kyc-color.js'
import { VERIFIED } from './gradients.js'
import { moving } from './moving.js'

const PLACES = ['', 'country', 'ready', 'about', 'identity', 'tax', 'money', 'work', 'citizenship', 'verdict', 'terms', 'opening']
const TAX = 5, RESULT = 9, LAST = 11, BLANK = new URLSearchParams(location.search).has('blank')

const el = register('kyc', { enter, leave, html: `<canvas class="color" aria-hidden="true"></canvas>
<div class="logo"><img src="art/petal-logo-white.svg" alt=""><img src="art/petal-logo.svg" alt="Petal"></div>
<form autocomplete="off" novalidate>${STEPS.map((x, i) => `<section class="step" data-step="${i}" aria-label="${x.name}"><div class="in">${i ? x.html : ''}</div></section>`).join('')}<button class="next"></button></form>
<button type="button" class="back"><svg viewBox="0 0 12 10" aria-hidden="true"><path d="M5 1 1 5l4 4M1 5h11"/></svg>Back<span class="where"></span></button>
<button type="button" class="close" aria-label="Close"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="m1 1 10 10M11 1 1 11"/></svg></button>` })

const $ = (q, r = el) => find(q, r), $$ = (q, r = el) => all(q, r)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, win = (t, a, b) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t) }
const along = (list, v) => { v = clamp(v, 0, list.length - 1); const i = Math.min(list.length - 2, Math.floor(v)); return mix(list[i], list[i + 1], v - i) }
const form = $('form'), steps = $$('.step'), inner = steps.map(e => $('.in', e)), next = $('.next'), back = $('.back'), close = $('.close'), logo = $('.logo'), canvas = $('.color'), color = corner(canvas)
if (!color) canvas.classList.add('still')

let s = 0, on = false
let timer, timers = []
const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t }, pause = ms => new Promise(r => later(r, calm ? Math.min(ms, 300) : ms))

const spring = (at, w) => ({ at, to: at, v: 0, w }), rest = (f, at = f.to) => { f.at = f.to = at; f.v = 0 }
const pull = (f, dt) => { const d = f.at - f.to, e = Math.exp(-f.w * dt), k = f.v + f.w * d; f.at = f.to + (d + k * dt) * e; f.v = (f.v - f.w * k * dt) * e; if (Math.abs(f.at - f.to) < .0004 && Math.abs(f.v) < .001) rest(f) }
const words = spring(1, 11.5), tint = spring(1, 3.6), first = spring(1, 4.6), rail = spring(0, 11.5), tall = steps.map(() => spring(0, 11.5))
let W, H, D, wide = [], room = 0, clock = 0, last = 0, frame = 0, beat = 0, awake = 0, veil = 0
const EDGE = [3.4, 1.02, .94, .86, .78, .68, .60, .52, .45, .41, .37, -.12]
const MELT = [.55, .52, .50, .48, .46, .43, .40, .37, .34, .32, .30, .25]
const LIFT = [0, .27, .29, .31, .34, .36, .38, .40, .42, .43, .44, .46]
const PLACE = [.239, .239, .257, .29, .335, .38, .425, .46, .486, .495, .5, .5]
const GAP = 28, BUTTON = 60, slim = () => W < 760, narrow = () => slim() ? .40 : Math.min(1, W / H / 1.55)

const put = (e, x, y, o = 1, k = 1) => { e.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${k.toFixed(4)})`; e.style.opacity = o; e.style.visibility = o < .004 ? 'hidden' : 'visible' }
function draw() {
  const thin = slim(), n = words.at, k = tint.at, f = first.at, fit = win(f, .3, 1)

  const edge = Math.min(mix(0, EDGE[0], win(f, 0, .5)), mix(EDGE[0], along(EDGE, k), win(f, .42, 1))) * mix(1, narrow(), fit)
  if (veil && f >= .5) { veil = 0; el.classList.add('solid') }
  color?.draw({ axes: thin ? [.62, 1] : [1, .64], edge, melt: mix(MELT[0], along(MELT, k), f) * mix(1, thin ? .7 : narrow(), fit), lift: mix(LIFT[0], along(LIFT, k), f), glow: win(k, LAST - .9, LAST), time: clock, dpr: D, veil })
  put(logo, W - (thin ? 50 : 104) - 84, 34, win(f, .3, .5), .84); readable(f, thin)

  const x = i => (thin ? W / 2 : PLACE[i] * W) - wide[i] / 2, a = Math.min(LAST - 1, Math.floor(n)), t = n - a, left = mix(x(a), x(a + 1), t), across = mix(wide[a], wide[a + 1], t)
  steps.forEach((e, i) => {
    const d = i - n, h = tall[i].at, o = Math.abs(d) >= 1 ? 0 : (1 - win(Math.abs(d), 0, .55)) * win(f, .84, .98)
    if (o > .004 || i === s) e.style.height = h.toFixed(1) + 'px'
    put(e, left + (across - wide[i]) / 2, rail.at - GAP - h + d * 70, o)
    if (i === s || i === s + 1) e.style.visibility = 'visible'
  })
  const end = win(n, LAST - 1, LAST); next.style.width = mix(across, 200, end) + 'px'
  put(next, mix(left, (W - 200) / 2, end), rail.at + 20 * (1 - win(f, .5, .9)), (s === LAST && !opened ? 1 - end : 1) * win(f, .5, .8))
  const o = win(f, .42, .7) * (1 - win(n, LAST - .8, LAST - .3)); back.style.opacity = close.style.opacity = o; back.style.visibility = close.style.visibility = o < .01 ? 'hidden' : 'visible'
}
function readable(f, thin) {
  const phase = beat++ % 12; if (!color || phase && phase !== 6) return
  if (!phase) return color.ask([W - (thin ? 92 : 146), thin ? 48 : 70].map(x => [x * D, 48 * D]))
  const light = color.read(), dark = (e, v) => e.classList.toggle('dark', v > (e.classList.contains('dark') ? .54 : .60)); if (!light) return
  if (f > .8) dark(logo, light[0]); else logo.classList.remove('dark')
  close.classList.toggle('dark', logo.classList.contains('dark')); dark(back, light[1])
}
function measure(jump) {
  if (!on) return
  const thin = slim(), top = thin ? 84 : 92; room = H - top - (thin ? 78 : 40) - BUTTON - GAP
  steps.forEach((e, i) => { const h = inner[i].offsetHeight, long = h > room; if (e.classList.contains('long') !== long) e.classList.toggle('long', long); tall[i].to = Math.min(inner[i].offsetHeight, room); if (jump || Math.abs(i - words.at) > .99) rest(tall[i]) })
  const h = tall[s].to, block = h + GAP + BUTTON
  rail.to = Math.max(top, thin ? top + Math.max(0, H - top - block) * .26 : (H - block) / 2 - (block < H * .6 ? 8 : 0)) + h + GAP; if (jump) rest(rail)
  wake()
}
function size() {
  if (!on) return
  W = innerWidth; H = innerHeight; D = Math.min(2, devicePixelRatio || 1); canvas.width = W * D; canvas.height = H * D
  wide = STEPS.map((x, i) => slim() ? W - 40 : x.wide ? Math.min(640, W * .46) : Math.min(484, i > 1 ? W * .4 : W / 2 - 88)); steps.forEach((e, i) => e.style.width = wide[i] + 16 + 'px')
  inkSize(); still(); measure(true); draw()
}
const still = () => { if (!color) canvas.style.transform = `scale(${Math.max(0, EDGE[s] * narrow())})` }
function tick(t) {
  const dt = Math.min(.034, (t - last) / 1000 || 0); last = t
  if (calm) [words, tint, first, rail, ...tall].forEach(f => rest(f)); else { clock += dt; for (const f of [words, tint, first, rail, ...tall]) pull(f, dt) }
  draw(); frame = calm && t > awake ? 0 : requestAnimationFrame(tick)
}
function wake() { awake = performance.now() + 900; if (on && !frame) { last = 0; frame = requestAnimationFrame(tick) } }

const get = n => form.elements[n]
let skipped = false
function answers() {
  const a = {}; for (const e of form.elements) if (e.name && e.type !== 'file' && e.name !== 'funds') a[e.name] = e.type === 'checkbox' ? e.checked : e.value.trim()
  a.funds = $$('[name=funds]:checked').map(e => e.value); a.apply = [0, 1, 2, 3, 4].map(i => a['apply' + i]); a.signature = signed(); a.skipped = skipped; for (const d of $$('.drop')) a[d.dataset.name] = d.classList.contains('has'); return a
}
const say = (k, v) => $$(`[data-say=${k}]`).forEach(e => e.textContent = v)
function sync() {
  const a = answers(), show = { employed: a.work === 'Employed' && !skipped, visa: a.status === 'visa', visitor: a.status === 'visa' && /^B[12]$/.test(a.visa), applies: a.apply.slice(0, 4).some(Boolean), affiliated: a.apply[0] || a.apply[1] }
  $$('.only').forEach(e => { const y = show[e.dataset.when]; e.classList.toggle('on', y); e.inert = !y })
  $('[data-name=back]').hidden = a.document === 'passport'
  say('name', [a.first, a.middle, a.last].filter(Boolean).join(' ')); say('born', a.born); say('address', `${a.street}${a.apt ? ', ' + a.apt : ''}\n${a.city}, ${a.state} ${a.zip}, USA`); say('tin', a.tin ? '•••-••-' + a.tin.slice(-4) : ''); say('idname', a.method === 'itin' ? 'USA - Individual Taxpayer Identification Number' : 'USA - Social Security Number')
}
const holder = n => { const e = $(`[data-field=${n}], [data-name=${n}]`) || get(n); return e?.closest?.('.f:not(fieldset), .tick') && !e.dataset?.field ? (e.dataset?.name ? e : e.closest('.f, .tick')) : e }
function clear(n) { const h = holder(n); if (!h) return; const e = h.matches('.tick, .sign') ? h : $('input, select, textarea', h); e?.removeAttribute('aria-invalid'); h.removeAttribute('aria-invalid'); (h.matches('.tick, .sign') ? h.nextElementSibling?.matches('em.no') && h.nextElementSibling : $(':scope > em.no', h))?.remove?.() }
const forgive = st => { $$('em.no', st).forEach(e => e.remove()); $$('[aria-invalid]', st).forEach(e => e.removeAttribute('aria-invalid')) }
function complain(list) {
  list.forEach(([n, text]) => { clear(n); const h = holder(n), em = document.createElement('em'); em.className = 'no'; em.textContent = text; em.setAttribute('role', 'alert'); if (h.matches('.tick, .sign')) { h.setAttribute('aria-invalid', true); h.after(em) } else { const e = $('input, select, textarea', h); if (e && !h.matches('fieldset, .drop')) e.setAttribute('aria-invalid', true); h.append(em) } })
  const h = holder(list[0][0]), st = steps[s]; (h.matches('.sign') ? $('[role=tab][aria-selected=true]', h) : $('input, select, textarea, canvas', h) || h).focus?.({ preventScroll: true }); if (st.classList.contains('long')) st.scrollTo({ top: st.scrollTop + h.getBoundingClientRect().top - st.getBoundingClientRect().top - 90, behavior: calm ? 'auto' : 'smooth' })
}
const missing = i => (CHECKS[i]?.(answers()) || []).filter(Boolean)
form.addEventListener('input', e => {
  const t = e.target, n = t.name; if (['born', 'visaend', 'leaving'].includes(n)) { const d = t.value.replace(/\D/g, '').slice(0, 8); t.value = [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/') }
  if (n === 'tin') { const d = t.value.replace(/\D/g, '').slice(0, 9); t.value = [d.slice(0, 3), d.slice(3, 5), d.slice(5)].filter(Boolean).join('-') }
  if (/^apply\d$/.test(n) && t.checked) (n === 'apply4' ? [0, 1, 2, 3] : [4]).forEach(i => get('apply' + i).checked = false)
  if (n === 'work') { skipped = false; if (!$('[name=funds]:checked')) $(`[name=funds][value="${t.value === 'Employed' ? 'Employment income' : 'Savings'}"]`).checked = true }
  clear(/^apply/.test(n) ? 'apply' : n === 'typed' ? 'signature' : n); sync()
})
const tin = get('tin'), show = $('.show'), mask = y => { tin.type = y ? 'password' : 'text'; show.textContent = y ? 'Show' : 'Hide' }; show.onclick = () => mask(tin.type !== 'password')
for (const d of $$('.drop')) {
  const f = $('input', d), b = $('b', d), x = $('button', d), l = $('label', d); let url
  d.set = (name, pic) => { if (url) URL.revokeObjectURL(url); url = pic?.startsWith('blob:') ? pic : null; d.classList.toggle('has', !!name); b.textContent = 'Click or drag to upload'; $('small', d).textContent = name ? 'Uploaded' : ''; l.style.backgroundImage = pic ? `url("${pic}")` : ''; x.hidden = !name; clear(d.dataset.name); sync() }
  f.onchange = () => { const v = f.files[0]; if (v) d.set(v.name, v.type.startsWith('image/') ? URL.createObjectURL(v) : '') }; x.onclick = () => { f.value = ''; d.set('') }
  d.ondragover = () => d.classList.add('over'); d.ondragleave = d.ondrop = () => d.classList.remove('over')
}
for (const type of ['dragover', 'drop']) el.addEventListener(type, e => { if (!e.target.matches('[type=file]:enabled')) e.preventDefault() })

const pad = $('.sign canvas'), pen = pad.getContext('2d'), typed = get('typed'), [drawTab, typeTab] = $$('.tabs [role=tab]'); let strokes = []
const signed = () => typed.hidden ? strokes.some(x => x.length > 4) : !!typed.value.trim()
function ink() { pen.setTransform(pad.width / (pad.clientWidth || 1), 0, 0, pad.width / (pad.clientWidth || 1), 0, 0); pen.clearRect(0, 0, 9999, 999); pen.lineWidth = 2; pen.lineCap = pen.lineJoin = 'round'; pen.strokeStyle = '#182f2f'; for (const l of strokes) { pen.beginPath(); l.forEach(([x, y], i) => i && i < l.length - 1 ? pen.quadraticCurveTo(x, y, (x + l[i + 1][0]) / 2, (y + l[i + 1][1]) / 2) : pen.lineTo(x, y)); pen.stroke() } }
function inkSize() { if (pad.clientWidth) { pad.width = pad.clientWidth * 2; pad.height = 152; ink() } }
const spot = e => { const r = pad.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
pad.onpointerdown = e => { pad.setPointerCapture(e.pointerId); strokes.push([spot(e)]); clear('signature') }; pad.onpointermove = e => { if (e.buttons && strokes.length) { strokes.at(-1).push(spot(e)); ink() } }; pad.onpointerup = sync
const tab = y => { typed.hidden = !y; pad.hidden = y; drawTab.ariaSelected = !y; typeTab.ariaSelected = y; clear('signature'); y ? typed.focus({ preventScroll: true }) : inkSize() }
drawTab.onclick = () => tab(false); typeTab.onclick = () => tab(true); $('.clear').onclick = () => { strokes = []; typed.value = ''; ink(); sync() }

function fill(i) {
  $$('input, select', steps[i]).forEach(e => { if (SAMPLE[e.name] && !e.value) e.value = SAMPLE[e.name] })
  if (i === 4) for (const n of ['front', 'back']) { const d = $(`[data-name=${n}]`); d.classList.add('has', 'demo'); $('small', d).textContent = 'Uploaded' }
  if (i === TAX) { const w = 600; strokes = [Array.from({ length: 60 }, (_, i) => [w * .08 + i * 3.2, 42 + Math.sin(i * .55) * (20 - i * .26) - i * .1])]; get('certify').checked = true }
  if (i === 6) $('[name=funds]').checked = true; if (i === 10) for (const n of ['securities', 'crypto', 'apply4', 'accurate', 'esign']) get(n).checked = true
}
function wipe() {
  form.reset(); skipped = sent = false; strokes = []; $$('.drop').forEach(d => d.set('')); $$('details[open]').forEach(d => d.open = false); mask(BLANK); tab(false)
  if (!BLANK) for (let i = 1; i < LAST; i++) fill(i)
  forgive(); sync(); ink()
}
if (BLANK) $$('input[value]:not([type=checkbox])').forEach(e => e.defaultValue = '')
else { $$('[type=file]').forEach(e => e.disabled = true); tin.readOnly = get('born').readOnly = true; show.remove() }

function allowed(place) {
  const { kyc, verified, account } = store.get(); if (account === 'opening' || account === 'open' && place === 'opening') return 'opening'
  const to = Math.min(PLACES.indexOf(place, 1) > 0 ? PLACES.indexOf(place, 1) : LAST, verified ? RESULT + 1 : Math.min(kyc + 1, RESULT))
  if (!verified || to < RESULT) for (let i = 1; i < to; i++) if (missing(i).length) return PLACES[i]
  return PLACES[to]
}
let came = 'app/invest'
const step = (place, how, more) => { history[how]({ came, deep: history.state?.deep || 0, ...more }, '', '#/kyc/' + place); go('kyc/' + place) }
const forward = to => step(PLACES[to], 'pushState', { deep: (history.state?.deep || 0) + 1, after: s })
let turned = 0; const early = () => { const now = performance.now(), e = now - turned < 260; if (!e) turned = now; return e }
function goBack() {
  if (!on || !s || s === LAST || early()) return
  s === 1 ? go(came) : history.state?.after === s - 1 ? history.back() : step(PLACES[s - 1], 'replaceState')
}
back.onclick = goBack; close.onclick = () => go(came); $('.edit').onclick = () => early() || forward(3)
addEventListener('keydown', e => { if (e.key === 'Escape' && on && !e.defaultPrevented && route().name === 'kyc') goBack() })
el.addEventListener('wheel', e => { if (!e.target.closest('.step')) steps[s].scrollTop += e.deltaY }, { passive: true })
function done() {
  if (s < RESULT) store.set({ kyc: Math.max(store.get().kyc, s) })
  if (s <= RESULT) return forward(s + 1)
  store.set({ kyc: 9, account: 'opening' })
  const deep = history.state?.deep; deep ? history.go(-deep) : step('opening', 'replaceState')
}
form.onsubmit = e => {
  e.preventDefault(); if (!on || !s || el.inert || route().place !== PLACES[s]) return
  if (s === LAST) return opened && !early() && swap('transfer')
  if (s === RESULT && !store.get().verified) return
  const m = missing(s); if (m.length) return complain(m); if (!early()) done()
}
$('.skip').onclick = () => { if (early()) return; skipped = true; forgive(steps[s]); sync(); done() }

function enter(asked, { from }) {
  const place = allowed(asked); if (history.state?.came) came = history.state.came; else history.replaceState({ came, deep: 0 }, '')
  if (store.get().account === 'open' && place !== 'opening') { stop(); el.style.opacity = 0; return swap('app/balance') }
  if (place !== asked) history.replaceState(history.state, '', '#/kyc/' + place)
  const to = PLACES.indexOf(place); if (from === 'kyc' && to === s) return
  if (from === 'kyc' && s) return turn(to)

  halt(); el.getAnimations().forEach(a => a.cancel()); for (const e of [el, form, logo]) e.removeAttribute('style'); on = true; s = to; opened = false
  const moment = from && color && !calm; rest(words, s); rest(tint, s); rest(first, moment ? 0 : 1); first.to = 1; tint.w = 3.6
  veil = +(moment && !['kyc', 'claim', 'transfer'].includes(from)); el.classList.toggle('solid', !veil)
  for (const e of [logo, back, close]) e.classList.toggle('dark', !moment)
  if (moment && from === 'claim') { rest(first, .5); later(() => first.to = 1, 420) }
  arrange(); size(); wake()
  if (!moment) return move(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 350 })
}
function turn(to) { s = to; words.to = tint.to = s; arrange(); still(); measure(); head() }
function arrange() {
  const { verified, account } = store.get(); clearTimeout(timer); uploading++; light.stop(); opened = false
  next.textContent = STEPS[s].go; next.ariaDisabled = false; next.classList.remove('busy'); next.inert = back.inert = close.inert = s === LAST
  find('.where', back).textContent = s < LAST ? [innerWidth < 760 ? '' : STEPS[s].name, s === RESULT ? '' : `${s > RESULT ? s - 1 : s}/9`].filter(Boolean).join(' ') : ''
  steps.forEach((e, i) => e.inert = i !== s); steps[s].scrollTop = 0; if (s === TAX) inkSize()
  $('.opening').hidden = false; $('.open').hidden = true
  if (s === 4) upload(); if (s === RESULT) verified ? pass(true) : check(); if (s === LAST) account === 'open' ? ready(true) : approve()
}
const head = () => (s === LAST ? $(opened ? '.open h1' : 'none') : s === RESULT && store.get().verified ? $('.passed h1') : $('h1', steps[s]))?.focus({ preventScroll: true })

async function leave({ to }) {
  halt()
  if (el.style.opacity !== '0') await Promise.all((to === 'transfer' ? [form, logo] : [el]).map(x => move(x, [{}, { opacity: 0 }], { duration: 260, easing: EASE.soft })))
  stop()
}
function halt() {
  timers.forEach(clearTimeout); timers = []; uploading++
  $$('.drop.wait').forEach(d => d.classList.remove('wait')); $$('.drop.has small').forEach(e => e.textContent = 'Uploaded')
}
function stop() { on = false; s = 0; halt(); light.stop(); cancelAnimationFrame(frame); frame = 0 }
addEventListener('arrived', ({ detail: d }) => {
  if (d.name === 'app') came = 'app/' + (d.place || 'invest'); if (d.name === 'transfer') came = 'transfer'
  if (d.name === 'kyc' && d.from !== 'kyc' && on) head()
})
addEventListener('fresh', () => { halt(); clearTimeout(bell); bell = 0; s = 0; came = 'app/invest'; wipe() })

let sent = false, uploading = 0
async function upload() {
  if (BLANK || sent || calm) return; sent = true; const me = ++uploading, drops = ['front', 'back'].map(n => $(`[data-name=${n}]`)), tell = (d, t) => $('small', d).textContent = t
  drops.forEach(d => { d.classList.add('wait'); tell(d, '') }); const st = steps[s], two = $('.two', st); await pause(350)
  if (st.classList.contains('long') && me === uploading) st.scrollTo({ top: st.scrollTop + two.getBoundingClientRect().bottom - st.getBoundingClientRect().bottom + 40, behavior: 'smooth' })
  await pause(400)
  await Promise.all(drops.map(async (d, i) => {
    await pause(i * 620); d.classList.remove('wait'); if (me !== uploading) return tell(d, 'Uploaded')
    tell(d, 'Uploading'); $('.id', d).animate([{ opacity: 0, transform: 'translateY(130%) rotate(7deg)' }, { opacity: 1, offset: .3 }, { opacity: 1, transform: 'none' }], { duration: 700, easing: EASE.enter })
    await $('q', d).animate([{ opacity: 1, transform: 'scaleX(0)' }, { opacity: 1, transform: 'scaleX(1)', offset: .85 }, { opacity: 0, transform: 'scaleX(1)' }], { duration: 1050, easing: 'cubic-bezier(.4,0,.3,1)' }).finished; tell(d, 'Uploaded')
  }))
}

$('.light canvas').remove()
const result = steps[RESULT], light = moving($('.light'), { gradient: null })
function check() {
  result.classList.remove('verified'); next.textContent = 'Checking'; next.ariaDisabled = true; next.classList.add('busy')
  timer = later(() => { store.set({ verified: true, kyc: Math.max(store.get().kyc, 8) }); pass() }, calm ? 600 : 2800)
}
function pass(quiet) {
  result.classList.add('verified'); light.clear(); light.start(); light.sweep(VERIFIED, quiet ? 0 : 1.9); next.textContent = STEPS[RESULT].go; next.ariaDisabled = false; next.classList.remove('busy'); if (quiet) return
  later(head, 60); if (calm) return
  next.animate([{ opacity: .6 }, { opacity: 1 }], 400)
  $('.light').animate([{ clipPath: 'inset(24% 0 24% 0 round 16px)', transform: 'scaleX(1.2)' }, { clipPath: 'inset(0 0 0 0 round 19px)', transform: 'none' }], { duration: 760, easing: EASE.enter })
  $('.tile').animate([{ opacity: 0, transform: 'scale(.4) rotate(-70deg)' }, { opacity: 1, transform: 'scale(1.1) rotate(9deg)', offset: .5 }, { transform: 'scale(.98) rotate(-3deg)', offset: .75 }, { opacity: 1, transform: 'none' }], { duration: 1100, easing: 'ease-out' })
  $('.yes').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 1, offset: .4 }, { strokeDashoffset: 0 }], { duration: 950, easing: EASE.soft })
  $('.halo').animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(1)', offset: .4 }, { opacity: 0, transform: 'scale(1.12)' }], { duration: 1800, easing: EASE.soft })
  ;[...$('.passed').children].forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 150 + i * 90, fill: 'backwards', easing: EASE.enter }))
}

const TICKS = [1000, 1850, 2700], OPENING = 3250; let began = 0, bell = 0, opened = false
store.on(({ account }) => {
  if (account !== 'opening') { clearTimeout(bell); bell = 0; return }
  if (!bell) { began = Date.now(); bell = setTimeout(() => { bell = 0; store.set({ account: 'open' }); if (on && s === LAST) ready() }, OPENING) }
})
function approve() { $$('.opening li').forEach((x, i) => { const left = began + TICKS[i] - Date.now(); x.classList.toggle('on', left <= 0); if (left > 0) later(() => x.classList.add('on'), left) }) }
function ready(quiet) {
  opened = true; $('.opening').hidden = true; $('.open').hidden = false; next.inert = false; if (quiet) return
  measure(); rest(tall[LAST]); rest(rail); head(); if (calm) return
  $('.open').animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: EASE.enter }); next.animate([{ opacity: 0 }, { opacity: 1 }], 500)
}

wipe()
new ResizeObserver(() => measure()).observe(form); inner.forEach(e => new ResizeObserver(() => measure()).observe(e)); addEventListener('resize', size); document.fonts.ready.then(size)
export const hold = (at, time = 4, begun = 1) => { cancelAnimationFrame(frame); frame = -1; for (const f of [words, tint]) rest(f, at); rest(first, begun); measure(true); clock = time; for (let i = 0; i < 25; i++) draw() }
