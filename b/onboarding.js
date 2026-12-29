import { STEPS, CHECKS, SAMPLE, badTin } from './steps.js'
import { glow } from './glow.js'
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], cv = $('#c'), gl = cv.getContext('webgl2', { antialias: false, alpha: false }), calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, win = (t, a, b) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t) }
const along = (list, v) => { v = clamp(v, 0, list.length - 1); const i = Math.min(list.length - 2, Math.floor(v)); return mix(list[i], list[i + 1], v - i) }

const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o }, pr = gl.createProgram()
gl.attachShader(pr, mk(gl.VERTEX_SHADER, `void main(){ gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.,0,1); }`))
gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, `out vec4 o; uniform vec4 uBox; uniform vec2 uPage,uAxes; uniform float uRound,uEdge,uMelt,uLift,uGlow,uTime,uDpr; ${GLSL}
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 px=vec2(gl_FragCoord.x,uPage.y-gl_FragCoord.y), m=px-uBox.xy-uBox.zw*.5, e=abs(m)-uBox.zw*.5+uRound; float d=length(max(e,0.))+min(max(e.x,e.y),0.)-uRound, a=clamp(.5-d,0.,1.);
 vec2 p=vec2(m.x,-m.y)/max(uBox.w,uBox.z/1.25); vec3 c=gradient(p-vec2(uLift,uLift*.8));
 vec2 q=(px-vec2(uPage.x+.05*uPage.y,-.10*uPage.y))/uPage.y*uAxes; float turn=atan(q.y,-q.x), edge=uEdge+.05*uEdge*sin(turn*2.4-.6)+.010*sin(uTime*.41+turn), t=(edge-length(q))/uMelt;
  float lit=smoothstep(.60,.80,dot(c,vec3(.3,.5,.2))); c=mix(mix(vec3(.243,.294,.953),c,lit),c,smoothstep(.60,1.1,t)); c=mix(mix(vec3(.969,.667,1.),c,lit*.75),c,smoothstep(.34,.82,t)); c=mix(vec3(.945,.925,1.),c,smoothstep(.12,.50,t)); c=mix(vec3(1.),c,smoothstep(0.,.30,t));
 vec2 g=(px-vec2(uPage.x-50.*uDpr,-70.*uDpr))/(vec2(520.,540.)*uDpr); float r=length(g)+.02*sin(uTime*.5); vec3 k=mix(vec3(.988,.804,.761),vec3(.973,.827,.941),smoothstep(.16,.40,r)); k=mix(k,vec3(.937,.914,1.),smoothstep(.36,.62,r)); k=mix(k,vec3(1.),smoothstep(.55,1.,r)); c=mix(c,min(c,k),uGlow);
 c=mix(vec3(1.),c,a); c+=(h(gl_FragCoord.xy)+h(gl_FragCoord.xy+7.3)-1.)*1.3/255.; o=vec4(c,1.); }`)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr)
const u = Object.fromEntries(['Box', 'Page', 'Axes', 'Round', 'Edge', 'Melt', 'Lift', 'Glow', 'Time', 'Dpr'].map(n => [n, gl.getUniformLocation(pr, 'u' + n)])); u.g = gl.getUniformLocation(pr, 'uG[0]')


const form = $('#form'); form.innerHTML = STEPS.map((x, i) => `<section class="step" data-step="${i}" aria-label="${x.name}"><div class="in">${x.html}</div></section>`).join('') + '<button id="next"></button>'
const steps = $$('.step'), inner = steps.map(e => $('.in', e)), LAST = steps.length - 1, next = $('#next'), back = $('#back'), close = $('#close'), mark = $('#mark'), where = $('#where')
const spring = (at, w) => ({ at, to: at, v: 0, w }), pull = (f, dt) => { const d = f.at - f.to, e = Math.exp(-f.w * dt), k = f.v + f.w * d; f.at = f.to + (d + k * dt) * e; f.v = (f.v - f.w * k * dt) * e; if (Math.abs(f.at - f.to) < .0004 && Math.abs(f.v) < .001) { f.at = f.to; f.v = 0 } }
const words = spring(0, 11.5), color = spring(0, 3.6), rail = spring(0, 11.5), tall = steps.map(() => spring(0, 11.5))
let s = 0, W, H, D, held = false, clock = 0, wide = [], room = 0
const EDGE = [3.4, 1.02, .94, .86, .78, .68, .60, .52, .45, .41, .37, -.12]
const MELT = [.55, .52, .50, .48, .46, .43, .40, .37, .34, .32, .30, .25]
const LIFT = [0, .27, .29, .31, .34, .36, .38, .40, .42, .43, .44, .46]
const PLACE = [.239, .239, .257, .29, .335, .38, .425, .46, .486, .495, .5, .5]
const GAP = 28, BUTTON = 60
let beat = 0
const dots = new Uint8Array(8), far = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, far); gl.bufferData(gl.PIXEL_PACK_BUFFER, 8, gl.STREAM_READ); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null)
const light = (i, was) => (dots[i] * .3 + dots[i + 1] * .5 + dots[i + 2] * .2) / 255 > (was ? .54 : .60)
function readable(k, slim) {
  const phase = beat++ % 12; if (phase && phase !== 6) return
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, far)
  if (!phase) [W - (slim ? 92 : 146), slim ? 48 : 70].forEach((x, i) => gl.readPixels(x * D, cv.height - 48 * D, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, i * 4))
  else { gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, dots); mark.classList.toggle('dark', k > .8 && light(0, mark.classList.contains('dark'))); close.classList.toggle('dark', mark.classList.contains('dark')); back.classList.toggle('dark', light(4, back.classList.contains('dark'))) }
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null)
}

const put = (e, x, y, o = 1, k = 1) => { e.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${k.toFixed(4)})`; e.style.opacity = o; e.style.visibility = o < .004 ? 'hidden' : 'visible' }
function draw() {
  const slim = W < 760, n = words.at, k = color.at, open = win(k, 0, .5), pad = slim ? 16 : 32
  const px = slim ? pad : W / 2 - 16, pw = slim ? W - pad * 2 : W / 2 - 16, ph = slim ? H * .34 - pad : H - pad * 2, box = [mix(px, 0, open), mix(pad, 0, open), mix(pw, W, open), mix(ph, H, open)]
  gl.viewport(0, 0, cv.width, cv.height); gl.uniform1fv(u.g, numbers(GRADIENTS[0], clock)); gl.uniform4f(u.Box, ...box.map(v => v * D)); gl.uniform2f(u.Page, cv.width, cv.height); gl.uniform1f(u.Round, mix(8, 0, open) * D)
  const edge = k < 1 ? mix(EDGE[0], EDGE[1], win(k, .42, 1)) : along(EDGE, k), fit = slim ? .40 : Math.min(1, W / H / 1.55)
  gl.uniform1f(u.Edge, edge * mix(1, fit, win(k, .3, 1))); gl.uniform2f(u.Axes, slim ? .62 : 1, slim ? 1 : .64); gl.uniform1f(u.Melt, along(MELT, k) * mix(1, slim ? .7 : fit, win(k, .3, 1))); gl.uniform1f(u.Lift, along(LIFT, k)); gl.uniform1f(u.Glow, win(k, LAST - .9, LAST)); gl.uniform1f(u.Time, clock); gl.uniform1f(u.Dpr, D); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  const size = mix(1, .84, open); put(mark, mix(px + pw / 2 - 50, W - (slim ? 50 : 104) - 84, open), mix(pad + ph / 2 - 16, 34, open), 1, size); readable(k, slim)

  const mid = i => slim ? W / 2 : PLACE[i] * W, x = i => mid(i) - wide[i] / 2, i0 = Math.min(LAST - 1, Math.floor(n)), f = n - i0
  steps.forEach((e, i) => {
    const d = i - n; let o = Math.abs(d) >= 1 ? 0 : 1 - win(Math.abs(d), 0, .55)
    if (i === 1) o *= win(k, .84, .98); if (!i) o *= 1 - win(k, .12, .5)
    const h = tall[i].at; if (o > .004 || i === s) e.style.height = h.toFixed(1) + 'px'
    put(e, mix(x(i0), x(i0 + 1), f) + (mix(wide[i0], wide[i0 + 1], f) - wide[i]) / 2 , rail.at - GAP - h + d * 70, o)
    if (i === s + 1) e.style.visibility = 'visible'
  })
  const bw = mix(wide[i0], wide[i0 + 1], f), end = win(n, LAST - 1, LAST); next.style.width = mix(bw, 200, end) + 'px'
  put(next, mix(mix(x(i0), x(i0 + 1), f), (W - 200) / 2, end), rail.at, s === LAST && !opened ? 1 - end : 1)
  const o = win(n, .5, 1) * (1 - win(n, LAST - .8, LAST - .3)); back.style.opacity = close.style.opacity = o; back.style.visibility = close.style.visibility = o < .01 ? 'hidden' : 'visible'
}
function measure(jump) {
  const slim = W < 760, top = slim ? 84 : 92; room = H - top - (slim ? 36 : 40) - BUTTON - GAP
  steps.forEach((e, i) => { const h = inner[i].offsetHeight, long = i > 0 && h > room; if (e.classList.contains('long') !== long) e.classList.toggle('long', long); tall[i].to = Math.min(inner[i].offsetHeight, i ? room : h); if (jump || Math.abs(i - words.at) > .99) { tall[i].at = tall[i].to; tall[i].v = 0 } })
  const h = tall[s].to, block = h + GAP + BUTTON
  rail.to = (s ? Math.max(top, slim ? top + Math.max(0, H - top - block) * .26 : (H - block) / 2 - (block < H * .6 ? 8 : 0)) : slim ? H * .36 : (H - block) / 2 - 8) + h + GAP; if (jump) { rail.at = rail.to; rail.v = 0 }
}
function size() { W = innerWidth; H = innerHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; wide = STEPS.map((x, i) => W < 760 ? W - 40 : x.wide ? Math.min(640, W * .46) : Math.min(484, i > 1 ? W * .4 : W / 2 - 88)); steps.forEach((e, i) => e.style.width = wide[i] + 16 + 'px'); inkSize(); measure(true); draw() }
let last = 0; const tick = t => { const dt = Math.min(.034, (t - last) / 1000 || 0); last = t; if (!held) { clock += calm ? 0 : dt; for (const f of [words, color, rail, ...tall]) if (calm) { f.at = f.to; f.v = 0 } else pull(f, dt); draw() } requestAnimationFrame(tick) }

const get = n => form.elements[n]
function answers() {
  const a = {}; for (const e of form.elements) if (e.name && e.type !== 'file' && e.name !== 'funds') a[e.name] = e.type === 'checkbox' ? e.checked : e.value.trim()
  a.funds = $$('[name=funds]:checked').map(e => e.value); a.apply = [0, 1, 2, 3, 4].map(i => a['apply' + i]); a.signature = signed(); a.skipped = skipped; for (const d of $$('.drop')) a[d.dataset.name] = d.classList.contains('has'); return a
}
const say = (k, v) => $$(`[data-say=${k}]`).forEach(e => e.textContent = v)
function sync() {
  const a = answers(), on = { employed: a.work === 'Employed' && !skipped, visa: a.status === 'visa', visitor: a.status === 'visa' && /^B[12]$/.test(a.visa), applies: a.apply.slice(0, 4).some(Boolean), affiliated: a.apply[0] || a.apply[1] }
  $$('.only').forEach(e => { const y = on[e.dataset.when]; e.classList.toggle('on', y); e.inert = !y })
  $('[data-name=back]').hidden = a.document === 'passport'
  say('name', [a.first, a.middle, a.last].filter(Boolean).join(' ')); say('born', a.born); say('address', `${a.street}${a.apt ? ', ' + a.apt : ''}\n${a.city}, ${a.state} ${a.zip}, USA`); say('tin', a.tin ? '•••-••-' + a.tin.slice(-4) : ''); say('idname', get('method').value === 'itin' ? 'USA - Individual Taxpayer Identification Number' : 'USA - Social Security Number')
}
const holder = n => { const e = $(`[data-field=${n}], [data-name=${n}]`) || get(n); return e?.closest?.('.f:not(fieldset), .tick') && !e.dataset?.field ? (e.dataset?.name ? e : e.closest('.f, .tick')) : e }
function clear(n) { const h = holder(n); if (!h) return; const e = h.matches('.tick, .sign') ? h : $('input, select, textarea', h); e?.removeAttribute('aria-invalid'); h.removeAttribute('aria-invalid'); (h.matches('.tick, .sign') ? h.nextElementSibling?.matches('em.no') && h.nextElementSibling : $(':scope > em.no', h))?.remove?.() }
function complain(list) {
  list.forEach(([n, text]) => { clear(n); const h = holder(n), em = document.createElement('em'); em.className = 'no'; em.textContent = text; em.setAttribute('role', 'alert'); if (h.matches('.tick, .sign')) { h.setAttribute('aria-invalid', true); h.after(em) } else { const e = $('input, select, textarea', h); if (e && !h.matches('fieldset, .drop')) e.setAttribute('aria-invalid', true); h.append(em) } })
  const h = holder(list[0][0]), st = steps[s]; ($('input, select, textarea, canvas', h) || h).focus?.({ preventScroll: true }); if (st.classList.contains('long')) st.scrollTo({ top: st.scrollTop + h.getBoundingClientRect().top - st.getBoundingClientRect().top - 90, behavior: calm ? 'auto' : 'smooth' })
}
const missing = i => (CHECKS[i]?.(answers()) || []).filter(Boolean)
let skipped = false
form.addEventListener('input', e => {
  const t = e.target, n = t.name; if (['born', 'visaend', 'leaving'].includes(n)) { const d = t.value.replace(/\D/g, '').slice(0, 8); t.value = [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/') }
  if (n === 'tin') { const d = t.value.replace(/\D/g, '').slice(0, 9); t.value = [d.slice(0, 3), d.slice(3, 5), d.slice(5)].filter(Boolean).join('-') }
  if (/^apply\d$/.test(n) && t.checked) (n === 'apply4' ? [0, 1, 2, 3] : [4]).forEach(i => get('apply' + i).checked = false)
  if (n === 'work') { skipped = false; if (!$('[name=funds]:checked')) $(`[name=funds][value="${t.value === 'Employed' ? 'Employment income' : 'Savings'}"]`).checked = true }
  clear(/^apply/.test(n) ? 'apply' : n === 'typed' ? 'signature' : n); sync()
})
$('.skip').onclick = () => { skipped = true; $$('em.no', steps[7]).forEach(e => e.remove()); $$('[aria-invalid]', steps[7]).forEach(e => e.removeAttribute('aria-invalid')); sync(); go(s + 1) }
$('.edit').onclick = () => go(3)
const tin = get('tin'), show = $('.show'); tin.type = 'password'; show.onclick = () => { const y = tin.type === 'password'; tin.type = y ? 'text' : 'password'; show.textContent = y ? 'Hide' : 'Show' }
for (const d of $$('.drop')) {
  const f = $('input', d), b = $('b', d), x = $('button', d), l = $('label', d); let url
  d.set = (name, pic) => { if (url) URL.revokeObjectURL(url); url = pic?.startsWith('blob:') ? pic : null; d.classList.toggle('has', !!name); b.textContent = 'Click or drag to upload'; $('small', d).textContent = name ? 'Uploaded' : ''; l.style.backgroundImage = pic ? `url("${pic}")` : ''; x.hidden = !name; clear(d.dataset.name); sync() }
  f.onchange = () => { const v = f.files[0]; if (v) d.set(v.name, v.type.startsWith('image/') ? URL.createObjectURL(v) : '') }; x.onclick = () => { f.value = ''; d.set('') }
  d.ondragover = () => d.classList.add('over'); d.ondragleave = d.ondrop = () => d.classList.remove('over')
}

const pad = $('.sign canvas'), pen = pad.getContext('2d'), typed = get('typed'), [drawTab, typeTab] = $$('.tabs [role=tab]'); let strokes = []
const signed = () => typed.hidden ? strokes.some(x => x.length > 4) : !!typed.value.trim()
function ink() { pen.setTransform(pad.width / (pad.clientWidth || 1), 0, 0, pad.width / (pad.clientWidth || 1), 0, 0); pen.clearRect(0, 0, 9999, 999); pen.lineWidth = 2; pen.lineCap = pen.lineJoin = 'round'; pen.strokeStyle = '#182f2f'; for (const l of strokes) { pen.beginPath(); l.forEach(([x, y], i) => i && i < l.length - 1 ? pen.quadraticCurveTo(x, y, (x + l[i + 1][0]) / 2, (y + l[i + 1][1]) / 2) : pen.lineTo(x, y)); pen.stroke() } }
function inkSize() { if (pad.clientWidth) { pad.width = pad.clientWidth * 2; pad.height = 152; ink() } }
const spot = e => { const r = pad.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
pad.onpointerdown = e => { pad.setPointerCapture(e.pointerId); strokes.push([spot(e)]); clear('signature') }; pad.onpointermove = e => { if (e.buttons && strokes.length) { strokes.at(-1).push(spot(e)); ink() } }; pad.onpointerup = sync
const tab = y => { typed.hidden = !y; pad.hidden = y; drawTab.ariaSelected = !y; typeTab.ariaSelected = y; clear('signature'); y ? typed.focus({ preventScroll: true }) : inkSize() }
drawTab.onclick = () => tab(false); typeTab.onclick = () => tab(true); $('.clear').onclick = () => { strokes = []; typed.value = ''; ink(); sync() }

const CODE = '402918', mail = $('.email'), code = $('.code'), digits = $$('.digits b'), pause = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 300) : ms))
let asking = 0
async function ask(on) {
  const me = ++asking, here = () => me === asking && s === 0, [out, into] = on ? [mail, code] : [code, mail]
  if (into.hidden) {
    digits.forEach(b => b.textContent = ''); if (!calm) await out.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${on ? -18 : 18}px)` }], { duration: 150, easing: 'ease-in' }).finished
    if (me !== asking) return
    out.hidden = true; into.hidden = false; measure(); if (!calm) into.animate([{ opacity: 0, transform: `translateY(${on ? 26 : -26}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.1,0,0,1)' })
    $(on ? 'h1' : 'input', into).focus({ preventScroll: true })
  }
  if (!on) return
  await pause(700)
  for (const [i, b] of digits.entries()) { if (!here()) return; b.textContent = CODE[i]; if (!calm) b.animate([{ opacity: 0, transform: 'translateY(45%)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.1,0,0,1)' }); await pause(90) }
  await pause(600); if (here()) go(1)
}
$('.other').onclick = () => ask(false)

let turned = 0, opened = false, timer
function go(to, quiet) {
  if (!quiet && performance.now() - turned < 260) return; turned = performance.now(); s = clamp(to, 0, LAST); words.to = color.to = s; color.w = s <= 1 && color.at <= 1.01 ? 4.6 : 3.6
  next.textContent = STEPS[s].go; where.textContent = s && s < LAST ? [W < 760 ? '' : STEPS[s].name, s === RESULT ? '' : `${s > RESULT ? s - 1 : s}/9`].filter(Boolean).join(' ') : ''; steps.forEach((e, i) => e.inert = i !== s); back.inert = close.inert = s < 1 || s === LAST; steps[s].scrollTop = 0; if (s === 5) inkSize()
  asking++; if (!s) { mail.hidden = false; code.hidden = true }
  clearTimeout(timer); opened = false; $('.opening').hidden = false; $('.open').hidden = true; next.inert = s === LAST
  shine.stop(); next.ariaDisabled = false; next.classList.remove('busy')
  if (s === 4) upload(); else uploading++
  if (s === RESULT) verified ? pass(true) : check()
  if (s === LAST) approve()
  measure(); if (s) $('h1', steps[s])?.focus({ preventScroll: true })
}
let sent = false, uploading = 0
async function upload() {
  if (BLANK || sent || calm) return; sent = true; const me = ++uploading, drops = ['front', 'back'].map(n => $(`[data-name=${n}]`)), tell = (d, t) => $('small', d).textContent = t
  drops.forEach(d => { d.classList.add('wait'); tell(d, '') }); await pause(750)
  await Promise.all(drops.map(async (d, i) => {
    await pause(i * 620); d.classList.remove('wait'); if (me !== uploading) return tell(d, 'Uploaded')
    tell(d, 'Uploading'); $('.id', d).animate([{ opacity: 0, transform: 'translateY(130%) rotate(7deg)' }, { opacity: 1, offset: .3 }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.1,0,0,1)' })
    await $('q', d).animate([{ opacity: 1, transform: 'scaleX(0)' }, { opacity: 1, transform: 'scaleX(1)', offset: .85 }, { opacity: 0, transform: 'scaleX(1)' }], { duration: 1050, easing: 'cubic-bezier(.4,0,.3,1)' }).finished; tell(d, 'Uploaded')
  }))
}
const RESULT = 9, result = steps[RESULT], shine = glow($('.light canvas'), calm); let verified = false
function check() { result.classList.remove('verified'); next.textContent = 'Checking'; next.ariaDisabled = true; next.classList.add('busy'); timer = setTimeout(() => { verified = true; pass() }, calm ? 600 : 2800) }
function pass(quiet) {
  result.classList.add('verified'); shine.start(quiet); next.textContent = STEPS[RESULT].go; next.ariaDisabled = false; next.classList.remove('busy'); $('.passed h1').focus({ preventScroll: true }); if (quiet || calm) return
  const soft = 'cubic-bezier(.333,0,.667,1)'; next.animate([{ opacity: .6 }, { opacity: 1 }], 400)
  $('.light').animate([{ clipPath: 'inset(24% 0 24% 0 round 16px)', transform: 'scaleX(1.2)' }, { clipPath: 'inset(0 0 0 0 round 19px)', transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.1,0,0,1)' })
  $('.tile').animate([{ opacity: 0, transform: 'scale(.4) rotate(-70deg)' }, { opacity: 1, transform: 'scale(1.1) rotate(9deg)', offset: .5 }, { transform: 'scale(.98) rotate(-3deg)', offset: .75 }, { opacity: 1, transform: 'none' }], { duration: 1100, easing: 'ease-out' })
  $('.yes').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 1, offset: .4 }, { strokeDashoffset: 0 }], { duration: 950, easing: soft })
  $('.halo').animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(1)', offset: .4 }, { opacity: 0, transform: 'scale(1.12)' }], { duration: 1800, easing: soft })
  ;[...$('.passed').children].forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 150 + i * 90, fill: 'backwards', easing: 'cubic-bezier(.1,0,0,1)' }))
}
function approve() { const list = $$('.opening li'); list.forEach(x => x.classList.remove('on')); const next = i => { if (i === list.length) return timer = setTimeout(ready, 550); timer = setTimeout(() => { list[i].classList.add('on'); next(i + 1) }, i ? 850 : 1000) }; next(0) }
function ready() { opened = true; $('.opening').hidden = true; $('.open').hidden = false; next.inert = false; measure(); for (const f of [tall[LAST], rail]) { f.at = f.to; f.v = 0 } if (!calm) { $('.open').animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.1,0,0,1)' }); next.animate([{ opacity: 0 }, { opacity: 1 }], 500) } $('.open h1').focus({ preventScroll: true }) }
form.onsubmit = e => { e.preventDefault(); if (s === LAST) return opened && restart(); if (s === RESULT && !verified) return; const m = missing(s); if (m.length) return complain(m); if (!s && code.hidden) { turned = performance.now(); return ask(true) } go(s + 1) }
function restart() { document.body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: calm ? 1 : 260, fill: 'forwards' }).finished.then(a => { for (const f of [words, color]) { f.at = f.to = f.v = 0 } verified = sent = false; result.classList.remove('verified'); go(0, true); measure(true); draw(); a.cancel(); document.body.animate([{ opacity: 0 }, { opacity: 1 }], calm ? 1 : 500) }) }
back.onclick = () => go(s - 1); close.onclick = restart
addEventListener('keydown', e => { if (e.key === 'Escape') s ? s < LAST && go(s - 1) : code.hidden || ask(false) })
addEventListener('wheel', e => { if (!e.target.closest?.('.step')) steps[s].scrollTop += e.deltaY }, { passive: true })
const BLANK = new URLSearchParams(location.search).has('blank')
function fill(s) {
  const st = steps[s]; $$('input, select', st).forEach(e => { if (SAMPLE[e.name] && !e.value) { e.value = SAMPLE[e.name]; clear(e.name) } }); sync()
  if (s === 4) for (const n of ['front', 'back']) { const d = $(`[data-name=${n}]`); d.classList.add('has', 'demo'); $('small', d).textContent = 'Uploaded' }
  if (s === 5) { tab(false); const w = 600; strokes = [Array.from({ length: 60 }, (_, i) => [w * .08 + i * 3.2, 42 + Math.sin(i * .55) * (20 - i * .26) - i * .1])]; ink(); get('certify').checked = true }
  if (s === 6) $('[name=funds]').checked = true; if (s === 10) for (const n of ['securities', 'crypto', 'apply4', 'accurate', 'esign']) get(n).checked = true
  $$('em.no', st).forEach(e => e.remove()); $$('[aria-invalid]', st).forEach(e => e.removeAttribute('aria-invalid')); sync()
}
new ResizeObserver(() => measure()).observe(form); inner.forEach(e => new ResizeObserver(() => measure()).observe(e)); addEventListener('resize', size)
if (!BLANK) { for (let i = 0; i < LAST; i++) fill(i); $$('[type=file]').forEach(e => e.disabled = true); $$('.drop button').forEach(e => e.hidden = true); tin.readOnly = get('born').readOnly = true; tin.type = 'text'; show.remove() }
$('#demo').hidden = BLANK
sync(); size(); go(0, true); size(); document.fonts.ready.then(size); requestAnimationFrame(tick)
window.onb = { go, fill: () => fill(s), missing, answers, badTin, at: () => [s, words.at, color.at], hold(v, t = 4) { held = true; go(Math.round(v), true); clearTimeout(timer); words.at = words.to = color.at = color.to = v; measure(true); clock = t; for (let i = 0; i < 25; i++) draw() }, run() { held = false } }
