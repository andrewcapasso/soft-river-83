import { $, $$, EASE, calm, go, move, register, rise, store, wait } from './core.js'
import { GRADIENTS, BUTTON } from './gradients.js'
import { moving } from './moving.js'
import { SAMPLE_YEAR } from './charts.js'
const CODE = '402918'
const back = () => document.documentElement.dataset.login === 'year'
const to = path => { if (location.hash !== '#/' + path) go(path) }
let panel, glow, showing = 0
let turned = -1000

const el = register('signin', {
  html: `
  <form class="side"><div class="step">
    <div class="ask">
      <h1>You don’t have to pick between innovation & integrity.</h1>
      <label class="field">Email<input type="email" required value="rose@example.com" autocomplete="off" data-1p-ignore data-lpignore="true"></label>
    </div>
    <div class="code" hidden>
      <h1 tabindex="-1">Enter your code</h1>
      <p class="digits num" role="img" aria-label="Sample code">${'<b></b>'.repeat(6)}</p>
      <p>Sample code</p>
      <button type="button" class="other">Back</button>
    </div>
    <button class="main"><span>Continue</span></button>
  </div></form>
  <div class="panel" aria-hidden="true"><img src="art/petal-logo-white.svg" alt=""><img class="dark" src="art/petal-logo.svg" alt=""></div>`,

  mount(el) {
    const early = () => performance.now() - turned < 500
    $('form', el).onsubmit = e => { e.preventDefault(); if (early()) return; if (!back() && store.get().wallet) return to('app/invest'); if (location.hash !== '#/signin/code') return to('signin/code'); back() ? inside() : to('claim') }
    $('.other', el).onclick = () => early() || to('signin')
    panel = moving($('.panel', el), { follow: true, shade: pale => el.classList.toggle('pale', pale) }); glow = moving($('.main', el), { gradient: BUTTON, speed: 1.6, wide: 99 })
    $('.panel', el).onclick = () => change()
    addEventListener('keydown', e => { if (e.key === 'Escape' && location.hash === '#/signin/code') go('signin') })
  },

  enter(place, { from }) {
    const fresh = from !== 'signin' || entering, code = place === 'code'
    $('.main span', el).textContent = back() ? 'Log in' : 'Continue'; $('input', el).readOnly = back()

    if (code && from && fresh) { history.replaceState(null, '', '#/signin'); return this.enter('', { from }) }
    if (!fresh) return turn(code)
    run++; $('.panel', el).getAnimations().forEach(a => a.cancel())
    $('form', el).reset(); [el, ...$$('[style]', el)].forEach(x => x.removeAttribute('style')); panel.clear(); panel.sweep(GRADIENTS[showing = 0], 0); panel.start(); glow.start(); drift(); entering = false; el.classList.remove('opens')
    $('.ask', el).hidden = code; $('.code', el).hidden = !code
    if (code) fill()
    return rise([...$(code ? '.code' : '.ask', el).children, $('.main', el)], { gap: 50, y: 16 })
  },

  async leave({ to: next }) {
    run++; clearTimeout(drifting)
    if (entering && !calm && panel.lift) {
      $('.panel', el).getAnimations().forEach(a => a.finish()); el.style.background = $('.panel', el).style.background = 'none'; await panel.lift(); glow.stop(); return
    }
    if (next === 'claim') {

      el.style.zIndex = 31
      for (const x of ['.side', '.panel img:not(.dark)', '.panel .dark']) move($(x, el), [{}, { opacity: 0 }], { duration: 280, easing: EASE.soft })
      await move($('.panel', el), [{}, { inset: '0px', borderRadius: '0px' }], { duration: 950, easing: EASE.big })
      await move(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 750, delay: 250, easing: EASE.soft })
    } else await move(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: EASE.soft })
    panel.stop(); glow.stop()
  },
})

let drifting = 0, swept = 0, entering = false
const change = () => { swept = performance.now(); panel.sweep(GRADIENTS[showing = (showing + 1) % GRADIENTS.length]); drift() }
const drift = () => { clearTimeout(drifting); if (!calm) drifting = setTimeout(() => document.hidden ? drift() : change(), 6500) }
async function inside() {
  if (entering) return; entering = true; const mine = ++run; clearTimeout(drifting)
  if (!calm && panel.lift) {
    el.style.zIndex = 31; el.inert = true; el.classList.add('opens')
    await move($('.panel', el), [{}, { inset: '0px', borderRadius: '0px' }], { duration: 850, easing: EASE.big })
  }
  if (mine === run) { store.reset(SAMPLE_YEAR); document.querySelector('#app').offsetHeight; go('app/balance') }
}
addEventListener('arrived', ({ detail: d }) => { if (d.name === 'signin' && d.from && d.from !== 'signin') $('.main', el).focus({ preventScroll: true }) })

let run = 0
async function turn(code) {
  const [out, into] = $$('.ask, .code', el)[code ? 'slice' : 'reverse'](), mine = ++run
  if (into.hidden) {
    turned = performance.now(); if (code && turned - swept > 2500) change(); if (code) $$('.digits b', el).forEach(b => b.textContent = '')
    if (!calm) await out.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${code ? -18 : 18}px)` }], { duration: 150, easing: 'ease-in' }).finished
    if (mine !== run) return
    out.hidden = true; into.hidden = false; if (!calm) into.animate([{ opacity: 0, transform: `translateY(${code ? 26 : -26}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE.enter })
    $(code ? 'h1' : 'input', into).focus({ preventScroll: true })
  }
  if (code) fill()
}
async function fill() {
  const mine = ++run, here = () => mine === run && location.hash === '#/signin/code', boxes = $$('.digits b', el)
  boxes.forEach(b => b.textContent = '')
  await wait(.7)
  for (const [i, b] of boxes.entries()) {
    if (!here()) return
    b.textContent = CODE[i]
    if (!calm) b.animate([{ opacity: 0, transform: 'translateY(45%)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE.enter })
    await wait(.09)
  }
  await wait(.6)
  if (here()) back() ? inside() : go('claim')
}
