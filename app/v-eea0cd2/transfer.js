import { EASE, move, register, store, swap } from './core.js'

const el = register('transfer', {
  mount(el) { el.classList.add('sheet') },
  enter(place, { from }) {
    const n = +place.split('/')[1] || 0; el.removeAttribute('style'); Object.assign(el.style, { background: '#fff', visibility: from === 'kyc' ? '' : 'hidden' })
    dispatchEvent(new CustomEvent('island', { detail: n > 0 && store.get().account === 'open' ? { open: 'transfer', amount: n } : 'transfer' })); swap('app/balance')
  },
  leave: () => el.style.visibility ? null : move(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: EASE.soft }),
})
