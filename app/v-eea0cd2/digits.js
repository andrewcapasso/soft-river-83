import { $, calm, EASE } from './core.js'

export const commas = v => { const [whole, part] = String(v).split('.'); return whole.replace(/\B(?=(\d{3})+$)/g, ',') + (part === undefined ? '' : '.' + part) }
export const digits = (x, places, most) => x.value = x.value.replace(/[^\d.]/g, '').replace(places ? new RegExp(`^(\\d*\\.?\\d{0,${places}}).*$`) : /\..*$/, places ? '$1' : '').slice(0, most)
export function typing(x, places, put) {
  const before = x.value.slice(0, x.selectionStart).replace(/[^\d.]/g, '').length; digits(x, places, 10); const v = x.value; put(v)
  if (document.activeElement === x) { let i = 0; for (let n = 0; i < x.value.length && n < Math.min(before, v.length); i++) if (x.value[i] !== ',') n++; x.setSelectionRange(i, i) }
}
export function ticker(label) {
  const x = $('input', label), says = $('s', label), em = $('em', label); let digit = [], shows = null, after = 0
  return {
    show(live) {
      x.style.width = Math.max(1, x.value.length) + 'ch'
      if (label.clientWidth) for (let i = 0; i < 4; i++) { label.dataset.fit = i; if (label.scrollWidth <= label.clientWidth) break }
      const next = x.value; if (next === shows) return
      live = live && !calm && shows !== null && says.clientWidth + x.clientWidth > 0
      const was = new Map(live ? digit.map((k, i) => [k, { x: says.children[i].offsetLeft, c: says.children[i].textContent }]) : []), slow = { duration: 260, easing: EASE.enter }
      let d = 0, c = 0; digit = [...next].map(q => q === ',' ? 'c' + c++ : q === '.' ? q : 'd' + d++); shows = next
      says.innerHTML = [...next].map(q => `<span>${q}</span>`).join('')
      if (live) {
        digit.forEach((k, i) => {
          const e = says.children[i], old = was.get(k), same = old?.c === e.textContent; was.delete(k)
          if (!same) e.animate([{ transform: 'translateY(55%)', opacity: 0 }, { transform: 'none', opacity: 1 }], slow)
          else if (Math.abs(old.x - e.offsetLeft) > .5) e.animate([{ transform: `translateX(${old.x - e.offsetLeft}px)` }, { transform: 'none' }], slow)
        })
        for (const { x, c } of was.values()) { const gone = document.createElement('u'); gone.textContent = c; gone.style.left = x + 'px'; says.append(gone); gone.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(45%)', opacity: 0 }], { duration: 160, easing: 'ease-out' }).finished.then(() => gone.remove(), () => {}) }
        if (Math.abs(after - em.offsetLeft) > .5) em.animate([{ transform: `translateX(${after - em.offsetLeft}px)` }, { transform: 'none' }], slow)
      }
      after = em.offsetLeft
    },
  }
}
