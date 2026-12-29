import { $, $$, calm, EASE } from './core.js'

let now
export const closeMenu = (refocus = true) => { if (!now) return false; const { button, box, stop } = now; now = null; stop(); box.remove(); button.ariaExpanded = false; if (refocus) button.focus({ preventScroll: true }); return true }

/* menu(button, { items, pick, value, search, label, width, empty })
   items: () => [{ value, label, note, side, icon, group, off }]   icon is html, such as mark('AAPL'). side is shown at the right. group is a small heading. off can't be picked
   value: () => the picked one. pick: value => {}. search: placeholder words for a search box on top */
export function menu(button, { items, pick, value = () => {}, search, label = button.ariaLabel || button.textContent.trim(), width = 220, empty = 'Nothing found' }) {
  button.setAttribute('aria-haspopup', 'listbox'); button.ariaExpanded = false
  const show = () => {
    const isle = $('#isle'), box = document.createElement('div'), from = button.getBoundingClientRect(), room = isle.getBoundingClientRect(), id = 'i-menu-list'
    closeMenu(false)
    box.className = 'i-menu'; box.innerHTML = `${search ? `<input type="text" role="combobox" aria-expanded="true" aria-controls="${id}" aria-label="${search}" placeholder="${search}" autocomplete="off" spellcheck="false">` : ''}<div role="listbox" id="${id}" tabindex="-1" aria-label="${label}"></div>`
    isle.append(box)
    const list = $('[role=listbox]', box), input = $('input', box), typer = input || list; let shown = [], at = -1
    const wide = Math.max(width, from.width), below = innerHeight - from.bottom - 20, above = from.top - 20, up = below < 220 && above > below
    box.style.cssText = `width:${wide}px;left:${Math.max(8 - room.left, Math.min(from.left, innerWidth - wide - 16) - room.left)}px;max-height:${Math.min(380, up ? above : below)}px;${up ? `bottom:${room.bottom - from.top + 6}px` : `top:${from.bottom - room.top + 6}px`}`
    const mark = i => { at = i; $$('[role=option]', list).forEach((x, n) => x.toggleAttribute('data-at', n === i)); const x = $$('[role=option]', list)[i]; if (x) { typer.setAttribute('aria-activedescendant', x.id); x.scrollIntoView({ block: 'nearest' }) } else typer.removeAttribute('aria-activedescendant') }
    const fill = () => {
      const q = (input?.value || '').trim().toLowerCase(), chosen = value(); let group
      const rank = x => { const l = String(x.label).toLowerCase(), n = (x.note || '').toLowerCase(); return l === q ? 0 : l.startsWith(q) ? 1 : n.startsWith(q) ? 2 : n.includes(' ' + q) ? 3 : l.includes(q) || n.includes(q) ? 4 : 9 }
      shown = q ? items().map(x => [rank(x), x]).filter(([r]) => r < 9).sort(([a], [b]) => a - b).map(([, x]) => x) : items()
      list.innerHTML = shown.map((x, i) => `${!q && x.group && x.group !== group ? `<h4 role="presentation">${group = x.group}</h4>` : ''}<div role="option" id="i-opt-${i}" data-i="${i}" aria-selected="${x.value === chosen}"${x.off ? ' aria-disabled="true"' : ''}>${x.icon || ''}<b>${x.label}</b>${x.note ? `<span>${x.note}</span>` : ''}${x.side ? `<em class="num">${x.side}</em>` : ''}</div>`).join('') || `<p>${empty}</p>`
      mark(q ? shown.findIndex(x => !x.off) : Math.max(shown.findIndex(x => x.value === chosen), 0))
    }
    const take = i => { const x = shown[i]; if (!x || x.off) return; closeMenu(); pick(x.value) }
    const step = by => { for (let i = at + by; shown[i]; i += by) if (!shown[i].off) return mark(i) }
    if (input) input.oninput = fill
    typer.onkeydown = e => {
      const keys = { ArrowDown: () => step(1), ArrowUp: () => step(-1), Enter: () => take(at), Tab: () => closeMenu(), ...!input && { ' ': () => take(at), Home: () => { at = -1; step(1) }, End: () => { at = shown.length; step(-1) } } }
      if (keys[e.key]) { keys[e.key](); if (e.key !== 'Tab') e.preventDefault() } else if (!input && e.key.length === 1) { const i = shown.findIndex(x => !x.off && x.label.toLowerCase().startsWith(e.key.toLowerCase())); if (i >= 0) mark(i) }
      e.stopPropagation()
    }
    list.onpointermove = e => { const x = e.target.closest('[role=option]'); if (x && +x.dataset.i !== at && !shown[x.dataset.i].off) mark(+x.dataset.i) }
    list.onclick = e => { const x = e.target.closest('[role=option]'); if (x) take(+x.dataset.i) }
    const outside = e => { if (!box.contains(e.target) && !button.contains(e.target)) closeMenu(false) }, gone = () => closeMenu()
    addEventListener('pointerdown', outside, true); addEventListener('resize', gone)
    now = { button, box, stop() { removeEventListener('pointerdown', outside, true); removeEventListener('resize', gone) } }
    button.ariaExpanded = true; fill(); typer.focus({ preventScroll: true })
    if (!calm) box.animate([{ opacity: 0, transform: `translateY(${up ? 6 : -6}px)` }, { opacity: 1, transform: 'none' }], { duration: 180, easing: EASE.enter })
  }
  button.addEventListener('click', e => { e.preventDefault(); now?.button === button ? closeMenu() : show() })
  button.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); show() } })
}

const CHEVRON = '<svg class="i-down" viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4"/></svg>'
export function chooser(label, choices, picked, pick) {
  const b = document.createElement('button'), list = choices.map(c => Array.isArray(c) ? c : [c, c])
  const show = v => { b.innerHTML = `<span>${list.find(c => c[0] === v)[1]}</span>${CHEVRON}`; b.ariaLabel = `${label}: ${list.find(c => c[0] === v)[1]}` }
  b.type = 'button'; b.className = 'i-drop'; show(picked)
  menu(b, { label, width: 150, items: () => list.map(([value, words]) => ({ value, label: words })), value: () => picked, pick: v => { picked = v; show(v); pick(v) } })
  return b
}
