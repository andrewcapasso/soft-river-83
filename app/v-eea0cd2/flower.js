const TURN = ['', 'translate(233.633 -85.144) rotate(51.4286)', 'translate(445.869 44.4314) rotate(102.857)',
  'translate(476.89 291.153) rotate(154.286)', 'translate(303.337 469.235) rotate(-154.286)',
  'translate(55.8979 444.577) rotate(-102.857)', 'translate(-79.0997 235.748) rotate(-51.4286)']
const SHAPE = {
  outer: ['translate(176.029 146.794) rotate(-69.3307) scale(151.468 115.29)', [.21758, .541168, .795941, 1], 'M177.389 145.434L291.459 31.3644C292.227 30.5962 292.203 29.3488 291.418 28.6044C259.061 -2.26357 207.801 -1.80135 176.012 29.9878C144.22 61.7803 143.761 113.037 174.629 145.393C175.38 146.179 176.624 146.199 177.389 145.434Z'],
  inner: ['translate(165.19 174.622) rotate(-73.0963) scale(74.9672 59.8229)', [.120192, .408654, .677783, 1], 'M164.713 173.942L221.748 116.907C222.132 116.523 222.121 115.899 221.728 115.527C205.55 100.093 179.92 100.324 164.025 116.218C148.129 132.115 147.899 157.743 163.333 173.921C163.709 174.314 164.331 174.324 164.713 173.942Z'] }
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
