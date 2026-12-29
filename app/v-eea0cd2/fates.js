import { STOCKS, usd, few, shares, against } from './core.js'
import { opens, dayWord } from './market.js'
import { colorOf } from './charts.js'
import { PEOPLE } from './moves.js'

const PLACE = { cash: ['#ffdb01', 'Dollars'], usdc: ['#f7aaff', 'Petal Wallet'], own: ['#ffffff'] }
const flat = n => usd(n).replace('.00', ''), join = list => list.length > 2 ? 'stocks' : list.map(k => STOCKS[k].name).join(' and ')
const near = t => ['today', 'tomorrow'].includes(dayWord(t)), when = t => near(t) ? '9:30' : dayWord(t), them = (x, one, many) => x.selling && few(x.count) !== '1' ? many : one, what = x => x.selling ? shares(x.count) : flat(x.n)
const other = x => { const one = x.selling ? 'buy' : 'sale'; return x.others > 1 ? `${x.others} ${one}s` : `the ${one}` }

export const FATES = {
  half: { head: x => `You got ${flat(x.did)} of it`, sub: () => 'The rest is still looking for a seller.', rest: () => 'Still looking', held: true, soft: () => ['Stop there', 'back'], main: () => ['Keep going', 'more'] },
  closed: { to: 0, head: x => near(x.due) ? 'The market opens at 9:30' : `The market opens ${dayWord(x.due)} at 9:30`, sub: x => `Your ${what(x)} ${them(x, 'waits', 'wait')} until then.`, rest: x => x.selling ? 'Waiting' : 'Set aside', held: true, soft: () => ['Cancel order', 'back'], main: x => [`Wait for ${when(x.due)}`, 'keep'] },
  paused: { to: 0, head: x => `${x.name} is paused`, sub: () => 'Nobody can buy or sell it right now. Your order waits.', rest: x => x.selling ? 'Waiting' : 'Set aside', held: true, soft: () => ['Cancel order', 'back'], main: () => ['Wait', 'keep'] },
  refused: { slip: .34, head: () => 'It didn’t go through', sub: x => `You’re already ${x.selling ? 'buying' : 'selling'} ${x.name}. You can’t do both at once.`, rest: () => 'Never left', soft: () => ['Leave it', 'none'], main: x => [`Cancel ${other(x)}`, 'again'] },
  lost: { to: .22, lost: true, head: () => 'We lost the connection', sub: () => 'Finding out if it went through. No need to press again.', rest: () => 'Checking' },
  through: { to: 1, head: () => 'It went through', sub: x => x.selling ? `You sold ${shares(x.count)} of ${x.name}.` : `You own ${usd(x.n)} more ${x.name}.` },
  settle: { tag: 'Simulated', head: x => x.did ? `${flat(x.did)} is out` : `It can leave ${dayWord(x.due)}`, sub: x => `You sold ${join(x.sold.stocks)}${x.sold.at ? ' ' + day(x.sold.at) : ''}, so ${flat(x.left)} can’t leave until ${dayWord(x.due)}.`, rest: x => capital(dayWord(x.due)), held: true, soft: () => ['Leave it here', 'back'], main: x => [`Send it ${dayWord(x.due)}`, 'keep'] },
  first: { to: 0, tag: 'Pretend', head: () => 'First time to this wallet', sub: () => 'We wait a day, so nobody can empty your account in a hurry.', rest: x => `Leaves ${dayWord(x.due)}`, held: true, soft: () => ['Cancel', 'back'], main: () => ['Wait a day', 'keep'] },
  sent: { to: 1, tag: 'Pretend', head: x => `${x.who.split(' ')[0]} has it`, sub: x => x.address, main: () => ['Done', 'none'] },
}
const capital = s => s[0].toUpperCase() + s.slice(1), day = t => { const d = dayWord(t); return ['today', 'yesterday'].includes(d) ? d : `on ${d}` }

export function ending(s, o, kind = o.kind ? o.why || (o.kind === 'send' ? 'sent' : '') : o.state === 'refused' ? 'refused' : o.why || '') {
  const order = !o.kind, selling = o.side === 'sell', n = order ? o.dollars : o.n ?? o.amount, f = FATES[kind] || {}, did = f.to === 1 ? n : order ? kind === 'half' ? o.got.dollars : 0 : o.did || 0, person = o.kind === 'send' && PEOPLE[o.to]
  const from = order ? selling ? o.symbol : 'cash' : o.kind === 'back' ? 'cash' : 'usdc', to = order ? selling ? 'cash' : o.symbol : o.kind === 'back' ? 'usdc' : 'own', color = k => PLACE[k]?.[0] || colorOf(s, k)
  const x = { ...o, n, did, left: Math.round((n - did) * 100) / 100, selling, count: o.shares, others: order ? against(s, o).length : 0, name: order ? STOCKS[o.symbol].name : 'USDC', who: person?.[0], address: person?.[1] }, say = k => f[k]?.(x), all = k => k === 'left' && selling ? shares(o.shares) : usd(x[k])
  return {
    id: o.id, kind, order, n, did, left: x.left, colors: [color(to), color(from)], held: !!f.held, lost: !!f.lost, slip: f.slip, to: f.to ?? did / n, tag: f.tag,
    words: order ? `of ${x.name}` : o.kind === 'back' ? 'into USDC' : `to ${x.who}`, doing: order ? selling ? 'Selling' : 'Buying' : o.kind === 'back' ? 'On its way' : 'Pretend send', back: o.kind === 'send' ? 'Back in your Petal Wallet' : selling ? 'Canceled' : 'Back in buying power',
    head: say('head'), sub: say('sub'), soft: say('soft'), main: say('main'), ends: [...did ? [[all('did'), person ? person[0] : kind === 'settle' && s.moves.some(m => m.id === o.part) ? 'On its way' : PLACE[to]?.[1] || x.name]] : [], ...did < n ? [[all('left'), say('rest')]] : []],
  }
}
export const waiting = o => o.why === 'closed' ? `Waiting for ${when(o.due)}` : { paused: 'Paused', half: 'Still looking', lost: 'Checking' }[o.why] || (o.type === 'limit' ? `Waiting for ${usd(o.limit)}` : 'Waiting')
export { opens }
