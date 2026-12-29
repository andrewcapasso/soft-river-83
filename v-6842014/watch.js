import { $, $$, STOCKS, mark, store, usd, calm } from './core.js'
import { chart } from './app.js'

const ALL = Object.keys(STOCKS)
export const watching = k => store.get().watch.includes(k)
export const star = k => `<button type="button" class="star" data-star="${k}" aria-pressed="${watching(k)}" aria-label="Watch ${STOCKS[k].name}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.200 12.400 7.200 17.900 7.900 13.900 11.700 14.900 17.200 10 14.500 5.100 17.200 6.100 11.700 2.100 7.900 7.600 7.200z"/></svg></button>`
addEventListener('click', e => {
  const b = e.target.closest?.('[data-star]'); if (!b) return
  const k = b.dataset.star, { watch } = store.get(), on = !watch.includes(k); store.set({ watch: on ? [k, ...watch] : watch.filter(x => x !== k) })
  if (on && !calm) b.firstChild.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.18)', offset: .45 }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' })
})
store.on(() => $$('[data-star]').forEach(b => { const on = String(watching(b.dataset.star)); if (b.ariaPressed !== on) b.ariaPressed = on }))

const FIND = '<svg class="thin" viewBox="0 0 16 16" aria-hidden="true"><path d="M7 2a5 5 0 1 0 0 10A5 5 0 0 0 7 2m3.700 8.700L14 14"/></svg>'
export const html = `<section data-step="watch" tabindex="-1" aria-label="Watchlist">
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="i-trace" gradientUnits="userSpaceOnUse" x2="1000"><stop stop-color="#c9d6e8"/><stop offset=".35" stop-color="#8b95ff"/><stop offset="1" stop-color="#f45cff"/></linearGradient></defs></svg>
  <label class="i-box i-find">${FIND}<input type="text" placeholder="Search" aria-label="Search stocks" autocomplete="off" spellcheck="false"></label><div class="i-box i-main i-list"><ul></ul></div></section>`

export function watchlist(open) {
  const el = $('[data-step=watch]'), find = $('input', el), list = $('ul', el), room = $('.i-list', el); let rows = null
  const head = words => { const h = document.createElement('li'); h.className = 'i-head'; h.textContent = words; return h }, heads = [head('Watching'), head('All stocks')], none = head('Not one of the sample stocks')
  function make() {
    if (rows) return
    rows = Object.fromEntries(ALL.map(k => { const { name, price, day } = STOCKS[k], li = document.createElement('li'); li.dataset.k = k; li.innerHTML = `<button type="button" class="i-stock" aria-label="${name}, ${usd(price)}, ${day < 0 ? 'down' : 'up'} ${Math.abs(day).toFixed(2)}% today">${mark(k)}<span><b>${name}</b><small>${k}</small></span>${chart(k)}<span class="num"><b>${usd(price)}</b><small class="${day < 0 ? 'fell' : 'rose'}">${day < 0 ? '−' : '+'}${Math.abs(day).toFixed(2)}%</small></span></button>${star(k)}`; return [k, li] }))
  }

  function sort() {
    make(); const { watch } = store.get(), q = find.value.trim().toLowerCase()
    if (q) { const rank = k => { const n = STOCKS[k].name.toLowerCase(), t = k.toLowerCase(); return t === q ? 0 : t.startsWith(q) || n.startsWith(q) ? 1 : n.includes(q) ? 2 : STOCKS[k].sector.toLowerCase().startsWith(q) ? 3 : 9 }, hits = ALL.filter(k => rank(k) < 9).sort((a, b) => rank(a) - rank(b)); list.replaceChildren(...hits.length ? hits.map(k => rows[k]) : [none]) }
    else list.replaceChildren(...watch.length ? [heads[0], ...watch.map(k => rows[k])] : [], heads[1], ...ALL.filter(k => !watch.includes(k)).map(k => rows[k]))
    room.scrollTop = 0
  }
  find.oninput = sort
  list.onclick = e => { const b = e.target.closest('.i-stock'); if (b) open(b.parentNode.dataset.k) }
  el.addEventListener('keydown', e => {
    const all = $$('.i-stock', list), at = all.indexOf(e.target.closest('li')?.firstChild), by = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (e.key === 'Enter' && e.target === find && all[0] && find.value.trim()) { e.preventDefault(); open(all[0].parentNode.dataset.k) }
    if (by) { e.preventDefault(); (all[at + by] || (by < 0 ? find : null))?.focus({ preventScroll: false }) }
  })
  ;(window.requestIdleCallback || setTimeout)(make)
  return { ready() { find.value = ''; sort() }, focus: () => find, escape() { if (!find.value) return false; find.value = ''; sort(); return true } }
}
