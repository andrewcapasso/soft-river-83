import { $, $$, EASE, LIMIT, go, move, register, rise, route, store, swap, usd, wait } from './core.js'
import { going, send } from './lands.js'
const SMALLEST = 1
const BANK = '<svg class="bank" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0 20 5v2H0V5zM1 8.2h2.6v7.6H1zM6.1 8.2h2.6v7.6H6.1zM11.3 8.2h2.6v7.6h-2.6zM16.4 8.2H19v7.6h-2.6zM0 17h20v3H0z"/></svg>'
const FLOWER = '<img src="art/silhouette-02.svg" alt="">'
const cents = n => Math.floor(n * 100 + 1e-6) / 100, coins = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const most = () => Math.min(LIMIT, cents(store.get().usdc)), valid = () => amount >= least() && amount <= most()
const least = () => Math.max(.01, cents(SMALLEST - store.get().cash))
const to = path => { if (location.hash !== '#/' + path) go(path) }

let amount = 0, view, appPlace = 'balance', armed = false

function pick(place) {
  const { account, usdc } = store.get()
  return account !== 'open' ? 'locked' : cents(usdc) < least() ? 'empty' : place.startsWith('review') && valid() ? 'review' : 'amount'
}

const el = register('transfer', {
  html: `
  <header>
    <button class="back"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M14 8H2m5-5L2 8l5 5"/></svg>Back</button>
    <button class="close" aria-label="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg></button>
  </header>
  <div class="page wallet">
    <h1 tabindex="-1"></h1>
    <div class="holder"><div class="tile"></div><div class="pocket"></div><h2></h2><p class="num"></p></div>
    <div class="foot"><button class="main"></button><button class="quiet">I’ll do it later</button></div>
  </div>
  <form class="page money" novalidate>
    <h1 tabindex="-1"></h1>
    <div class="stage">
      <div class="paper"></div>
      <div class="end from"><span class="tile">${FLOWER}</span><p><small>From</small>Petal Wallet</p><b class="out num"></b></div>
      <div class="ask">
        <label for="dollars">Transfer</label>
        <div class="dollars"><span>$</span><span class="grow"><i></i><input id="dollars" inputmode="decimal" autocomplete="off" aria-describedby="balance"></span><span class="unit">USD</span></div>
        <div class="line"><p id="balance" class="num" role="status"></p><button type="button" class="max">Max</button></div>
      </div>
      <div class="terms">
        <svg viewBox="0 0 11 11" aria-hidden="true"><path d="M5.5.5v10M1 6l4.5 4.5L10 6"/></svg>
        <dl><div><dt>Rate</dt><dd class="num">1 USDC = $1.00 <em>Simulated</em></dd></div><div><dt>Fee</dt><dd class="num">$0.00</dd></div></dl>
      </div>
      <div class="end to"><span class="tile">${BANK}</span><p><small>To</small>Petal Brokerage</p><b class="in num"></b></div>
    </div>
    <div class="foot"><button class="main"></button></div>
  </form>`,

  mount(el) {
    el.classList.add('sheet')
    const input = $('#dollars', el)
    $('.back', el).onclick = back; $('.close', el).onclick = close; $('.wallet .quiet', el).onclick = close
    $('.wallet .main', el).onclick = () => view === 'empty' ? addUsdc() : to('kyc')
    $('.max', el).onclick = () => { setAmount(most()); input.focus() }
    input.oninput = () => {
      const [whole, ...rest] = input.value.replace(/[^\d.]/g, '').split('.')
      const text = whole.replace(/^0+(?=\d)/, '').slice(0, 7) + (rest.length ? '.' + rest.join('').slice(0, 2) : '')
      setAmount(+text || 0, text)
    }
    $('.money', el).onsubmit = e => {
      e.preventDefault()
      if (!valid()) return
      if (view === 'amount') to('transfer/review/' + amount)
      else if (armed) { armed = false; send(amount); swap('app/balance') }
    }
    addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented && route().name === 'transfer') back() })
    addEventListener('arrived', ({ detail: d }) => { if (d.name === 'app') appPlace = d.place || 'balance'; if (d.name === 'transfer' && d.from !== 'transfer' && view) $('.page:not([hidden]) h1', el).focus({ preventScroll: true }) })

    store.on(() => {
      if (!view || route().name !== 'transfer') return
      setAmount(view === 'empty' || view === 'locked' ? most() : amount)
      const next = pick(route().place); if (next !== view || next === 'locked') show(next)
    })
  },

  enter(place, { from }) {
    if (going()) { view = el.dataset.view = ''; return swap('app/balance') }
    const fresh = from !== 'transfer'
    if (fresh) el.removeAttribute('style')
    const asked = +place.split('/')[1]
    if (asked > 0) amount = Math.min(cents(asked), most())
    else if (fresh || !valid()) amount = most()
    setAmount(amount)
    show(pick(place), fresh)

    if (from === 'kyc') return Promise.all([move(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 250, easing: EASE.soft }), rise($$('.page:not([hidden]) > *', el), { delay: 250 })])
    if (fresh) return move(el, [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 600 })
  },

  leave() {
    if (!view) return
    return move(el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(16px)' }], { duration: 300, easing: EASE.soft })
  },
})

function setAmount(n, text = n % 1 ? n.toFixed(2) : `${n}`) {
  amount = n
  $('#dollars').value = $('.grow i', el).textContent = text
  if (!text) $('.grow i', el).textContent = '0'
  $('#dollars').placeholder = '0'
  const { usdc } = store.get(), over = n > most(), small = n > 0 && n < least()
  $('#balance').textContent = small ? `Orders start at $${SMALLEST}` : !over && !(n === LIMIT && usdc > LIMIT) ? `Balance: ${coins(usdc)} USDC` : usdc > LIMIT ? `Up to ${usd(LIMIT)} at a time` : `You have ${coins(usdc)} USDC`
  $('#balance').classList.toggle('over', over || small)
  $('.out', el).textContent = `−${coins(n)} USDC`; $('.in', el).textContent = `+${usd(n)}`
  $('.money .main', el).disabled = !valid()
}

function show(next, fresh) {
  const last = view, { account, kyc, usdc } = store.get(), money = next === 'amount' || next === 'review'
  view = el.dataset.view = next
  $('.wallet', el).hidden = money; $('.money', el).hidden = !money
  const page = $(money ? '.money' : '.wallet', el), title = $('h1', page)
  const [h, button, tile, name, note] = {
    amount: ['Select amount to transfer to your brokerage account', 'Review'],
    review: ['Review your transfer', 'Transfer'],
    empty: ['Fund your brokerage account with USDC to start trading', 'Add USDC', FLOWER, 'Petal Wallet', `${coins(cents(usdc))} USDC`],
    locked: account === 'opening'
      ? ['Your brokerage account is opening', 'See progress', BANK, 'Petal Brokerage', 'Opening']
      : ['Open your brokerage account to start trading', kyc ? 'Continue ID check' : 'Verify your identity', BANK, 'Petal Brokerage', 'Not open yet'],
  }[next]
  title.textContent = h; $('.main', page).textContent = button
  if (!money) { $('.wallet .tile', el).innerHTML = tile; $('h2', el).textContent = name; $('.holder p', el).textContent = note }
  armed = false; if (next === 'review') wait(.3).then(() => armed = view === 'review')
  if (fresh || last === next) return
  move(title, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 500 })
  if (!money) rise($$('.holder, .foot', page), { y: 14 })
  next === 'amount' ? $('#dollars').focus({ preventScroll: true }) : title.focus({ preventScroll: true })
}

function close() { to('app/' + appPlace) }
function back() { view === 'review' ? to('transfer/amount') : close() }
function addUsdc() {
  if (route().name !== 'transfer') return
  addEventListener('arrived', ({ detail }) => { if (detail.name === 'app') dispatchEvent(new CustomEvent('island', { detail: 'receive' })) }, { once: true })
  go('app/crypto')
}
