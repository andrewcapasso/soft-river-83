import { $, $$, swap, store, start, register, rise } from './core.js'
store.reset()
await import('./signin.js'); await import('./claim.js'); await import('./kyc.js')
const again = () => { store.reset(); swap('signin') }
register('app', { enter: again })
register('transfer', {
  html: '<div><p>Your identity was verified</p><h1 tabindex="-1">Your brokerage account is ready!</h1><button class="main">See it again</button></div>',
  mount(el) { $('button', el).onclick = again },
  enter() { const el = $('#transfer'); el.style.opacity = 1; return rise($('div', el).children, { gap: 80 }) },
})
let signed = false
function fill() {
  signed = false
  $('#kyc .card').hidden = false; $('#kyc .sample').hidden = $('#kyc .remove').hidden = true
  for (const n of ['certify', 'partners', 'agree']) $(`#kyc [name=${n}]`).checked = true
  $$('#kyc .birth input').forEach(x => x.readOnly = true)
}
fill(); addEventListener('fresh', () => setTimeout(fill))
addEventListener('arrived', ({ detail: d }) => { if (d.name === 'kyc' && d.place === 'tax' && !signed) { signed = true; $('#kyc .sampled').click() } })
start()
