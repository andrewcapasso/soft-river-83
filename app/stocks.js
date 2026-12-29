import { LOGOS } from './logos.js'
export const STOCKS = {
  "AAPL": {"name": "Apple", "price": 343.81, "day": 1.24, "sector": "Tech", "about": "Makes the iPhone, the Mac and the software that runs on them."},
  "NVDA": {"name": "Nvidia", "price": 188.12, "day": -0.87, "sector": "Chips", "about": "Designs the chips used for AI, gaming and data centers."},
  "TSLA": {"name": "Tesla", "price": 402.35, "day": -1.63, "sector": "Cars", "about": "Makes electric cars, chargers and big batteries."},
  "AMZN": {"name": "Amazon", "price": 246.9, "day": 2.05, "sector": "Shopping", "about": "Sells nearly everything online and rents out cloud computing."},
  "MSFT": {"name": "Microsoft", "price": 463.73, "day": -0.65, "sector": "Tech", "about": "Makes Windows, Office and Xbox, and runs a big cloud business."},
  "GOOG": {"name": "Google", "price": 285.81, "day": -1.15, "sector": "Tech", "about": "Runs Search, YouTube and Android, mostly paid for by ads."},
  "META": {"name": "Meta", "price": 728.8, "day": -1.19, "sector": "Tech", "about": "Owns Instagram, Facebook and WhatsApp, and sells the ads on them."},
  "NFLX": {"name": "Netflix", "price": 64.59, "day": -1.54, "sector": "Play", "about": "Streams shows and films for a monthly fee."},
  "SPCX": {"name": "SpaceX", "price": 154.45, "day": -0.44, "sector": "Industry", "about": "Launches rockets and beams internet down from satellites."},
  "SPY": {"name": "S&P 500 (SPY)", "price": 738.63, "day": -0.2, "sector": "Funds", "about": "Holds the roughly 500 big US companies in the S&P 500."},
  "VOO": {"name": "Vanguard S&P 500", "price": 679.12, "day": -0.22, "sector": "Funds", "about": "Vanguard's fund that follows the S&P 500."},
  "PLTR": {"name": "Palantir", "price": 206.89, "day": -0.63, "sector": "Tech", "about": "Builds data software for governments and big companies."},
  "DIS": {"name": "Disney", "price": 135.27, "day": -0.69, "sector": "Play", "about": "Makes films and shows, and runs theme parks and cruises."},
  "COIN": {"name": "Coinbase", "price": 98.07, "day": -3.54, "sector": "Crypto", "about": "Runs an exchange where people buy, sell and store crypto."},
  "AMD": {"name": "AMD", "price": 484.23, "day": 0.55, "sector": "Chips", "about": "Designs processors for PCs, game consoles and data centers."},
  "QQQ": {"name": "Nasdaq 100 (QQQ)", "price": 678.66, "day": -0.31, "sector": "Funds", "about": "Holds about 100 of the bigger non-financial Nasdaq companies."},
  "HOOD": {"name": "Robinhood", "price": 73.85, "day": -3.62, "sector": "Money", "about": "An app for trading stocks, options and crypto."},
  "COST": {"name": "Costco", "price": 1052.81, "day": 0.06, "sector": "Shopping", "about": "Sells in bulk to members who pay a yearly fee."},
  "NKE": {"name": "Nike", "price": 33.69, "day": 1.22, "sector": "Shopping", "about": "Sells sneakers and sportswear, including the Jordan brand."},
  "SBUX": {"name": "Starbucks", "price": 107.88, "day": 1.14, "sector": "Food", "about": "Sells coffee, snacks and somewhere to sit."},
  "SPOT": {"name": "Spotify", "price": 619.49, "day": -0.28, "sector": "Play", "about": "Streams music, podcasts and audiobooks."},
  "UBER": {"name": "Uber", "price": 60.86, "day": -1.33, "sector": "Travel", "about": "Connects people with rides and food delivery."},
  "WMT": {"name": "Walmart", "price": 124.31, "day": -0.3, "sector": "Shopping", "about": "Sells groceries and just about everything else, in stores and online."},
  "ABNB": {"name": "Airbnb", "price": 182.41, "day": -1.16, "sector": "Travel", "about": "Lets people rent out their homes and takes a cut."},
  "RBLX": {"name": "Roblox", "price": 78.5, "day": 1.11, "sector": "Play", "about": "A platform where people make games and play each other's."},
  "RDDT": {"name": "Reddit", "price": 112.07, "day": -2.88, "sector": "Tech", "about": "Runs the forums where people discuss absolutely everything."},
  "MCD": {"name": "McDonald's", "price": 287.84, "day": 0.24, "sector": "Food", "about": "Sells burgers and fries, mostly through franchised restaurants."},
  "KO": {"name": "Coca-Cola", "price": 94.83, "day": 0.73, "sector": "Food", "about": "Makes Coke, Sprite, Fanta and a lot of other drinks."},
  "MSTR": {"name": "Strategy", "price": 63.62, "day": -3.29, "sector": "Crypto", "about": "A software company, once MicroStrategy, that stockpiles bitcoin."},
  "VTI": {"name": "Total US Market", "price": 363.94, "day": -0.22, "sector": "Funds", "about": "Holds thousands of US companies, from giant to small."},
  "INTC": {"name": "Intel", "price": 58.45, "day": 2.4, "sector": "Chips", "about": "Designs and makes processors for PCs and servers."},
  "JPM": {"name": "JPMorgan Chase", "price": 311.44, "day": -0.03, "sector": "Money", "about": "Runs Chase bank branches and a big Wall Street bank."},
  "V": {"name": "Visa", "price": 446.94, "day": -0.1, "sector": "Money", "about": "Runs the network that card payments travel on."},
  "TGT": {"name": "Target", "price": 162.19, "day": 2.65, "sector": "Shopping", "about": "Sells home goods, clothes and groceries under a red bullseye."},
  "F": {"name": "Ford", "price": 12.55, "day": -1.65, "sector": "Cars", "about": "Makes trucks, vans and cars, including the F-150 and Mustang."},
  "LLY": {"name": "Eli Lilly", "price": 1345.73, "day": -0.28, "sector": "Health", "about": "Makes medicines, including ones for diabetes and weight loss."},
  "SOFI": {"name": "SoFi", "price": 13.15, "day": -1.5, "sector": "Money", "about": "An online bank that does loans, savings, investing and crypto."},
  "RIVN": {"name": "Rivian", "price": 12.7, "day": -3.39, "sector": "Cars", "about": "Makes electric pickups, SUVs and delivery vans."},
  "DAL": {"name": "Delta", "price": 83.6, "day": -0.87, "sector": "Travel", "about": "Flies passengers around the US and abroad."},
  "BA": {"name": "Boeing", "price": 161.72, "day": -0.23, "sector": "Industry", "about": "Builds passenger jets, military aircraft and space hardware."},
  "TSM": {"name": "TSMC", "price": 348.08, "day": -0.04, "sector": "Chips", "about": "Makes the chips that other companies design."},
  "XYZ": {"name": "Block", "price": 74.78, "day": 0.56, "sector": "Money", "about": "Owns Cash App and Square, and works on bitcoin tools."},
  "CRCL": {"name": "Circle", "price": 46.29, "day": -3.44, "sector": "Crypto", "about": "Issues USDC, a digital token meant to stay at one dollar."},
  "GLD": {"name": "Gold (GLD)", "price": 329.06, "day": -1.02, "sector": "Funds", "about": "Holds gold bars in vaults, so its price follows gold."},
  "PFE": {"name": "Pfizer", "price": 26.72, "day": -0.04, "sector": "Health", "about": "Develops and sells medicines and vaccines."},
  "PEP": {"name": "PepsiCo", "price": 141.33, "day": -0.4, "sector": "Food", "about": "Makes Pepsi and Gatorade, plus Doritos and Lay's."},
  "XOM": {"name": "Exxon Mobil", "price": 161.39, "day": 0.77, "sector": "Energy", "about": "Finds, refines and sells oil and gas."},
  "SCHD": {"name": "Schwab Dividend", "price": 34.92, "day": 0.36, "sector": "Funds", "about": "Holds about 100 US companies with a record of paying dividends."},
  "CAT": {"name": "Caterpillar", "price": 586.21, "day": -0.35, "sector": "Industry", "about": "Makes the yellow diggers, bulldozers and engines on job sites."},
  "NEE": {"name": "NextEra Energy", "price": 84.14, "day": 0.23, "sector": "Energy", "about": "Supplies power in Florida and builds wind and solar farms."},
}
export const PICKS = {
  "breakouts": {"name": "Fresh Breakouts", "stocks": ["SPCX", "RDDT", "PLTR", "RBLX", "HOOD", "CRCL", "RIVN"]},
  "web3": {"name": "Web3 Signals", "stocks": ["COIN", "MSTR", "CRCL", "HOOD", "XYZ", "SOFI"]},
  "hold": {"name": "Hold it or fold it", "stocks": ["TSLA", "MSTR", "INTC", "PLTR", "NKE", "BA", "RIVN"]},
  "statement": {"name": "Your Card Statement", "stocks": ["AMZN", "UBER", "SBUX", "NFLX", "SPOT", "TGT", "MCD", "ABNB"]},
  "moving": {"name": "Moving Parts", "stocks": ["TSLA", "F", "BA", "CAT", "DAL", "SPCX", "RIVN"]},
  "boring": {"name": "Boring on Purpose", "stocks": ["VTI", "VOO", "SCHD", "KO", "V", "WMT", "NEE"]},
}
export const TRENDING = ["NVDA", "SPCX", "DIS", "COIN", "COST"]
export const SECTORS = ["Tech", "Chips", "Money", "Shopping", "Food", "Play", "Health", "Travel", "Cars", "Energy", "Industry", "Crypto", "Funds"]
const COLORS = {"Tech": ["#8d96fa", "#3e4bf3", "#fff"], "Chips": ["#f7aaff", "#e91fff", "#fff"], "Money": ["#3f6464", "#182f2f", "#fff"], "Shopping": ["#ffc27a", "#fe9400", "#182f2f"], "Food": ["#ffe95c", "#ffdb01", "#182f2f"], "Play": ["#c98bff", "#7a3cf5", "#fff"], "Health": ["#9adfd6", "#1f9e90", "#fff"], "Travel": ["#cfe6ff", "#7dbcff", "#182f2f"], "Cars": ["#ffb49b", "#f7704f", "#fff"], "Energy": ["#ffd9a8", "#c96f12", "#fff"], "Industry": ["#c3cfe8", "#667a9f", "#fff"], "Crypto": ["#ffb03c", "#e8590c", "#fff"], "Funds": ["#f6f8ff", "#d5defb", "#3e4bf3"]}
export const mark = symbol => {
  if (LOGOS[symbol]) { const [tile, x, y] = LOGOS[symbol]; return `<i class="mark logo" style="--tile:${tile};--x:${x};--y:${y}" aria-hidden="true"></i>` }
  const [b, a, c] = COLORS[STOCKS[symbol].sector]
  return `<i class="mark" style="--a:${a};--b:${b};--c:${c}" aria-hidden="true">${STOCKS[symbol].name[0]}</i>`
}
