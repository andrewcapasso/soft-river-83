import { $, go, store, start } from './core.js'
import { SAMPLE_YEAR } from './charts.js'
for (const f of ['app', 'signin', 'claim', 'kyc', 'lands', 'transfer', 'island']) await import(`./${f}.js`).catch(e => console.error(f, e))
const BLANK = new URLSearchParams(location.search).has('blank')

const jumps = {
  'Start over': () => { store.reset(); go('signin') },
  'Claim wallet': () => { store.reset(); go('claim') },
  'Just looking around': () => { store.reset({ wallet: true }); go('app/invest') },
  'ID check': () => { store.reset({ wallet: true }); go('kyc') },
  'Verified card': () => { store.reset({ wallet: true, kyc: 8, verified: BLANK }); go('kyc/verdict') },
  'Agreements': () => { store.reset({ wallet: true, kyc: 8, verified: true }); go('kyc/terms') },
  'Account approved': () => { store.reset({ wallet: true, kyc: 9, verified: true, account: 'open' }); go('kyc/opening') },
  'Account open, no money': () => { store.reset({ wallet: true, kyc: 9, verified: true, account: 'open' }); go('app/balance') },
  'USDC lands': () => { store.reset({ wallet: true, kyc: 9, verified: true, account: 'open', deposit: { at: Date.now() } }); go('app/balance') },
  'Money lands': () => { store.reset({ wallet: true, kyc: 9, verified: true, account: 'open', usdc: 20 }); go('bloom/20') },
  'One year in': () => { store.reset(SAMPLE_YEAR); go('app/balance') },
  'Ready to trade': () => { store.reset({ wallet: true, kyc: 9, verified: true, account: 'open', cash: 20 }); go('app/invest') },
}
document.body.insertAdjacentHTML('beforeend', `<div id="demo"><button aria-expanded="false">Demo, made-up money</button><div hidden>${Object.keys(jumps).map(j => `<button>${j}</button>`).join('')}</div></div>`)
const [menu, list] = $('#demo').children, open = on => { list.hidden = !on; menu.ariaExpanded = on }
menu.onclick = () => open(list.hidden)
list.onclick = e => { const j = jumps[e.target.textContent]; if (j) { open(false); j() } }
addEventListener('keydown', e => { if (e.key === 'Escape' && !list.hidden) { open(false); menu.focus(); e.stopImmediatePropagation() } }, true)
addEventListener('pointerdown', e => { if (!e.target.closest('#demo')) open(false) })
start()
