export const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export const mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.min(1, Math.max(0, t)), win = (t, a, b) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t) }
export const usd = c => (c / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })
export const put = (e, x, y, s = 1, o = 1) => { e.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${s.toFixed(4)})`; e.style.opacity = o; e.style.visibility = o < .004 ? 'hidden' : 'visible' }

let cell = {}
const SPOTS = ['+', '$', 7, 6, 5, ',', 4, 3, 2, '.', 1, 0]
export function number(parent) {
  const box = document.createElement('div'); box.className = 'a num'; box.ariaHidden = true; parent.append(box)
  return { box, cols: SPOTS.map(p => { const e = document.createElement('i'); if (typeof p === 'number') { e.className = 'd'; e.innerHTML = '<s></s><s></s>' } else e.textContent = p; box.append(e); return { p, e, a: e.children[0], b: e.children[1] } }) }
}
export const ROLL = 1.02
const has = (n, p) => typeof p === 'number' ? p <= 2 || n >= 10 ** p : p !== ',' || n >= 1e5, digit = (n, p) => Math.floor(n / 10 ** p) % 10, ease = t => t <= 0 ? 0 : Math.min(1, 1 + (-1 + (4.5 - 7.4) * t) * Math.exp(-7.4 * t))
export function show(num, from, to, t, plus) {
  let x = 0
  for (const { p, e, a, b } of num.cols) {
    const late = typeof p === 'number' ? p * .038 : p === '+' ? 0 : .16, k = t >= 1 ? 1 : ease(t * ROLL - late), was = p === '+' ? plus : has(from, p), will = p === '+' ? 0 : has(to, p)
    const here = p === '+' ? plus * (1 - win(t, 0, .22)) : was && will ? 1 : was ? 1 - k : will ? k : 0, room = p === '+' ? plus * (1 - ease(t * ROLL)) : here
    e.style.transform = `translateX(${x.toFixed(2)}px)`; e.style.opacity = was ? here : here * here; e.style.visibility = here < .004 ? 'hidden' : 'visible'
    if (typeof p === 'number') {
      const end = digit(to, p), start = was ? digit(from, p) : end - 1, v = start + (end - start + 10) % 10 * k, n = Math.floor(v + 1e-6), f = Math.max(0, v - n), A = (n + 10) % 10 + '', B = (n + 1) % 10 + ''
      if (a.textContent !== A) a.textContent = A; if (b.textContent !== B) b.textContent = B
      a.style.opacity = 1 - win(f, .35, .9); b.style.opacity = win(f, .1, .65); a.style.transform = `translateY(${(-f * 62).toFixed(2)}px)`; b.style.transform = `translateY(${((1 - f) * 62).toFixed(2)}px)`
    }
    x += (typeof p === 'number' ? cell.d : cell[p]) * room
  }
}
export function measure(nums) {
  const box = nums[0].box, e = document.createElement('i'), old = box.style.transform, size = s => { e.textContent = s; return e.getBoundingClientRect().width }; box.append(e); box.style.transform = 'none'
  cell = { d: Math.max(...'0123456789'.split('').map(size)) - 1.6, '+': size('+') - 1, $: size('$') - 1.5, ',': size(',') - 1, '.': size('.') - 1 }; e.remove(); box.style.transform = old
  for (const n of nums) for (const c of n.cols) if (typeof c.p === 'number') c.e.style.width = cell.d + 'px'
}

export const STOCKS = { AAPL: { name: 'Apple', price: 34381, x: 0, y: 0, tile: '#000' }, NVDA: { name: 'Nvidia', price: 18812, x: 1, y: 0, tile: '#76b900' }, AMZN: { name: 'Amazon', price: 24690, x: 3, y: 0, tile: '#ff9900' }, DIS: { name: 'Disney', price: 13527, x: 2, y: 1, tile: '#113ccf' } }
export const own = { AAPL: 41200, NVDA: 24600, AMZN: 17032, DIS: 0, cash: 30000, usdc: 12000 }
const PIECES = { AAPL: '#3e4bf3', NVDA: '#e91fff', AMZN: '#fe9400', DIS: '#8d96fa', cash: '#ffdb01', usdc: '#f7aaff' }
export const total = (o = own) => Object.values(o).reduce((a, b) => a + b, 0)
let was = { ...own }, seed = 4127; const rand = () => (seed = seed * 48271 % 2147483647) / 2147483647
const line = (() => { const y = [0]; let v = 0; for (let i = 1; i < 150; i++) { v = v * .6 + rand() - .5; y.push(y[i - 1] + v) } const span = Math.max(...y) - Math.min(...y); return y.map((n, i) => { const t = i / 149; return 91000 + 33832 * (t * .75 + t * t * .25) + (n - y[149] * t) / span * 17000 }) })()
const frames = () => { const a = Math.min(...line), b = Math.max(...line); return [a - (b - a) * .06, b + (b - a) * .04] }
let shown = line.length, [low, high] = frames(), lowTo = low, highTo = high
export function change(patch) {
  const before = total(); was = { ...own }; Object.assign(own, patch); shown = line.length; [low, high] = [lowTo, highTo]; const now = total()
  if (now !== before) { for (let i = 0; i < 9; i++) line.push(now + Math.sin(i * 1.1) * 700 * Math.min(1, i / 3)); line[line.length - 1] = now; [lowTo, highTo] = frames() }
}
const chart = $('#chart'), pen = chart.getContext('2d')
export function size(W, H) { const dpr = Math.min(2, devicePixelRatio || 1); chart.width = W * dpr; chart.height = H * dpr; return dpr }
export function page(W, H, dpr, g, X0, wide, y0, y1) {
  const count = mix(shown, line.length, g), tip = mix(line[Math.floor(count - 1)], line[Math.ceil(count - 1)], (count - 1) % 1), lo = mix(low, lowTo, g), hi = Math.max(mix(high, highTo, g), tip + (tip - lo) * .035), step = wide / (count - 1), Y = n => y1 - (n - lo) / (hi - lo) * (y1 - y0)
  pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, W, H); pen.lineJoin = pen.lineCap = 'round'
  pen.strokeStyle = '#93a7f566'; pen.lineWidth = 1; pen.setLineDash([2, 4]); pen.beginPath(); for (let i = 0, n = W < 700 ? 5 : 12; i <= n; i++) { const x = X0 + wide * i / n; pen.moveTo(x, y0 - 14); pen.lineTo(x, y1 + 26) } pen.stroke(); pen.setLineDash([])
  const path = new Path2D, whole = Math.floor(count - 1), rest = count - 1 - whole; let y = 0
  for (let i = 0; i <= whole; i++) { y = Y(line[i]); path.lineTo(X0 + i * step, y) } if (rest > .001 && line[whole + 1] !== undefined) { y = Y(mix(line[whole], line[whole + 1], rest)); path.lineTo(X0 + wide, y) }
  const across = (a, first = '#182f2f') => { const g = pen.createLinearGradient(X0, 0, X0 + wide, 0); g.addColorStop(0, first + a); g.addColorStop(.35, '#3e4bf3' + a); g.addColorStop(1, '#e91fff' + a); return g }
  const under = new Path2D(path); under.lineTo(X0 + wide, y1 + 26); under.lineTo(X0, y1 + 26); const fade = pen.createLinearGradient(0, y0, 0, y1 + 26); fade.addColorStop(0, '#fff0'); fade.addColorStop(1, '#fff')
  pen.fillStyle = across('40', '#8d96fa'); pen.fill(under); pen.fillStyle = fade; pen.fill(under); pen.strokeStyle = across('ff'); pen.lineWidth = 2; pen.stroke(path)
  pen.fillStyle = '#e91fff'; for (const [size, a] of [[11 + 9 * Math.sin(Math.PI * clamp(g)), .18], [4.5, 1]]) { pen.globalAlpha = a; pen.beginPath(); pen.arc(X0 + wide, y, size, 0, 7); pen.fill() } pen.globalAlpha = 1
  const now = Object.keys(PIECES).map(k => [PIECES[k], mix(was[k], own[k], g)]).filter(([, v]) => v > 1), all = now.reduce((s, [, v]) => s + v, 0), usable = wide - 4 * (now.length - 1); let x = X0
  for (const [c, v] of now) { const long = v / all * usable; pen.fillStyle = c; pen.beginPath(); pen.roundRect(x, y1 + 50, long, 10, Math.min(5, long / 2)); pen.fill(); x += long + 4 }
}
