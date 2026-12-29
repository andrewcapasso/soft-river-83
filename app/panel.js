import { $, $$ } from './core.js'

const BIG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 6.5 14 2m0 0h-4m4 0v4M6.5 9.5 2 14m0 0h4m-4 0v-4"/></svg>'
const keys = (row, all) => row.addEventListener('keydown', e => {
  const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key], list = all(), i = list.indexOf(e.target); if (!by || i < 0) return
  e.preventDefault(); const next = list[(i + by + list.length) % list.length]; next.click(); next.focus({ preventScroll: true })
})
/* card(box, { title }) or card(box, { tabs: ['News', 'Insights'], onTab: name => {} })
   → { head, tools (put controls here, at the right of the header), body, tab(name) to switch, tabs([...]) to change them } */
export function card(box, { title, tabs, onTab, name = title }) {
  box.innerHTML = `<header>${title ? `<h3>${title}</h3>` : '<div class="i-heads" role="tablist"></div>'}<div class="i-tools"></div><button class="i-icon i-big" aria-pressed="false" aria-label="Make ${name} bigger">${BIG}</button></header><div class="i-body"${title ? '' : ` role="tabpanel" id="${box.id}-body" tabindex="-1"`}></div>`
  const row = $('.i-heads', box), body = $('.i-body', box); let list = [], open
  $('.i-big', box).onclick = () => box.dispatchEvent(new CustomEvent('big', { bubbles: true }))
  const paint = () => $$('button', row).forEach(b => { const on = b.textContent === open; b.ariaSelected = on; b.tabIndex = on ? 0 : -1 })
  const tab = n => { open = n; paint(); onTab(n) }
  const set = names => { if (names.join() === list.join()) return; list = names; row.innerHTML = names.map(n => `<button type="button" role="tab" aria-controls="${box.id}-body">${n}</button>`).join(''); if (!names.includes(open)) open = names[0]; paint() }
  if (row) { set(tabs); row.onclick = e => { const b = e.target.closest('button'); if (b && b.textContent !== open) tab(b.textContent) }; keys(row, () => $$('button', row)) }
  return { head: $('header', box), tools: $('.i-tools', box), body, tab, tabs: set, get open() { return open } }
}
export function pills(label, names, picked, pick) {
  const x = document.createElement('div'); x.className = 'i-pills'; x.role = 'radiogroup'; x.ariaLabel = label
  x.innerHTML = names.map(n => `<button type="button" role="radio">${n}</button>`).join('')
  const paint = () => $$('button', x).forEach(b => { const on = b.textContent === picked; b.ariaChecked = on; b.tabIndex = on ? 0 : -1 }); paint()
  x.onclick = e => { const b = e.target.closest('button'); if (b && b.textContent !== picked) { picked = b.textContent; paint(); pick(picked) } }; keys(x, () => $$('button', x))
  return x
}
export function tip(box) {
  const x = document.createElement('div'); x.className = 'i-tip num'; x.hidden = true; x.setAttribute('aria-hidden', 'true'); box.append(x)
  return { show(px, py, html) { if (x.innerHTML !== html) x.innerHTML = html; if (!x.isConnected) box.append(x); x.hidden = false; const w = x.offsetWidth, h = x.offsetHeight; x.style.transform = `translate(${Math.round(px + 14 + w > box.clientWidth ? Math.max(4, px - w - 14) : px + 14)}px, ${Math.round(Math.max(4, Math.min(box.clientHeight - h - 4, py - h / 2)))}px)` }, hide() { x.hidden = true } }
}
