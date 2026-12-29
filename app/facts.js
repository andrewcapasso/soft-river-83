import { STOCKS } from './stocks.js'

const FIRMS = {
  AAPL: [14.8, 416, .07, .35, .27, 1.04], NVDA: [24.3, 187, .55, .62, .53, .04], TSLA: [3.32, 95, .06, .13, .06, 0], AMZN: [10.7, 691, .12, .2, .11, 0], MSFT: [7.43, 294, .15, .57, .36, 3.64], GOOG: [12.1, 385, .13, .43, .32, .84], META: [2.52, 189, .2, .52, .34, 2.1, 2012],
  NFLX: [4.25, 43.4, .15, .32, .24, 0], SPCX: [11.3, 16, .4, .3, .08, 0, 2020], PLTR: [2.38, 3.9, .5, .3, .24, 0, 2020], DIS: [1.8, 94.4, .05, .2, .11, 1.5], COIN: [.27, 7.4, .2, .4, .3, 0, 2021], AMD: [1.63, 32, .3, .21, .1, 0], HOOD: [.89, 4.2, .4, .5, .42, 0, 2021],
  COST: [.444, 275, .08, .048, .029, 5.2], NKE: [1.48, 46.3, .01, .11, .07, 1.64], SBUX: [1.137, 37.2, .04, .15, .06, 2.48], SPOT: [.206, 19, .13, .13, .08, 0, 2018], UBER: [2.08, 49.6, .18, .12, .15, 0, 2019], WMT: [7.97, 703, .05, .062, .029, .99], ABNB: [.61, 11.9, .09, .24, .22, 0, 2020],
  RBLX: [.7, 4.5, .35, -.15, -.22, 0, 2021], RDDT: [.19, 1.9, .5, .22, .18, 0, 2024], MCD: [.713, 26.3, .03, .54, .32, 7.44], KO: [4.3, 47.7, .04, .34, .27, 2.08], MSTR: [.29, .47, .03, -.1, -.3, 0], INTC: [4.77, 53, .02, .2, -.03, 0], JPM: [2.72, 180, .06, .42, .32, 6], V: [1.93, 40, .11, .69, .5, 2.68],
  TGT: [.454, 105, .01, .08, .036, 4.56], F: [3.98, 189, .03, .07, .025, .6], LLY: [.945, 59, .35, .46, .31, 6.9], SOFI: [1.2, 3.3, .3, .25, .14, 0, 2021], RIVN: [1.22, 5.8, .2, -.45, -.6, 0, 2021], DAL: [.653, 63, .04, .14, .07, .75], BA: [.76, 81, .15, -.02, -.06, 0], TSM: [5.19, 116, .3, .69, .43, 3.3],
  XYZ: [.61, 24.1, .06, .1, .09, 0, 2015], CRCL: [.23, 2.6, .35, .2, .1, 0, 2025], PFE: [5.69, 62.8, .01, .4, .16, 1.72], PEP: [1.37, 92.4, .03, .19, .1, 5.69], XOM: [4.22, 329, .02, .2, .09, 4.12], CAT: [.468, 64.7, .05, .23, .15, 6.04], NEE: [2.08, 26.3, .08, .55, .25, 2.27],
}
const FUNDS = {
  SPY: [690, .0945, 7.3, { NVDA: 7.8, AAPL: 6.9, MSFT: 6.2, AMZN: 3.9, GOOG: 3.1, META: 2.5, TSLA: 2.1, JPM: 1.5, LLY: 1.5, V: 1.1 }], VOO: [800, .03, 7, { NVDA: 7.8, AAPL: 6.9, MSFT: 6.2, AMZN: 3.9, GOOG: 3.1, META: 2.5, TSLA: 2.1, JPM: 1.5, LLY: 1.5, V: 1.1 }],
  QQQ: [400, .2, 3, { NVDA: 9.4, AAPL: 8.6, MSFT: 7.7, AMZN: 5.1, TSLA: 3.4, META: 3, GOOG: 2.9, COST: 2.4, NFLX: 2.2, PLTR: 2.1 }], VTI: [550, .03, 3.8, { NVDA: 6.6, AAPL: 6, MSFT: 5.3, AMZN: 3.4, GOOG: 2.6, META: 2.1, TSLA: 1.8, JPM: 1.3, LLY: 1.3, WMT: .9 }],
  SCHD: [70, .06, 1.05, { KO: 4.2, PEP: 4.1, XOM: 4, PFE: 3.8, TGT: 2.4, F: 1.1 }], GLD: [140, .4, 0, {}],
}
const random = symbol => { let seed = [...symbol].reduce((a, c) => a * 33 + c.charCodeAt(0), 97) % 2147483647; for (let i = 0; i < 5; i++) seed = seed * 16807 % 2147483647; return () => (seed = seed * 16807 % 2147483647) / 2147483647 }
const quarter = date => date.getFullYear() * 4 + Math.floor(date.getMonth() / 3), title = q => `Q${q % 4 + 1} ’${String(Math.floor(q / 4)).slice(2)}`
const weekday = d => { while (d.getDay() % 6 === 0) d.setDate(d.getDate() + 1); return d }
const seen = {}

/* facts('AAPL') → {
     fund: false, cap (dollars), pe (or null), shares (count), sample: true,
     quarters: 17 of { name: 'Q3 ’26', past, revenue, eps, ebitda }, each { low, avg, high, actual (past only) }. revenue and ebitda in dollars, eps in dollars a share. quarters[8] is the last reported one
     years: up to 15 of { year, revenue, income }, dollars, oldest first
     ratings: { strongBuy, buy, hold, sell, strongSell }, was: six months of the same, oldest first with { name: 'Jul' }
     target: { low, avg, high }
     dividends: null, or { yearly, yield (0.01 = 1%), next: Date (when it's paid), past: 8 of { name: 'Q3 ’26', each } }
   }
   A fund has { fund: true, cap, fee (0.03 = 0.03%), dividends, inside: [[symbol, percent]], sample } and nothing else. */
export function facts(symbol) {
  if (seen[symbol]) return seen[symbol]
  const rnd = random(symbol), { price } = STOCKS[symbol], now = new Date(), last = quarter(now) - 1, about = (n, by) => n * (1 + (rnd() - .5) * 2 * by)
  const pays = (yearly, grows) => yearly ? { yearly, yield: yearly / price, next: weekday(new Date(now.getFullYear(), now.getMonth() + 1 + Math.floor(rnd() * 2), 5 + Math.floor(rnd() * 8))), past: Array.from({ length: 8 }, (_, i) => ({ name: title(last - 7 + i), each: yearly / 4 / (1 + grows) ** Math.floor((7 - i) / 4) })) } : null
  if (symbol in FUNDS) { const [size, fee, yearly, inside] = FUNDS[symbol]; return seen[symbol] = { fund: true, sample: true, cap: size * 1e9, fee, dividends: pays(yearly, .05), inside: Object.entries(inside) } }
  const [out, year, growth, margin, net, yearly, since = 2000] = FIRMS[symbol], shares = out * 1e9, season = [.96, .98, .99, 1.07]
  const spread = (avg, wide, actual) => { const by = Math.max(Math.abs(avg), .01) * wide; return { low: avg - by * (.8 + rnd() * .4), avg, high: avg + by * (.8 + rnd() * .4), ...actual != null && { actual } } }
  const raw = Array.from({ length: 17 }, (_, i) => (1 + growth) ** ((i - 8) / 4) * season[(last - 8 + i) % 4] * about(1, .012)), scale = year * 1e9 / (raw[5] + raw[6] + raw[7] + raw[8])
  const quarters = raw.map((r, i) => {
    const past = i <= 8, revenue = r * scale, wide = past ? .025 : .03 + (i - 8) * .011, m = about(margin, .05), n = about(net, .06), got = (v, by) => past ? about(v, by) : null
    return { name: title(last - 8 + i), past, revenue: spread(revenue, wide, got(revenue, .025)), eps: spread(revenue * n / shares, wide * 1.8, got(revenue * n / shares, .06)), ebitda: spread(revenue * m, wide * 1.4, got(revenue * m, .04)) }
  })
  const end = Math.floor(last / 4) - (last % 4 === 3 ? 0 : 1), of = quarters.slice(end * 4 - last + 8, end * 4 - last + 12), whole = f => of.reduce((n, q) => n + f(q), 0), slow = Math.min(growth, .22), years = [{ year: end, revenue: whole(q => q.revenue.actual), income: whole(q => q.eps.actual) * shares }]
  for (let y = end - 1; y >= Math.max(end - 14, since); y--) { const revenue = about(years[0].revenue / (1 + slow), .04); years.unshift({ year: y, revenue, income: revenue * about(net, .22) }) }
  const many = 18 + Math.floor(rnd() * 34), mood = .24 + rnd() * .66, share = [mood * .5, mood * .5, (1 - mood) * .7, (1 - mood) * .2, (1 - mood) * .1], count = m => { const [strongBuy, buy, hold, sell, strongSell] = share.map(x => Math.round(about(x * m, .12))); return { strongBuy, buy, hold, sell, strongSell } }
  const ratings = count(many), avg = price * (1 + (mood - .5) * .5), earned = quarters.slice(5, 9).reduce((n, q) => n + q.eps.actual, 0)
  return seen[symbol] = { fund: false, sample: true, cap: shares * price, shares, pe: earned > 0 ? price / earned : null, quarters, years, ratings,
    was: Array.from({ length: 6 }, (_, i) => ({ name: new Date(now.getFullYear(), now.getMonth() - 5 + i, 1).toLocaleDateString('en-US', { month: 'short' }), ...i === 5 ? ratings : count(many) })),
    target: { low: avg * (.68 + rnd() * .1), avg, high: avg * (1.2 + rnd() * .2) }, dividends: pays(yearly, .05) }
}
export const short = n => { const a = Math.abs(n), [d, u] = a >= 1e12 ? [1e12, 'T'] : a >= 1e9 ? [1e9, 'B'] : a >= 1e6 ? [1e6, 'M'] : [1, '']; return (n < 0 ? '−$' : '$') + (a / d).toFixed(a / d >= 100 ? 0 : a / d >= 10 ? 1 : 2) + u }
