const TURN = ['', 'translate(233.633 -85.144) rotate(51.4286)', 'translate(445.869 44.4314) rotate(102.857)',
  'translate(476.89 291.153) rotate(154.286)', 'translate(303.337 469.235) rotate(-154.286)',
  'translate(55.8979 444.577) rotate(-102.857)', 'translate(-79.0997 235.748) rotate(-51.4286)']
const SHAPE = {
  outer: ['translate(205 196) rotate(-90) scale(196 150)', [.2, .52, .8, 1], 'M205 186C146 150 150 46 211 8C268 52 266 150 205 186Z'],
  inner: ['translate(205 196) rotate(-90) scale(120 92)', [.15, .42, .7, 1], 'M205 186C177 160 180 104 209 82C236 106 234 160 205 186Z'] }
const TINT = { colour: ['#182f2f', '#fe9400', '#f7aaff', '#e6ecfd'], grey: ['#737373', '#eeece9', '#ebe6ec', '#f5f5f6'] }
export const DEFS = Object.entries(TINT).flatMap(([c, hex]) => Object.entries(SHAPE).map(([s, [m, at]]) =>
  `<radialGradient id="${s}-${c}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="${m}">${
    (s === 'outer' && c === 'grey' ? SHAPE.inner[1] : at).map((o, i) => `<stop offset="${o}" stop-color="${hex[i]}"/>`).join('')}</radialGradient>`)).join('')
  + Object.entries(SHAPE).map(([s, x]) => `<path id="petal-${s}" d="${x[2]}"/>`).join('')
export const PETALS = TURN.map(t => `<g class="petal" transform="${t}">${['grey', 'colour'].map(c =>
  `<g class="${c}">${['outer', 'inner'].map(s => `<use href="#petal-${s}" class="${s}" fill="url(#${s}-${c})"/>`).join('')}</g>`).join('')}</g>`).join('')
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${DEFS}</defs></svg>`)
export function smallFlower() {
  const box = document.createElement('span'); box.className = 'small-flower'; box.innerHTML = `<svg viewBox="0 0 400 400" aria-hidden="true">${PETALS}</svg>`
  const parts = [...box.querySelectorAll('.petal')].map(p => [...p.querySelectorAll('.colour > *')])
  const set = sizes => parts.forEach((p, i) => p.forEach(x => x.style.transform = `scale(${sizes[i] || 0})`)); set([])
  return Object.assign(box, { set })
}
