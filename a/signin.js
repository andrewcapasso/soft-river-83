import { $, $$, EASE, go, move, register, rise, store, wait } from './core.js'
import { GRADIENTS, BUTTON } from './gradients.js'
import { moving } from './moving.js'
const CODE = '402918'
const to = path => { if (location.hash !== '#/' + path) go(path) }
let panel, glow, showing = 0
let turned = -1000

const el = register('signin', {
  html: `
  <div class="side">
    <form class="step">
      <h1>You don’t have to pick between innovation & integrity.</h1>
      <label class="field">Email<input type="email" required value="rose@example.com" autocomplete="off" data-1p-ignore data-lpignore="true"></label>
      <button class="main"><span>Continue</span></button>
    </form>
    <div class="step" hidden>
      <h1 tabindex="-1">Enter your code</h1>
      <p class="code num" role="img" aria-label="Sample code">${'<b></b>'.repeat(6)}</p>
      <p class="sample">Sample code</p>
      <button class="quiet">Back</button>
    </div>
  </div>
  <div class="panel" aria-hidden="true"><img src="art/petal-logo-white.svg" alt=""><img class="dark" src="art/petal-logo.svg" alt=""></div>`,

  mount(el) {

    const early = () => performance.now() - turned < 500
    $('form', el).onsubmit = e => { e.preventDefault(); if (!early()) to(store.get().wallet ? 'app/invest' : 'signin/code') }
    $('.quiet', el).onclick = () => early() || to('signin')
    panel = moving($('.panel', el), { follow: true, shade: pale => el.classList.toggle('pale', pale) }); glow = moving($('.main', el), { gradient: BUTTON, speed: 1.6, wide: 99 })
    $('.panel', el).onclick = () => show(showing + 1)
    addEventListener('keydown', e => { if (e.key === 'Escape' && location.hash === '#/signin/code') go('signin') })
  },

  enter(place, { from }) {
    const fresh = from !== 'signin'

    if (place && from && fresh) { history.replaceState(null, '', '#/signin'); place = '' }
    if (fresh) { $('form', el).reset(); [el, ...$$('[style]', el)].forEach(x => x.removeAttribute('style')); if (showing) show(0); panel.start(); glow.start() }
    const steps = $$('.step', el), step = steps[place === 'code' ? 1 : 0]
    steps.forEach(x => x.hidden = x !== step)
    if (!fresh) turned = performance.now()
    if (!fresh) $('input, h1[tabindex]', step).focus({ preventScroll: true })
    if (place === 'code') fill()
    return rise(step.children, { gap: 50, y: 16 })
  },

  async leave({ to: next }) {
    if (next === 'claim') {

      el.style.zIndex = 31
      for (const x of ['.side', '.panel img:not(.dark)', '.panel .dark']) move($(x, el), [{}, { opacity: 0 }], { duration: 280, easing: EASE.soft })
      await move($('.panel', el), [{}, { inset: '0px', borderRadius: '0px' }], { duration: 950, easing: EASE.big })
      await move(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 750, delay: 250, easing: EASE.soft })
    } else await move(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: EASE.soft })
    panel.stop(); glow.stop()
  },
})

const show = i => panel.sweep(GRADIENTS[showing = i % GRADIENTS.length])

let run = 0
async function fill() {
  const mine = ++run, here = () => mine === run && location.hash === '#/signin/code', boxes = $$('.code b', el)
  boxes.forEach(b => b.textContent = '')
  await wait(1)
  for (const [i, b] of boxes.entries()) {
    if (!here()) return
    b.textContent = CODE[i]
    move(b, [{ transform: 'translateY(6px)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 300 })
    await wait(.09)
  }
  await wait(.6)
  if (here()) go('claim')
}
