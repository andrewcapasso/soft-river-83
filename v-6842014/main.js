import { $, go, out, store, start, STOCKS } from './core.js'
import { SAMPLE_YEAR } from './charts.js'
import { year, opens } from './market.js'
for (const f of ['app', 'signin', 'claim', 'kyc', 'lands', 'transfer', 'island']) await import(`./${f}.js`).catch(e => console.error(f, e))
const BLANK = new URLSearchParams(location.search).has('blank')

const jumps = {
  'Start over': () => { delete document.documentElement.dataset.login; store.reset(); go('signin') },
  'Log in, one year in': () => { document.documentElement.dataset.login = 'year'; out() },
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
const OWNED = [['AAPL', 1.2, 61], ['NVDA', 1.3, 44], ['AMZN', .7, 20]].map(([symbol, shares, ago], i) => { const { t, c } = year(symbol).at(-1 - ago), price = Math.round(c * 100) / 100; return { id: 'own-' + i, symbol, shares, price, dollars: Math.round(shares * price * 100) / 100, state: 'filled', at: +t + 6 * 36e5 } })
const day = (more, orders = []) => ({ wallet: true, kyc: 9, verified: true, account: 'open', cash: 300, usdc: 120, days: 90, holdings: { AAPL: 1.2, NVDA: 1.3, AMZN: .7 }, ...more, orders: [...OWNED, ...orders] })
const NVDA = STOCKS.NVDA.price, SOLD = 270
const scenes = {
  'Half of it': ['half', () => day({ next: 'half' })],
  'Market’s closed': ['closed', () => day({ shut: opens() })],
  'Stock’s paused': ['paused', () => day({ paused: { symbol: 'AAPL', until: Date.now() + 3e5 } })],
  'Turned down': ['refused', () => day({}, [{ id: 'sale', symbol: 'AAPL', side: 'sell', shares: 1, dollars: 360, type: 'limit', limit: 360, rests: true, until: 'GTC', state: 'waiting', at: Date.now() - 6e5 }])],
  'Connection drops': ['lost', () => day({ next: 'lost' })],
  'Dollars to USDC': ['settle', () => day({}, [{ ...OWNED[1], id: 'more', shares: SOLD / NVDA, dollars: Math.round(SOLD / NVDA * OWNED[1].price * 100) / 100 }, { id: 'sold', symbol: 'NVDA', side: 'sell', shares: SOLD / NVDA, price: NVDA, dollars: SOLD, state: 'filled', at: Date.now(), filledAt: Date.now() }])],
  'To a new wallet': ['first', () => day()],
  'Sent home': ['sent', () => day()],
}
for (const name in scenes) jumps[name] = () => { const [kind, state] = scenes[name]; store.reset(state()); go('app/balance'); dispatchEvent(new CustomEvent('play', { detail: kind })) }
const items = list => list.map(j => `<button>${j}</button>`).join('')
document.body.insertAdjacentHTML('beforeend', `<div id="rehearsal"><button aria-expanded="false">Rehearsal, test money</button><div hidden>${items(Object.keys(jumps).filter(j => !(j in scenes)))}<div role="group" aria-label="How it ends">${items(Object.keys(scenes))}</div></div></div>`)
const [menu, list] = $('#rehearsal').children, open = on => { list.hidden = !on; menu.ariaExpanded = on }
menu.onclick = () => open(list.hidden)
list.onclick = e => { const j = jumps[e.target.textContent]; if (j) { open(false); j() } }
addEventListener('keydown', e => { if (e.key === 'Escape' && !list.hidden) { open(false); menu.focus(); e.stopImmediatePropagation() } }, true)
addEventListener('pointerdown', e => { if (!e.target.closest('#rehearsal')) open(false) })
start()
