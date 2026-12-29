import { $, $$, store, usd, cents, go } from './core.js'
import { menu } from './menu.js'
import { ticker, typing, commas } from './digits.js'
import { BANKS, PEOPLE, limits, going, start, progress } from './moves.js'

const solid = (d, box = 48) => `<svg viewBox="0 0 ${box} ${box}" aria-hidden="true"><path d="${d}"/></svg>`
const BANK = solid('M47.896 11.967v6.017h-2.888v23.998a3.004 3.004 0 0 1 3.002 3.004V48H-.01v-3.014a3.004 3.004 0 0 1 3.004-3.004h.017V17.984a6 6 0 0 1 6 6v17.998h5.998V17.984a6 6 0 0 1 6 6v17.998h6V23.984a6 6 0 0 1 5.962-6 9.02 9.02 0 0 1-8.999-8.548l-.012-.464a9.012 9.012 0 0 1-9.012 9.012H.023v-6.017L23.96 0zM33.01 17.984v23.998h5.998V23.984a6 6 0 0 1 5.96-6z')
const WALLET = solid('M45.151 12.021a2.887 2.887 0 0 1 2.887 2.885v30.207A2.887 2.887 0 0 1 45.151 48H23.536A23.574 23.574 0 0 1-.039 24.426V12.021zM37.541 25.412a4.518 4.518 0 1 0 0 9.035 4.518 4.518 0 0 0 0-9.035M33.021 0a3.007 3.007 0 0 1 3.006 3.007v6.012H.003A9.018 9.018 0 0 1 9.021 0z')
const PETAL = solid('M132.517 163.319C205.289 141.399 256 75.835 256 0H140.91a141.2 141.2 0 0 0-100.05 41.584A140.36 140.36 0 0 0 0 140.579V256h34.699v-23.88c0-25.586 15.801-44.09 38.497-50.916z', 256)
const SWAP = '<svg class="thin" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.500 13V2m0 0L2 4.500M4.500 2 7 4.500M11.500 3v11m0 0 2.500-2.500M11.500 14 9 11.500"/></svg>', DOWN = '<svg class="i-down" viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4"/></svg>', TICK = '<svg class="thin" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.5 3.500 3.500L13 4.500"/></svg>'
const much = label => `<label class="i-much" data-sum><i data-digit>$</i><span class="i-num num" data-digit><input inputmode="decimal" autocomplete="off" placeholder="0" aria-label="${label}"><s aria-hidden="true"></s></span><em></em></label>`
const who = (icon, what, name = '') => `<u>${icon}</u><span><small>${what}</small><b>${name}</b></span>`, rows = (list, live) => `<div class="i-box i-rows i-main"${live ? ' role="status"' : ''}>${list.map(x => `<p><span>${x}</span><span class="num"></span></p>`).join('')}</div>`
const status = (step, label, n) => `<section class="i-status" data-step="${step}" tabindex="-1" aria-label="${label}"><h2 class="num"><span></span><small></small></h2>${rows(Array(n).fill(''), true)}</section>`
const gate = step => `<section class="i-gate" data-step="${step}" tabindex="-1"><h2></h2><button class="bright i-go"></button></section>`
export const segs = [['deposit', [['usdc', 'Add USDC'], ['bank', 'From your bank']]], ['transfer', [['move', 'Transfer'], ['send', 'Send']]]].map(([tool, list]) => `<div class="i-seg" data-for="${tool}" role="group" aria-label="${tool === 'deposit' ? 'Where from' : 'Transfer or send'}">${list.map(([v, words]) => `<button data-side="${v}">${words}</button>`).join('')}</div>`).join('')
export const html = `
  <form data-step="bank" aria-label="Deposit from your bank"><button type="button" class="i-box i-who" id="i-bank">${who(BANK, 'From')}${DOWN}</button>
    <div class="i-box i-main i-ask"><small>Deposit</small>${much('Dollars to deposit')}<small class="i-hint num" role="status"></small></div><div class="i-box i-who">${who(PETAL, 'To', 'Petal Brokerage')}</div><button class="bright i-go">Deposit</button></form>
  <form data-step="move" aria-label="Transfer"><div class="i-ends"><div class="i-box i-main i-ask"><small>From</small>${much('Amount to transfer')}<small class="i-hint num" role="status"></small></div><div class="i-box i-ask"><small>To</small><p class="i-to num"></p></div>
    <div class="i-acct"><b>Petal Wallet</b><small class="num"></small></div><div class="i-acct"><b>Petal Brokerage</b><small class="num"></small></div><button type="button" class="i-max" data-max>Max</button><button type="button" id="i-flip" aria-label="Swap direction">${SWAP}</button></div><button class="bright i-go">Review</button></form>
  <form data-step="send" aria-label="Send"><div class="i-box i-who">${who(WALLET, 'From', 'Petal Wallet')}<em class="num"></em></div>
    <div class="i-box i-main i-ask"><small>Send <mark>Pretend</mark></small>${much('USDC to send')}<small class="i-hint num" role="status"></small><button type="button" class="i-max" data-max>Max</button></div><button type="button" class="i-box i-who" id="i-whom">${who(WALLET, 'To')}${DOWN}</button><button class="bright i-go">Review</button></form>
  <section data-step="check" tabindex="-1" aria-labelledby="i-checks"><div id="i-checks"><h2 data-sum><span data-digit>$</span><span class="num" data-digit></span></h2><small></small></div>${rows(['From', 'To', 'Rate', 'Network', 'Fee', 'Left after'])}<div class="i-pair"><button class="i-cancel">Cancel</button><button class="bright i-go"></button></div></section>
  ${status('money', 'Your transfer', 3)}${status('paying', 'Your deposit', 2)}${status('sending', 'Your pretend send', 1)}${gate('gate-d')}${gate('gate-t')}`
export const OF = { receive: 'deposit', bank: 'deposit', paying: 'deposit', 'gate-d': 'deposit', move: 'transfer', send: 'transfer', check: 'transfer', money: 'transfer', sending: 'transfer', 'gate-t': 'transfer' }
export const WATCH = { money: 'out', paying: 'bank', sending: 'send' }, TAG = { usdc: 'USDC', cash: 'Simulated dollars', bank: 'Simulated dollars', wallet: 'USDC', sale: 'Simulated dollars' }

export function tools(pad) {
  const S = Object.fromEntries(Object.keys(OF).map(k => [k, $(`#i-flow [data-step="${k}"]`)])), side = { deposit: '', transfer: 'move' }, tick = Object.fromEntries(['bank', 'move', 'send'].map(k => [k, ticker($('.i-much', S[k]))]))
  const text = (x, t) => { if (x.textContent !== t) x.textContent = t }, kind = { bank: () => 'bank', send: () => 'send', move: () => flip ? 'back' : 'out' }, need = () => store.get().account !== 'open'
  let flip = false, want = false, bank = 0, to = null, asks = null, seen = {}, from = 'usdc'
  const wallet = () => `${store.get().usdc.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDC`, poor = () => { const { least, most } = limits('out'); return most < least && store.get().cash < 1 }

  function step(tool) {
    if (tool === 'deposit') return (side.deposit || (need() ? 'usdc' : 'bank')) === 'usdc' ? 'receive' : going('bank') ? 'paying' : need() ? 'gate-d' : 'bank'
    return side.transfer === 'send' ? going('send') ? 'sending' : store.get().usdc < 1 ? 'gate-t' : 'send' : going('out') ? 'money' : need() || poor() ? 'gate-t' : 'move'
  }

  function ready(at, fresh) {
    const { typed } = pad
    if (at === 'move') { if (want && limits('back').most >= limits('back').least) flip = true; else if (fresh || limits(kind.move()).most < limits(kind.move()).least) flip = limits('out').most < limits('out').least; if (!typed || fresh && pad.sum > limits(kind.move()).most) pad.sum = short(limits(kind.move()).most); want = false }
    else if (!typed) pad.sum = ''
  }
  const short = n => n % 1 ? n.toFixed(2) : String(Math.max(0, n)), amount = () => +pad.sum || 0
  const good = k => { const n = amount(), l = limits(k); return n > 0 && !l.says(n) && (k !== 'send' || to !== null) }

  function render() {
    const s = store.get(), at = pad.at(), n = amount(), live = at in kind
    for (const e of $$('.i-seg')) for (const b of e.children) { const on = (e.dataset.for === 'deposit' ? from : side.transfer) === b.dataset.side; b.ariaPressed = on; if (on) e.style.setProperty('--at', [...e.children].indexOf(b)) }
    for (const k in tick) {
      const e = S[k], label = $('.i-much', e), input = $('input', label), l = limits(kind[k]()), wrong = l.says(n), line = $('.i-hint', e), dry = k === 'move' && !flip && l.most < .01
      if (input.value !== commas(pad.sum)) input.value = commas(pad.sum); label.dataset.sum = commas(pad.sum) || '0'
      text($('em', label), { bank: 'USD', send: 'USDC', move: flip ? 'USD' : 'USDC' }[k]); if (!e.hidden) tick[k].show(at === k)
      text(line, wrong || (l.capped && n === l.most && k !== 'bank' ? `Up to ${usd(l.most)} at a time` : k === 'bank' || k === 'move' && flip ? 'Simulated dollars' : '')); line.classList.toggle('no', !!wrong)
      const b = $('.i-go', e); b.disabled = !dry && !good(kind[k]()); text(b, dry ? 'Add USDC' : { bank: 'Deposit', move: 'Review', send: 'Review' }[k])
    }
    text($('b', S.bank), BANKS[bank][0]); S.bank.children[0].ariaLabel = `From: ${BANKS[bank].join(', ')}`

    $('.i-ends', S.move).classList.toggle('i-flipped', flip); text($('.i-to', S.move), '$' + (commas(pad.sum) || '0')); const [w, d] = $$('.i-acct small', S.move); text(w, wallet()); text(d, usd(s.cash))
    text($('em', S.send.children[0]), wallet()); text($('#i-whom b'), to === null ? 'Choose someone' : PEOPLE[to][0]); $('#i-whom').ariaLabel = `To: ${to === null ? 'choose someone' : PEOPLE[to].join(', ')}`
    if (asks && !asks.done) {
      const { kind: k, amount: a } = asks, [h, small] = $('#i-checks').children, out = k === 'out', back = k === 'back'
      const says = a.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); h.dataset.sum = says; text(h.lastChild, says); const what = out ? 'USDC into dollars' : back ? 'Dollars into USDC' : `USDC to ${PEOPLE[to]?.[0]}<mark>Pretend</mark>`; if (small.innerHTML !== what) small.innerHTML = what
      const now = [out || !back ? 'Petal Wallet' : 'Petal Brokerage', out ? 'Petal Brokerage' : back ? 'Petal Wallet' : PEOPLE[to]?.[1], '1 USDC = $1.00 <mark>Simulated</mark>', 'None', usd(0), back ? usd(cents(s.cash - a)) : `${cents(s.usdc - a).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDC`]
      $$('.i-rows p', S.check).forEach((p, i) => { if (p.lastChild.innerHTML !== now[i]) p.lastChild.innerHTML = now[i]; p.hidden = i === (k === 'send' ? 2 : 3) }); text($('.i-go', S.check), k === 'send' ? 'Send' : 'Transfer'); $('.i-go', S.check).disabled = !!limits(k).says(a)
    }

    for (const k in WATCH) {
      const m = going(WATCH[k]) || pad.at() === k && seen[k]; if (!m) continue
      const { word, part, tag } = progress(m), over = !going(WATCH[k]), names = { out: ['Sending', 'Confirming', 'Converting'], back: ['Converting', 'Sending', 'Confirming'], bank: [`From ${BANKS[m.from || 0][0]}`, 'To Petal Brokerage'], send: [`Pretend send to ${PEOPLE[m.to || 0][0]}`] }[m.kind]; seen[k] = m
      text($('h2 span', S[k]), usd(m.amount)); text($('h2 small', S[k]), TAG[tag])
      $$('p', S[k]).forEach((p, i) => { const is = over || i < part ? 'done' : i === part ? 'now' : 'later'; if (p.className !== is) { p.className = is; p.lastChild.innerHTML = is === 'done' ? TICK : '' } text(p.firstChild, names[i]); if (is === 'now' && names[i] === 'Confirming') text(p.lastChild, word.startsWith('Still') ? word : word.replace(/^\D+/, '')) })
    }

    const { account, kyc } = s, shut = account === 'opening' ? ['Your brokerage account is opening', 'See progress'] : [`Open your brokerage account to ${at === 'gate-d' ? 'deposit dollars' : 'start trading'}`, kyc ? 'Continue ID check' : 'Verify your identity']
    const [td, bd] = shut, [tt, bt] = side.transfer === 'send' ? ['Add USDC before you send any', 'Add USDC'] : need() ? shut : ['Fund your brokerage account with USDC to start trading', 'Add USDC']
    text($('h2', S['gate-d']), td); text($('.i-go', S['gate-d']), bd); text($('h2', S['gate-t']), tt); text($('.i-go', S['gate-t']), bt)
  }

  const show = tool => { const at = step(tool); ready(at, false); from = at === 'receive' ? 'usdc' : 'bank'; pad.show(at) }
  for (const k in kind) {
    const input = $('.i-much input', S[k]); input.oninput = () => { typing(input, 2, v => { pad.type(v); input.value = commas(v) }); pad.redo() }
    S[k].onsubmit = e => {
      e.preventDefault(); if ($('.i-go', S[k]).disabled || !pad.steady()) return
      if (k === 'bank') return pad.run(() => start('bank', amount(), { from: bank }), 'bank')
      if (k === 'move' && !flip && limits('out').most < .01) return api.open('usdc')
      asks = { kind: kind[k](), amount: cents(amount()) }; pad.show('check')
    }
  }
  $('.i-go', S.check).onclick = () => { const a = asks; if (a && !a.done) pad.run(() => a.done = start(a.kind, a.amount, a.kind === 'send' ? { to } : {}), { out: 'cash', back: 'wallet' }[a.kind]) }
  $('.i-cancel', S.check).onclick = () => api.back()
  for (const b of $$('#i-flow [data-max]')) b.onclick = () => { const k = b.closest('form').dataset.step; pad.type(short(limits(kind[k]()).most)); pad.redo(); $('.i-much input', S[k]).focus({ preventScroll: true }) }
  $('#i-flip').onclick = () => { flip = !flip; pad.redo(); $('.i-much input', S.move).focus({ preventScroll: true }) }
  menu($('#i-bank'), { label: 'From', width: 300, value: () => bank, pick: v => { bank = v; pad.redo() }, items: () => BANKS.map(([label, note], value) => ({ value, label, note })) })
  menu($('#i-whom'), { label: 'To', width: 300, value: () => to, pick: v => { to = v; pad.redo() }, items: () => PEOPLE.map(([label, note], value) => ({ value, label, note })) })
  $$('.i-seg').forEach(e => e.onclick = x => { const b = x.target.closest('button'); if (!b) return; side[e.dataset.for] = b.dataset.side; show(e.dataset.for) })
  $('.i-go', S['gate-d']).onclick = () => go('kyc'); $('.i-go', S['gate-t']).onclick = () => side.transfer !== 'send' && need() ? go('kyc') : api.open('usdc')

  const api = {
    render, limits,
    step: (tool, fresh) => { const at = step(tool); ready(at, fresh); from = at === 'receive' ? 'usdc' : 'bank'; return at },

    side(which) { if (which === 'usdc' || which === 'bank') side.deposit = which; if (which === 'move' || which === 'send') side.transfer = which; if (which === 'back') { side.transfer = 'move'; want = true } },
    open(which) { api.side(which); show(which === 'usdc' || which === 'bank' ? 'deposit' : 'transfer') },
    back() { const at = step('transfer'); pad.show(at) },
    still: () => !!asks && (asks.done || !going(asks.kind) && !limits(asks.kind).says(asks.amount)),
    where: step,
    focus: at => at in kind ? $('.i-much input', S[at]) : S[at],
    fill(n, whom = to) { to = whom; pad.type(String(n)); pad.redo() },
    fresh() { flip = want = false; bank = 0; to = asks = null; seen = {}; side.deposit = ''; side.transfer = 'move' },
  }
  return api
}
