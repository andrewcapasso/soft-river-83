import { $, $$, calm, EASE, wait, move, rise, store, register, go, swap, route } from './core.js'
import { VERIFIED } from './gradients.js'
import { moving } from './moving.js'
import { smallFlower } from './flower.js'

const PLACES = ['country', 'ready', 'about', 'identity', 'tax', 'verdict', 'terms', 'opening']
const NAMES = { about: 'About you', identity: 'Your ID', tax: 'Tax form', verdict: 'ID result', terms: 'Terms' }
const STEPS = Object.keys(NAMES)
const OPENING = 3000

const svg = (box, inner, cls = '') => `<svg class="${cls}" viewBox="0 0 ${box}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`
const chevron = svg('12 12', '<path d="m1 3.5 5 5 5-5"/>', 'chevron')
const flag = '<svg class="flag" viewBox="0 0 28 20" aria-hidden="true"><path fill="#fff" d="M0 0h28v20H0z"/><path stroke="#d8433a" stroke-width="1.55" d="M0 .8h28M0 3.85h28M0 6.95h28M0 10h28M0 13.1h28M0 16.2h28M0 19.2h28"/><path fill="#2b3a8c" d="M0 0h13v10.8H0z"/></svg>'
const field = (label, id, value, more = 'required') => `<label class="field">${label}<input name="${id}" value="${value}" autocomplete="off" ${more}></label>`
const tick = (id, text) => `<label class="tick"><input type="checkbox" name="${id}">${text}</label>`
const step = (place, body, button) => `<form class="step" data-place="${place}" novalidate hidden inert><div class="body">${body}</div><div class="foot"><button class="main">${button}</button></div></form>`
const row = (icon, text) => `<li>${svg('24 24', icon)}${text}</li>`
const cell = (label, value, cls = '') => `<div class="cell ${cls}"><span>${label}</span>${value}</div>`

const SEAL = 'M121.5 60C126.2 55.3 133.8 55.3 138.5 60L152.5 74C152.7 74.1 152.8 74.3 153 74.5C153.2 74.5 153.5 74.5 153.7 74.5L173.5 74.5C180.1 74.5 185.5 79.9 185.5 86.5V106.3C185.5 106.5 185.5 106.8 185.5 107C185.7 107.2 185.9 107.3 186 107.5L200 121.5C204.7 126.2 204.7 133.8 200 138.5L186 152.5C185.9 152.7 185.7 152.8 185.5 153C185.5 153.2 185.5 153.5 185.5 153.7L185.5 173.5C185.5 180.1 180.1 185.5 173.5 185.5H153.7C153.5 185.5 153.2 185.5 153 185.5C152.8 185.7 152.7 185.9 152.5 186L138.5 200C133.8 204.7 126.2 204.7 121.5 200L107.5 186C107.3 185.9 107.2 185.7 107 185.5C106.8 185.5 106.5 185.5 106.3 185.5H86.5C79.9 185.5 74.5 180.1 74.5 173.5V153.7C74.5 153.5 74.5 153.2 74.5 153C74.3 152.8 74.1 152.7 74 152.5L60 138.5C55.3 133.8 55.3 126.2 60 121.5L74 107.5C74.1 107.3 74.3 107.2 74.5 107C74.5 106.8 74.5 106.5 74.5 106.3L74.5 86.5C74.5 79.9 79.9 74.5 86.5 74.5H106.3C106.5 74.5 106.8 74.5 107 74.5C107.2 74.3 107.3 74.1 107.5 74L121.5 60Z'

const html = `
<header>
  <button class="back">${svg('16 16', '<path d="M14 8H2m5-5L2 8l5 5"/>')}Back</button>
  <div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax="5"><span></span><span class="num"></span><div><i></i><i></i><i></i><i></i><b></b></div></div>
  <button class="close" aria-label="Close">${svg('16 16', '<path d="m3 3 10 10M13 3 3 13"/>')}</button>
</header>
${step('country', `
  <h1>First of all, select your country of residence</h1>
  <label class="field pick">Country<select name="country"><option value="US">United States</option>${['Australia', 'Brazil', 'Canada', 'Denmark', 'France', 'Germany', 'India', 'Japan', 'Mexico', 'United Kingdom'].map(c => `<option>${c}</option>`).join('')}</select>${flag}${chevron}</label>
  <p class="only" role="status"></p>`, 'Next')}
${step('ready', `
  <h1>Get ready to verify your identity</h1>
  <p class="line">About 4 minutes</p>
  <ul class="list">
    ${row('<path d="M4 10.5 12 3l8 7.5V21h-5.5v-6h-5v6H4z"/>', 'Your full legal name & home address')}
    ${row('<path d="M4 5h16v16H4zM4 10h16M8 2.5V6m8-3.5V6"/>', 'Date of birth & SSN')}
    ${row('<path d="M2.5 4.5h19v15h-19zM14.5 10h4m-4 4h4M6 15.5c.4-2 4.6-2 5 0M8.5 12a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4z"/>', 'Photo of a government issued ID')}
  </ul>`, 'I’m ready')}
${step('about', `
  <h1>Let’s get to know you</h1>
  <div class="grid">
    ${field('First name', 'first', 'Rose')}${field('Last name', 'last', 'Testperson')}
    <hr>
    ${field('Street address', 'street', '123 Main St')}${field('Apt./Suite', 'apt', '', 'placeholder="Optional"')}
    ${field('City', 'city', 'San Mateo').replace('"field"', '"field wide"')}
    ${field('Zip', 'zip', '94401', 'required inputmode="numeric" pattern="\\d{5}"')}${field('State', 'state', 'CA')}
    <div class="field wide">Country<output>United States</output></div>
    <hr>
    <div class="field wide phone"><label for="phone">Phone number</label><output>${flag}(+1)</output><input id="phone" name="phone" value="(555) 555-0123" autocomplete="off" required inputmode="tel" pattern="[\\d\\s().\\-]{10,16}"></div>
  </div>`, 'Next')}
${step('identity', `
  <h1>Confirm it’s you</h1>
  <fieldset class="birth"><legend class="field">Date of birth</legend>
    <div class="field"><input name="month" aria-label="Birth month" value="January" autocomplete="off" required></div>
    <div class="field"><input name="day" aria-label="Birth day" value="1" autocomplete="off" required inputmode="numeric" pattern="0?[1-9]|[12]\\d|3[01]"></div>
    <div class="field"><input name="year" aria-label="Birth year" value="1990" autocomplete="off" required inputmode="numeric" pattern="(19|20)\\d\\d"></div>
  </fieldset>
  <div class="field">Social security number<output class="num">***-**-4329</output></div>
  <div class="field official"><span>Official ID</span><button type="button" class="link remove" hidden>Remove</button></div>
  <div class="drop">
    <button type="button" class="sample">Use a sample ID</button>
    <div class="card" role="img" aria-label="Sample ID card for Rose Testperson" hidden>
      <em><img src="art/petal-symbol.svg" alt="">Petal sample card</em><i><img src="art/silhouette-05.svg" alt=""></i>
      <dl><dt>Name</dt><dd>Rose Testperson</dd><dt>Born</dt><dd>01/01/1990</dd><dt>Number</dt><dd>0000 0000</dd></dl><strong>SAMPLE</strong>
    </div>
  </div>`, 'Next')}
${step('tax', `
  <h1>While we verify your identity, let’s confirm your tax form</h1>
  <div class="paper"><div class="page">
    <div class="top"><span>Tax form <b>W-9</b></span><button type="button" class="edit">Edit ${svg('16 16', '<path d="m2.5 13.5.7-3.3 7.5-7.5a1.3 1.3 0 0 1 1.8 0l.8.8a1.3 1.3 0 0 1 0 1.8l-7.5 7.5zM9.3 4.1l2.6 2.6"/>')}</button></div>
    <div class="form">
      ${cell('Name', '<b data-say="name"></b>', 'grow')}${cell('Date of birth', '<b data-say="born"></b>')}
      ${cell('Address', '<b data-say="address"></b>', 'all tint')}
      ${cell('Business name', 'None', 'grow')}${cell('Federal tax classification', 'Individual')}
      ${cell('Taxpayer Identification Number (TIN)', '***-**-4329', 'all tint')}
    </div>
    <p>Sign here</p>
    <div class="sign">
      <div class="tabs"><span role="tablist" aria-label="How to sign"><button type="button" role="tab" id="tab-draw" aria-controls="draw" aria-selected="true">Draw</button><button type="button" role="tab" id="tab-type" aria-controls="type" aria-selected="false" tabindex="-1">Type</button></span><button type="button" class="link sampled">Use a sample</button><button type="button" class="link clear" hidden>Clear</button></div>
      <div id="draw" role="tabpanel" aria-labelledby="tab-draw"><canvas aria-label="Draw your signature"></canvas></div>
      <div id="type" role="tabpanel" aria-labelledby="tab-type" hidden><input name="typed" aria-label="Type your signature" placeholder="Your name" autocomplete="off" spellcheck="false" maxlength="28"></div>
    </div>
    ${tick('certify', 'I certify that the information above is true')}
  </div></div>`, 'Confirm')}
${step('verdict', `
  <div class="swap" aria-live="polite">
    <div class="checking"><p class="line">Sample check</p><h1 tabindex="-1">Checking your ID</h1></div>
    <div class="done"><p class="line">Your identity was verified</p><h1 tabindex="-1">You can now open your brokerage account to start investing in stocks with USDC</h1></div>
  </div>
  <div class="glow"><div class="tile"><svg viewBox="20 20 220 220" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <defs><linearGradient id="kyc-line" x1="70" y1="70" x2="190" y2="190" gradientUnits="userSpaceOnUse"><stop stop-color="#ffffc4"/><stop offset="1" stop-color="#ffb3dc"/></linearGradient></defs>
    <path class="seal" d="${SEAL}"/><path class="check" pathLength="1" d="m102 135 17 17 39-39"/></svg></div></div>`, 'Open brokerage account')}
${step('terms', `
  <h1>Last step</h1>
  <p class="line"><mark>Sample terms, not a real agreement</mark></p>
  <ol>
    <li><b>Eligibility</b>You’re 18 or over and live in the US.</li>
    <li><b>Account registration and verification</b>Your details are right, and you’ll keep them up to date.</li>
    <li><b>Regulatory disclosures</b>A partner broker holds your account and places your trades.</li>
    <li><b>Use of the service</b>You trade for yourself and within the law.</li>
    <li><b>Changes to these terms</b>You hear about changes before they start.</li>
  </ol>
  <div class="partners">
    <div><input type="checkbox" name="partners" aria-label="Accept the partner agreements"><button type="button" aria-expanded="false" aria-controls="agreements">Partner agreements${chevron}</button></div>
    <div id="agreements" inert><ul>
      <li>Crypto custody disclosure<span>How your crypto is stored</span></li><li>Crypto fee schedule<span>What it costs to trade and hold</span></li>
      <li>Crypto privacy notice<span>How your information is used</span></li><li>Business continuity summary<span>What happens if systems go down</span></li>
      <li>Broker terms and conditions<span>What you agree to with the broker</span></li>
    </ul></div>
  </div>
  ${tick('agree', 'I have read and agree to these terms')}`, 'Open account')}
<div class="step loader" data-place="opening" hidden inert role="status"><p>Opening your brokerage account</p></div>`

const el = register('kyc', { html, mount, enter, leave })
const at = place => $(`.step[data-place=${place}]`, el)
let shown = null, came = 'app/invest', timer, frame

function mount(root) {
  root.classList.add('sheet')
  $$('h1', root).forEach(h => h.tabIndex = -1)
  $('.loader', root).prepend(smallFlower())
}

const reached = () => {
  const { kyc, verified, account } = store.get()
  return account === 'opening' ? 'opening' : ['country', 'identity', 'tax', 'verdict', 'terms', 'terms'][verified ? Math.max(kyc, 4) : Math.min(kyc, 3)]
}
function allowed(place) {
  const far = reached()
  if (far === 'opening' || !PLACES.includes(place)) return far
  return PLACES.indexOf(place) <= Math.max(PLACES.indexOf(far), 2) ? place : far
}

async function enter(asked, { from }) {
  if (store.get().account === 'open') { el.style.opacity = 0; shown = null; return swap('app/balance') }
  const place = allowed(asked), last = from === 'kyc' ? shown : null
  if (place !== asked) history.replaceState(null, '', '#/kyc/' + place)
  if (place === last) return void (at(place).inert = false)
  shown = place; light.stop()
  const next = at(place), old = last && at(last), down = old && PLACES.indexOf(place) < PLACES.indexOf(last)
  $$('.step', el).forEach(s => { s.inert = true; if (s !== old) s.hidden = s !== next })
  if (!down) next.scrollTop = 0
  header(place, !!old); refresh(next); prepare[place]?.(!!old)
  if (old) {
    const by = down ? 100 : -100
    await Promise.all([
      move(old, [{ transform: 'none' }, { transform: `translateY(${by}%)` }], { duration: 700 }),
      move(next, [{ transform: `translateY(${-by}%)` }, { transform: 'none' }], { duration: 700 })])
    old.hidden = true; old.style.transform = ''
  } else {
    next.style.transform = ''
    await Promise.all([move(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 350 }), rise($$('.body > *, .foot', next), { gap: 40, duration: 600 })])
    $$('.body > *, .foot', next).forEach(x => x.style.transform = '')
  }
  next.inert = false
}
async function leave({ to }) {
  shown = null; cancelAnimationFrame(frame); light.stop()
  if (to === 'transfer') await move($('.step:not([hidden])', el), [{ opacity: 1 }, { opacity: 0 }], { duration: 250 })
  else if (el.style.opacity !== '0') await move(el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(24px)' }], { duration: 300, easing: EASE.soft })
  el.style.transform = ''; $$('.step', el).forEach(s => { s.style.opacity = ''; s.hidden = true })
}
addEventListener('arrived', ({ detail: d }) => {
  if (d.name === 'app') came = 'app/' + (d.place || 'invest')
  if (d.name === 'kyc' && shown) $$('h1', at(shown)).find(h => getComputedStyle(h.parentElement).visibility !== 'hidden')?.focus({ preventScroll: true })
})

function header(place, slide) {
  const n = STEPS.indexOf(place), bar = $('.progress', el), [name, count] = bar.children
  $('.back', el).style.visibility = place === 'opening' ? 'hidden' : ''
  bar.classList.toggle('off', n < 0)
  if (n < 0) return
  bar.ariaValueNow = n + 1; bar.ariaValueText = bar.ariaLabel = NAMES[place]
  name.textContent = NAMES[place]; count.textContent = n + 1 + '/5'
  bar.style.setProperty('--n', n)
  $$('i', bar).forEach((dot, k) => dot.classList.toggle('past', k < n))
  if (slide) move(name, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 500 })
}

const val = name => $(`[name=${name}]`, el).value.trim()
const ticked = name => $(`[name=${name}]`, el).checked
const first = (...list) => list.find(Boolean)
const fields = place => {
  const bad = $$('input[required]', at(place)).find(x => !x.value.trim() || !x.validity.valid)
  return bad && [bad, `${bad.value.trim() ? 'Check' : 'Add'} your ${(bad.ariaLabel || $('label[for=phone]', el).control === bad && 'phone number' || bad.closest('label').firstChild.data).toLowerCase()}`]
}
const missing = {
  country: () => val('country') !== 'US' && [$('[name=country]', el), 'Next'],
  about: () => fields('about'),
  identity: () => first(fields('identity'), $('.card', el).hidden && [$('.sample', el), 'Add your ID']),
  tax: () => first(!signed() && [$('.sign', el), 'Sign the form'], !ticked('certify') && [$('[name=certify]', el), 'Tick the box']),
  verdict: () => !store.get().verified && [null, 'Checking'],
  terms: () => first(!ticked('partners') && [$('[name=partners]', el), 'Accept the partner agreements'], !ticked('agree') && [$('[name=agree]', el), 'Agree to the terms']),
}
const LABEL = Object.fromEntries(PLACES.slice(0, -1).map(p => [p, $('.main', at(p)).textContent]))
function refresh(form = at(shown)) {
  const place = form.dataset.place, button = $('.main', form)
  if (!button) return
  const left = missing[place]?.() || null
  button.textContent = left ? left[1] : LABEL[place]
  button.ariaDisabled = !!left
  $$('[aria-invalid]', form).forEach(x => { if (x !== left?.[0]) x.removeAttribute('aria-invalid') })
}
const finish = {
  about: { kyc: 1 }, identity: { kyc: 2 }, tax: { kyc: 3 }, terms: { kyc: 5, account: 'opening' },
}
el.addEventListener('submit', e => {
  e.preventDefault()
  const form = e.target, place = form.dataset.place, left = missing[place]?.()
  if (form.inert || place !== shown) return
  if (left) {
    const [what] = left
    if (!what) return
    what.ariaInvalid = true; what.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' })
    return (what.matches('.sign') ? $('[role=tabpanel]:not([hidden]) input, .sampled', what) : what).focus({ preventScroll: true })
  }
  form.inert = true
  const done = finish[place]
  if (done) store.set({ ...done, kyc: Math.max(done.kyc, store.get().kyc) })
  swap('kyc/' + PLACES[PLACES.indexOf(place) + 1])
})
for (const type of ['input', 'change']) el.addEventListener(type, () => shown && refresh())

const back = () => {
  if (!shown || shown === 'opening' || at(shown).inert) return
  const i = PLACES.indexOf(shown)
  i ? swap('kyc/' + PLACES[i - 1]) : go(came)
}
$('.back', el).onclick = back
$('.close', el).onclick = () => go(came)
addEventListener('keydown', e => { if (e.key === 'Escape' && route().name === 'kyc' && !e.defaultPrevented) back() })

$('[name=country]', el).onchange = e => {
  const us = e.target.value === 'US'
  $('.pick', el).classList.toggle('abroad', !us)
  $('.only', el).textContent = us ? '' : 'Petal is US only for now'
}

const card = $('.card', el), useId = $('.sample', el), dropId = $('.remove', el)
useId.onclick = () => {
  card.hidden = dropId.hidden = false; useId.hidden = true; refresh(); $('.main', at('identity')).focus({ preventScroll: true })
  move(card, [{ opacity: 0, transform: 'translateY(130%) rotate(7deg)' }, { opacity: 1, offset: .3 }, { opacity: 1, transform: 'none' }], { duration: 700 })
}
dropId.onclick = () => { card.hidden = dropId.hidden = true; useId.hidden = false; refresh(); useId.focus() }

$('.edit', el).onclick = () => swap('kyc/about')
const canvas = $('canvas', el), pen = canvas.getContext('2d'), clear = $('.clear', el), tabs = $$('[role=tab]', el)
let strokes = []
const drawing = () => tabs[0].ariaSelected === 'true'
const length = () => strokes.reduce((sum, s) => sum + s.slice(1).reduce((d, p, i) => d + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0), 0)
const signed = () => drawing() ? length() > 50 : val('typed').length > 1

function ink() {
  const w = canvas.clientWidth, h = canvas.clientHeight, d = devicePixelRatio
  if (!w) return
  if (canvas.width !== Math.round(w * d)) canvas.width = Math.round(w * d)
  if (canvas.height !== Math.round(h * d)) canvas.height = Math.round(h * d)
  pen.setTransform(d, 0, 0, d, 0, 0); pen.clearRect(0, 0, w, h)
  pen.lineWidth = 1.6; pen.lineCap = pen.lineJoin = 'round'; pen.strokeStyle = '#182f2f'
  for (const s of strokes) {
    pen.beginPath(); pen.moveTo(...s[0])
    s.forEach((p, i) => { const q = s[i + 1]; q ? pen.quadraticCurveTo(...p, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2) : pen.lineTo(...p) })
    pen.stroke()
  }
}
const signature = () => { ink(); clear.hidden = drawing() ? !strokes.length : !val('typed'); if (shown === 'tax') refresh() }
new ResizeObserver(ink).observe(canvas)
canvas.onpointerdown = e => {
  if (e.button) return
  cancelAnimationFrame(frame); canvas.setPointerCapture(e.pointerId); strokes.push([[e.offsetX, e.offsetY]]); signature()
}
canvas.onpointermove = e => {
  if (!canvas.hasPointerCapture(e.pointerId) || !strokes.length) return
  strokes.at(-1).push([e.offsetX, e.offsetY]); signature()
}
const SIGNATURE = ['M30 82C35 60 41 34 46 14', 'M20 34C40 2 88 2 80 28 75 44 52 48 42 48 58 51 66 72 82 78 94 80 100 66 108 59 116 50 100 48 98 62 97 80 118 78 121 64 122 56 116 52 113 56 122 66 136 58 143 46 146 56 158 74 142 79 135 80 132 76 134 73 150 78 166 68 170 57 172 46 160 47 159 60 159 80 178 82 194 70 220 52 264 66 312 46']
function sampleSignature() {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  const all = SIGNATURE.map(d => { path.setAttribute('d', d); const long = path.getTotalLength()
    return Array.from({ length: Math.ceil(long / 3) + 1 }, (_, i) => { const p = path.getPointAtLength(i * 3); return [p.x + 8, p.y + (canvas.clientHeight - 92) / 2] }) })
  const total = all.flat().length, start = performance.now()
  cancelAnimationFrame(frame)
  const draw = now => {
    const t = calm ? 1 : Math.min(Math.max(now - start, 0) / 1000, 1)
    let n = Math.ceil(total * (1 - (1 - t) ** 2)) || 1
    strokes = all.map(s => { const part = s.slice(0, Math.max(n, 0)); n -= s.length; return part }).filter(s => s.length)
    signature(); if (t < 1) frame = requestAnimationFrame(draw)
  }
  draw(start)
}
$('.sampled', el).onclick = () => { if (drawing()) sampleSignature(); else { $('[name=typed]', el).value = 'Rose Testperson'; signature() } }
clear.onclick = () => { cancelAnimationFrame(frame); if (drawing()) strokes = []; else $('[name=typed]', el).value = ''; signature(); $('.sampled', el).focus() }
$('[name=typed]', el).oninput = signature
tabs.forEach((tab, i) => {
  tab.onclick = () => {
    cancelAnimationFrame(frame)
    tabs.forEach(t => { t.ariaSelected = t === tab; t.tabIndex = t === tab ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = t !== tab })
    signature(); if (i) $('[name=typed]', el).focus({ preventScroll: true })
  }
  tab.onkeydown = e => { if (/Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); const t = tabs[1 - i]; t.click(); t.focus() } }
})

const more = $('.partners button', el)
more.onclick = () => { const open = more.ariaExpanded !== 'true'; more.ariaExpanded = open; $('#agreements').inert = !open }

addEventListener('fresh', () => {
  check.ticket = null; cancelAnimationFrame(frame); strokes = []
  $$('form', el).forEach(f => f.reset())
  $('[name=country]', el).onchange({ target: $('[name=country]', el) })
  card.hidden = dropId.hidden = true; useId.hidden = false
  tabs[0].click(); if (more.ariaExpanded === 'true') more.click()
})

const prepare = {
  tax(slid) {
    const say = (what, text) => $(`[data-say=${what}]`, el).textContent = text
    say('name', `${val('first')} ${val('last')}`); say('born', `${val('month')} ${val('day')}, ${val('year')}`)
    say('address', `${[val('street'), val('apt')].filter(Boolean).join(', ')}\n${val('city')}, ${val('state')} ${val('zip')}`)
    const delay = slid ? 260 : 120
    $$('.cell', el).forEach((c, i) => {
      move(c, [{ clipPath: 'inset(-1px 100% -1px -1px)' }, { clipPath: 'inset(-1px)' }], { duration: 700, delay: delay + i * 70 }).then(() => c.style.clipPath = '')
      rise([...c.children], { delay: delay + 160 + i * 70, y: 6, duration: 500 })
    })
    rise($$('.page > p, .sign, .page > .tick', el), { delay: delay + 420, gap: 70, y: 14, duration: 600 })
  },
  verdict() {
    const s = at('verdict'), done = store.get().verified
    s.classList.toggle('verified', done); light.clear(); light.start()
    if (done) light.sweep(VERIFIED, 0); else check(s)
  },
}
const light = moving($('.glow', el), { gradient: null })
async function check(s) {
  const ticket = check.ticket = {}
  await wait(2.8)
  if (shown !== 'verdict' || check.ticket !== ticket) return
  store.set({ verified: true, kyc: Math.max(store.get().kyc, 4) })
  s.classList.add('verified'); refresh(s)
  if (s.contains(document.activeElement) && document.activeElement.matches('h1')) $('.done h1', s).focus({ preventScroll: true })
  light.sweep(VERIFIED, 1.9)
  move($('.glow', s), [{ boxShadow: '0 0 28px #182f2f14, 0 0 0 #ffb84d00, 0 0 0 #f7aaff00' }, { boxShadow: '0 0 28px #182f2f14, -40px 0 130px #ffb84d99, 50px 20px 130px #f7aaff', offset: .4 }, { boxShadow: '0 0 28px #182f2f14, -20px 0 90px #ffb84d40, 24px 10px 90px #f7aaff73' }], { duration: 1800, easing: EASE.soft })
  move($('.tile svg', s), [{ transform: 'scale(.8) rotate(-70deg)' }, { transform: 'scale(1.1) rotate(9deg)', offset: .5 }, { transform: 'scale(.98) rotate(-3deg)', offset: .75 }, { transform: 'none' }], { duration: 1100, easing: 'ease-out' })
  move($('.check', s), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 500, delay: 450 })
  rise($$('.done > *', s), { delay: 150, gap: 90, y: 16 })
}

store.on(({ account }) => {
  if (account !== 'opening') { clearInterval(timer); timer = null; return }
  if (timer) return
  const start = Date.now(), flower = $('.small-flower', el)
  timer = setInterval(() => {
    const done = (Date.now() - start) / OPENING
    flower.set(Array.from({ length: 7 }, (_, i) => +(done * 7.7 > i)))
    if (done < 1) return
    clearInterval(timer); timer = null
    store.set({ account: 'open' })

    if (shown === 'opening' && route().name === 'kyc') swap('transfer')
  }, 60)
})
