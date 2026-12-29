import { $, $$, register, go, swap, store, move, wait, calm, EASE } from './core.js'
const LEAF = { lo: 'M128.992 118.151H176.385C228.644 118.151 271.008 75.7868 271.008 23.5279L223.615 23.5279C171.356 23.5279 128.992 65.8921 128.992 118.151Z', li: 'M158.718 152.415H186.27C216.652 152.415 241.281 127.786 241.281 97.4045L213.729 97.4045C183.347 97.4045 158.718 122.034 158.718 152.415Z' }
const glow = (id, m, at) => `<radialGradient id="${id}" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="${m}">${['#182F2F', '#3E4BF3', '#E91FFF', '#F7AAFF'].map((c, i) => `<stop offset="${at[i]}" stop-color="${c}"/>`).join('')}</radialGradient>`
const ring = (cls, kinds, fill) => `<g class="${cls}">${kinds.map(l => [0, 1, 2, 3, 4, 5].map(i => `<g transform="rotate(${i * 60} 200 200)"><use href="#leaf-${l}" class="${l}" style="--i:${i}" fill="${fill(l)}"/></g>`).join('')).join('')}</g>`

register('claim', {
  html: `<svg id="garden" viewBox="0 0 1920 1146" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
      ${glow('g-lo', 'translate(128.992 118.151) rotate(-33.675) scale(170.652 85.2488)', [.0967, .4124, .7516, 1])}${glow('g-li', 'translate(158.718 152.415) rotate(-33.675) scale(99.2117 52.5049)', [.0967, .3628, .7136, 1])}
      <path id="leaf-lo" d="${LEAF.lo}"/><path id="leaf-li" d="${LEAF.li}"/></defs>
      <g id="rise">${ring('full', ['lo', 'li'], l => `url(#g-${l})`)}${ring('white', ['lo'], () => '#fff')}</g></svg>
    <div id="welcome"><h1>Welcome to Petal</h1><p>Claim your Petal wallet to start trading stocks with your USDC</p><button id="take">Claim wallet</button></div>
    <p id="spinning" role="status">Spinning up your Petal Wallet</p>
    <div id="wallet"><div id="tile"><svg viewBox="0 0 400 400" aria-hidden="true"><defs><linearGradient id="frost" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".62"/><stop offset=".4" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient></defs><path fill="url(#frost)" stroke="#fff" stroke-opacity=".28" stroke-width="2" d="M158.322 26.1479C181.34 3.12999 218.664 3.12999 241.682 26.1479C256.409 40.8746 261.712 61.4567 257.595 80.4019C269.84 65.3707 289.239 56.6844 309.935 59.0161L309.937 59.02C342.285 62.6647 365.556 91.8462 361.912 124.194C359.58 144.889 346.794 161.868 329.416 170.461C348.802 170.663 367.688 180.414 378.768 198.048L378.767 198.052C396.086 225.615 387.781 262.004 360.218 279.323C342.584 290.403 321.337 290.994 303.783 282.764C315.712 298.047 319.864 318.892 312.986 338.55L312.983 338.552C302.231 369.278 268.603 385.472 237.877 374.72C218.22 367.842 204.51 351.599 200 332.744C195.489 351.599 181.78 367.842 162.123 374.72L162.12 374.719C131.394 385.471 97.7656 369.276 87.0142 338.55C80.1357 318.892 84.2868 298.047 96.2163 282.764C78.6623 290.994 57.416 290.403 39.7817 279.323L39.7808 279.319C12.2182 262 3.91313 225.611 21.2319 198.048C32.3123 180.415 51.1976 170.663 70.5835 170.461C53.205 161.868 40.4204 144.889 38.0884 124.194L38.0913 124.19C34.4469 91.8426 57.7177 62.662 90.0649 59.0171C110.76 56.6854 130.159 65.3698 142.404 80.3999C138.287 61.4553 143.592 40.874 158.318 26.1479H158.322ZM245.744 105.01C244.48 106.561 243.127 108.063 241.682 109.507L201.258 149.931C200.565 150.625 199.44 150.625 198.742 149.931L158.318 109.507C156.873 108.062 155.519 106.561 154.255 105.01C154.68 106.965 155.01 108.96 155.239 110.991L161.639 167.799C161.749 168.774 161.047 169.653 160.07 169.766L103.261 176.167C101.231 176.396 99.2125 176.518 97.2124 176.54C99.0054 177.426 100.771 178.412 102.501 179.5L150.907 209.915C151.737 210.437 151.987 211.534 151.466 212.369L121.051 260.774C119.964 262.504 118.801 264.157 117.571 265.734C119.382 264.885 121.254 264.121 123.182 263.446L177.142 244.565C178.068 244.241 179.082 244.729 179.41 245.657L198.292 299.617C198.966 301.545 199.534 303.485 200 305.429C200.465 303.484 201.035 301.545 201.709 299.617L220.59 245.657C220.914 244.731 221.928 244.243 222.858 244.565L276.818 263.446C278.746 264.12 280.617 264.885 282.427 265.733C281.197 264.157 280.035 262.503 278.949 260.774L248.534 212.368C248.012 211.537 248.262 210.441 249.093 209.915L297.5 179.5C299.23 178.412 300.995 177.426 302.788 176.54C300.788 176.518 298.769 176.396 296.739 176.167L239.93 169.766C238.955 169.656 238.254 168.777 238.361 167.798L244.761 110.991C244.99 108.96 245.319 106.965 245.744 105.01Z"/></svg></div><div id="pocket"></div><div id="named">My Petal Wallet<small>Test network</small></div></div>
    <div id="choice"><button class="bright">Verify your identity</button><button class="later">I’ll look around first</button></div><div class="bar-coat"></div>`,
  mount(el) {
    $('#take').onclick = claim
    $('.bright', el).onclick = () => go('kyc'); $('.later', el).onclick = () => go('app/invest')
  },
  enter(place, { from }) { store.get().wallet ? swap('app/invest') : welcome(from === 'signin' && !calm ? 1150 : 0) },
  async leave({ to }) {
    visit++
    const el = $('#claim'), w = innerWidth, h = innerHeight, side = (w - 350) / 2
    if (to !== 'app') return move(el, [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 760, easing: EASE.big })

    for (const x of ['#wallet', '#choice']) move(x, [{ filter: 'blur(0)', opacity: 1, transform: 'none' }, { filter: 'blur(8px)', opacity: .5, offset: .35 }, { filter: 'blur(14px)', opacity: 0, offset: .8 }, { filter: 'blur(14px)', opacity: 0, transform: `translateY(${h * .3}px) scale(.35)` }], { duration: 820, easing: EASE.resize })
    move('#claim .bar-coat', [{ opacity: 0 }, { opacity: 1 }], { duration: 350, delay: 700, easing: 'ease' })
    await move(el, [{ clipPath: 'inset(0 0 0px 0 round 0px)', easing: EASE.soft }, { clipPath: `inset(${h * .09}px ${w * .025}px 32px ${w * .025}px round 24px)`, offset: .28, easing: EASE.resize },
      { clipPath: `inset(${h - 92}px ${side}px 32px ${side}px round 16px)` }], { duration: 1050 })
  },
})

let visit = 0
const place = (x, y, k) => $('#rise').style.transform = `translate(${x}px, ${y}px) scale(${k}) translate(-200px, -200px)`
function welcome(late = 0) {
  visit++
  const el = $('#claim'); el.classList.remove('night')
  ;[el, ...$$('.full use, #welcome > *, #garden, #wallet, #tile, #pocket, #named, #choice, .bar-coat', el)].forEach(x => { x.getAnimations().filter(a => !(a instanceof CSSAnimation)).forEach(a => a.cancel()); ['opacity', 'transform', 'filter', 'clip-path'].forEach(k => x.style.removeProperty(k)) })
  const r = $('#rise'); r.classList.remove('tiny'); r.style.transition = 'none'; place(960, 1374, 4.5); r.getBoundingClientRect(); r.style.transition = ''
  $('#take').disabled = false; $('#welcome').style.visibility = ''; $('#spinning').style.opacity = 0; $('#choice').style.visibility = 'hidden'

  $$('.full use').forEach((u, n) => move(u, [{ transform: 'scale(0)', easing: 'cubic-bezier(.333,0,.081,1)' }, { transform: 'scale(1.1)', offset: .27, easing: EASE.soft }, { transform: 'scale(.97)', offset: .58, easing: EASE.soft }, { transform: 'scale(1)' }], { duration: 1785, delay: late + 250 + n * 45 }))
  ;[...$('#welcome').children].forEach((x, n) => move(x, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 850, delay: late + 450 + n * 83 }))
}
async function claim() {
  const me = visit, gone = () => me !== visit
  $('#take').disabled = true
  ;[...$('#welcome').children].forEach((x, n) => move(x, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-22px)' }], { duration: 300, delay: n * 40, easing: EASE.soft }))

  $('#claim').classList.add('night'); $('#rise').classList.add('tiny'); place(960, 572, .12)
  await wait(1.05); if (gone()) return; $('#welcome').style.visibility = 'hidden'; $('#spinning').style.opacity = 1
  await wait(2); if (gone()) return; $('#spinning').style.opacity = 0; store.set({ wallet: true })

  move('#garden', [{ opacity: 1 }, { opacity: 0 }], { duration: 220 })
  const k = $('#tile').offsetWidth / 354, y = n => `translateY(${n * k}px)`
  move('#tile', [{ opacity: 0, transform: `${y(0)} scale(.14)`, easing: 'cubic-bezier(.333,0,.081,1)' }, { opacity: 1, transform: `${y(-111)} scale(1.05)`, offset: .3, easing: EASE.soft }, { opacity: 1, transform: `${y(-111)} scale(.98)`, offset: .62, easing: EASE.soft }, { opacity: 1, transform: `${y(-111)} scale(1)` }], { duration: 1100 })
  move('#pocket', [{ opacity: 0, transform: y(420) }, { opacity: .8, transform: y(299) }], { duration: 850, delay: 300 })
  await wait(1.75); if (gone()) return

  move('#tile', [{ opacity: 1, transform: y(-111), easing: 'cubic-bezier(.6,0,.2,1)' }, { opacity: 1, transform: y(9), offset: .5, easing: EASE.soft }, { opacity: 1, transform: y(-3), offset: .76, easing: EASE.soft }, { opacity: 1, transform: 'none' }], { duration: 1050 })
  move('#pocket', [{ opacity: .8, transform: y(299), easing: EASE.enter }, { opacity: 1, transform: y(-3), offset: .5, easing: EASE.soft }, { opacity: 1, transform: y(5), offset: .7, easing: EASE.soft }, { opacity: 1, transform: 'none' }], { duration: 1050 })
  move('#named', [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 620 })
  $('#choice').style.visibility = ''
  move('#choice', [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 950 })
}
