import { TERMS } from './kyc-terms.js'
const LIB = 'https://files.alpaca.markets/disclosures/library/'
export const VERBATIM = {
  securities: ['I have read, understood, and agree to be bound by Alpaca Securities LLC and [your legal entity] account terms, and all other terms, disclosures and disclaimers applicable to me, as referenced in the ', 'Alpaca Customer Agreement', '. I also acknowledge that the Alpaca Customer Agreement contains a pre-dispute arbitration clause in Section 44.', LIB + 'AcctAppMarginAndCustAgmt.pdf'],
  crypto: ['I have read, understood, and agree to be bound by Alpaca Crypto LLC and [your legal entity] account terms, and all other terms, disclosures and disclaimers applicable to me, as referenced in the ', 'Alpaca Crypto Customer Agreement', '. I also acknowledge that the Alpaca Crypto Customer Agreement contains a pre-dispute arbitration clause in Section 27.', LIB + 'Crypto%20Customer%20Agreement.pdf'],
  sign: 'I understand I am signing this agreement electronically, and that my electronic signature will have the same effect as physically signing and returning the Application.',
  question: 'Do any of the following apply to you or a member of your immediate family?',
  apply: ['Affiliated or work with a US registered broker-dealer or FINRA.', 'Senior executive at or a 10% or greater shareholder of a publicly traded company.', 'I am a senior political figure.', 'I am a family member or relative of a senior political figure.', 'None of the above apply to me or my family.'],
  more: ['Are you or an immediate family member affiliated with or employed by a stock exchange, regulatory body, member firm of an exchange, FINRA or a municipal securities broker-dealer?', 'Are you or an immediate family member an officer or 10% or greater shareholder of a publicly traded company, subject to the US Securities Exchange Act 1934?', 'Are you or an immediate family member currently or formerly a Politically Exposed Person or Public Official?', 'A “Politically Exposed Person” (PEP) is defined by FATF as an individual who is or has been entrusted with a prominent public function, for example: Heads of State or of government, senior politicians, senior government, judicial or military officials, senior executives of state-owned corporations, or important political party officials.'],
  liquid: 'Investible / Liquid assets is your net worth minus assets that cannot be converted quickly and easily into cash, such as real estate, business equity, personal property and automobiles, expected inheritances, assets earmarked for other purposes, and investments or accounts subject to substantial penalties if they were sold or if assets were withdrawn from them.',
  income: 'Annual household income includes income from sources such as employment, alimony, social security, investment income, etc.',
}
const ENTITY = 'Petal'
const DOCS = [['Privacy Notice', 'PrivacyNotice'], ['Form CRS (Customer Relationship Summary)', 'FormCRS'], ['Terms and Conditions', 'TermsAndConditions'], ['Payment for Order Flow (PFOF) Disclosure', 'PFOF'], ['Business Continuity Plan Summary', 'BCPSummary'], ['Extended Hours Trading Risk Disclosure', 'ExtHrsRisk'], ['Use and Risk Disclosure', 'UseAndRisk'], ['Options Disclosure Document', null], ['Margin Disclosure Statement', 'MarginDiscStmt']]
const INCOME = ['$0 - $20,000', '$20,000 - $49,999', '$50,000 - $99,999', '$100,000 - $499,999', '$500,000 - $999,999', '$1,000,000 - $9,999,999', 'Over $10,000,000']
const ASSETS = ['$0 - $50,000', '$50,001 - $100,000', '$100,001 - $250,000', '$250,001 - $500,000', '$500,001 - $1,000,000', '$1,000,001 - $5,000,000', 'Over $5,000,000']
const FUNDS = ['Employment income', 'Investments', 'Inheritance', 'Business income', 'Savings', 'Family']
const VISAS = [['E1', 'E-1'], ['E2', 'E-2 (Treaty Investor)'], ['E3', 'E-3'], ['F1', 'F-1 (Student)'], ['H1B', 'H-1B (Specialty Occupation)'], ['TN1', 'TN (NAFTA Professional)'], ['O1', 'O-1 (Extraordinary Ability)'], ['J1', 'J-1 (Exchange Visitor)'], ['L1', 'L-1 (Intracompany Transfer)'], ['B1', 'B-1 (Business Visitor)'], ['B2', 'B-2 (Tourist Visitor)'], ['DACA', 'DACA'], ['G4', 'G-4'], ['OTHER', 'Other']]
const STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ')
const REGIONS = 'AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PR PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG UY UZ VA VC VE VN VU WS YE ZA ZM ZW'.split(' ')
const called = new Intl.DisplayNames(['en'], { type: 'region' }), COUNTRIES = ['United States', ...REGIONS.map(r => called.of(r)).sort((a, b) => a.localeCompare(b))]

const field = (label, name, value = '', more = '', cls = '') => `<label class="f ${cls}">${label}<input name="${name}" value="${value}" autocomplete="off" data-1p-ignore data-lpignore="true" ${more}></label>`
const pick = (label, name, hint, list, cls = '') => `<label class="f pick ${cls}">${label}<select name="${name}"><option value="">${hint}</option>${list.map(o => Array.isArray(o) ? `<option value="${o[0]}">${o[1]}</option>` : `<option>${o}</option>`).join('')}</select><svg viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1.5 5 5 5-5"/></svg></label>`
const box = '<i><svg viewBox="0 0 12 10" aria-hidden="true"><path d="m1 5 3.5 3.5L11 1.5"/></svg></i>'
const tick = (name, html, cls = '') => `<label class="tick ${cls}"><input type="checkbox" name="${name}">${box}<span>${html}</span></label>`
const more = (title, html, cls = '') => `<details class="${cls}"><summary>${title}<svg viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1.5 5 5 5-5"/></svg></summary><div>${html}</div></details>`
const link = (href, text) => href ? `<a href="${href}" target="_blank" rel="noreferrer">${text}</a>` : text
const FRONT = '<div class="id"><em><img src="art/petal-symbol.svg" alt="">Petal sample card</em><i><img src="art/silhouette-05.svg" alt=""></i><dl><dt>Name</dt><dd data-say="name"></dd><dt>Born</dt><dd data-say="born"></dd><dt>Number</dt><dd>0000 0000</dd></dl><strong>SAMPLE</strong></div>'
const BACK = '<div class="id rear"><s></s><p data-say="address"></p><u></u><strong>SAMPLE</strong></div>'
const SEAL = 'M121.5 60C126.2 55.3 133.8 55.3 138.5 60L152.5 74C152.7 74.1 152.8 74.3 153 74.5C153.2 74.5 153.5 74.5 153.7 74.5L173.5 74.5C180.1 74.5 185.5 79.9 185.5 86.5V106.3C185.5 106.5 185.5 106.8 185.5 107C185.7 107.2 185.9 107.3 186 107.5L200 121.5C204.7 126.2 204.7 133.8 200 138.5L186 152.5C185.9 152.7 185.7 152.8 185.5 153C185.5 153.2 185.5 153.5 185.5 153.7L185.5 173.5C185.5 180.1 180.1 185.5 173.5 185.5H153.7C153.5 185.5 153.2 185.5 153 185.5C152.8 185.7 152.7 185.9 152.5 186L138.5 200C133.8 204.7 126.2 204.7 121.5 200L107.5 186C107.3 185.9 107.2 185.7 107 185.5C106.8 185.5 106.5 185.5 106.3 185.5H86.5C79.9 185.5 74.5 180.1 74.5 173.5V153.7C74.5 153.5 74.5 153.2 74.5 153C74.3 152.8 74.1 152.7 74 152.5L60 138.5C55.3 133.8 55.3 126.2 60 121.5L74 107.5C74.1 107.3 74.3 107.2 74.5 107C74.5 106.8 74.5 106.5 74.5 106.3L74.5 86.5C74.5 79.9 79.9 74.5 86.5 74.5H106.3C106.5 74.5 106.8 74.5 107 74.5C107.2 74.3 107.3 74.1 107.5 74L121.5 60Z'
const drop = (name, label) => `<div class="drop" data-name="${name}"><span>${label}<small></small></span><label><input type="file" accept="image/*,application/pdf" name="${name}" aria-label="${{ letter: 'Approval letter' }[name] || label}">${{ front: FRONT, back: BACK }[name] || ''}<b>Click or drag to upload</b><q></q></label><button type="button" hidden>Remove</button></div>`
const agree = v => v[0].replace('[your legal entity]', ENTITY) + link(v[3], v[1]) + v[2]

export const STEPS = [
  { name: 'Sign in', go: 'Continue', html: `<div class="email"><h1>You don’t have to pick between innovation & integrity.</h1>${field('Email', 'email', 'rose@example.com', 'type="email"')}</div><div class="code" hidden><h1 tabindex="-1">Enter your code</h1><p class="digits" role="img" aria-label="Sample code">${'<b></b>'.repeat(6)}</p><p>Sample code</p><button type="button" class="other">Back</button></div>` },
  { name: 'Country', go: 'Next', html: `<h1 tabindex="-1">First of all, select your country of residence</h1>
    <p>To set up your regulated brokerage account, we’ll need your legal name and home address — just like any financial institution. This helps us keep your account secure and compliant.</p>
    ${pick('Country', 'country', 'Select your country', COUNTRIES)}` },
  { name: 'Get started', go: 'I’m ready', html: `<h1 tabindex="-1">Get ready to verify your identity</h1>
    <p>To trade U.S. stocks with your crypto, you’ll need to verify your identity. This is a required step to open your regulated brokerage account — and it only takes a few minutes.</p>
    <ul class="ready">
      <li><svg viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/></svg>${more('Your full legal name & home address', 'We require your full legal name and home address to meet regulatory obligations. This information is used to verify your identity, confirm your place of residence, and ensure compliance with financial laws and anti-fraud requirements')}</li>
      <li><svg viewBox="0 0 24 24"><path d="M4 5h16v16H4zM4 10h16M8 2.5V6m8-3.5V6"/></svg>${more('Date of birth & SSN', 'We require your date of birth and Social Security number to verify your identity against official government records. This ensures compliance with anti-money laundering (AML) and Know Your Customer (KYC) regulations, and is necessary to open and maintain a regulated brokerage account')}</li>
      <li><svg viewBox="0 0 24 24"><path d="M2.5 4.5h19v15h-19zM14.5 10h4m-4 4h4M6 15.5c.4-2 4.6-2 5 0M8.5 12a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4z"/></svg>${more('Photo of a government issued ID', 'We require a photo of a government-issued ID (such as a passport or driver’s license) to confirm your identity and validate your documents. This step is mandated under KYC regulations to prevent fraud and ensure compliance with financial laws')}</li>
    </ul>` },
  { name: 'Personal info', go: 'Continue', html: `<h1 tabindex="-1">Let’s get to know you</h1>
    <p>To set up your regulated brokerage account, we’ll need your legal name and home address — just like any financial institution. This helps us keep your account secure and compliant.</p>
    <div class="grid">${field('Legal first name', 'first', 'Rose')}${field('Legal last name', 'last', 'Testperson')}
      ${field('Legal middle name (optional)', 'middle', '', 'placeholder="Optional"')}${field('Date of birth', 'born', '01/01/1990', 'inputmode="numeric" placeholder="MM/DD/YYYY" maxlength="10"')}
      ${field('Permanent residential address', 'street', '123 Main St')}${field('Apt/Suite', 'apt', '', 'placeholder="Optional"')}
      <div class="three">${field('City', 'city', 'San Mateo')}${pick('State', 'state', 'State', STATES)}${field('ZIP code', 'zip', '94401', 'inputmode="numeric" maxlength="10"')}</div>
      ${field('Phone number', 'phone', '+1 (555) 555-0123', 'inputmode="tel"', 'all')}</div>` },
  { name: 'Identity', go: 'Next', html: `<h1 tabindex="-1">Identity verification</h1>
    <p>Provide your SSN/ID number and upload photos of your government-issued ID. All information is encrypted and secure.</p>
    <div class="grid">${pick('Verification method', 'method', 'Select verification method', [['ssn', 'USA - Social Security Number'], ['itin', 'USA - Individual Taxpayer Identification Number']], 'all')}
      <div class="secret all">${field('<span data-say="idname">USA - Social Security Number</span>', 'tin', '', 'inputmode="numeric" placeholder="XXX-XX-XXXX" maxlength="11"')}<button type="button" class="show">Show</button></div>
      ${pick('Document type', 'document', 'Select document type', [['license', 'Driver’s License'], ['card', 'ID Card'], ['passport', 'Passport']], 'all')}
      <div class="f all">Upload official ID<div class="two">${drop('front', 'Front of ID')}${drop('back', 'Back of ID')}</div></div></div>` },
  { name: 'Tax form', go: 'Confirm', wide: true, html: `<h1 tabindex="-1">While we verify your identity, let’s confirm your tax form</h1>
    <p>This step is required for all brokerage accounts. It ensures we can report your trades and earnings correctly to the IRS (for U.S. users) or under international tax rules (for non-U.S. users).</p>
    <div class="paper"><header><span>Taxform <b>W‑9</b></span><button type="button" class="edit">Edit</button></header>
      <div class="w9"><div><span>Name</span><b data-say="name"></b></div><div><span>Date of birth</span><b data-say="born"></b></div>
        <div class="tint"><span>Address</span><b data-say="address"></b></div>
        <div><span>Business name / disregarded entity</span><b>None</b></div><div><span>Federal tax classification</span><b>Individual/Sole Proprietor</b></div>
        <div class="tint"><span>Taxpayer Identification Number (TIN)</span><b data-say="tin"></b></div></div>
      <h3>Sign here</h3>
      <div class="sign" data-field="signature"><div class="tabs" role="tablist" aria-label="How to sign"><button type="button" role="tab" aria-selected="true">Draw</button><button type="button" role="tab" aria-selected="false">Type</button><button type="button" class="clear">Clear</button></div>
        <canvas aria-label="Draw your signature"></canvas><input name="typed" placeholder="Type your signature here" aria-label="Type your signature here" autocomplete="off" maxlength="40" hidden></div>
      ${tick('certify', 'I certify that the information above is true, and I agree this electronic signature has the same legal effect as a handwritten one.')}</div>` },
  { name: 'Financial profile', go: 'Continue', html: `<h1 tabindex="-1">Tell us about your finances</h1>
    <p>Financial regulations require us to understand your income and net worth. This helps us ensure we’re providing you with appropriate investment opportunities and keeping your account compliant.</p>
    <div class="grid">${pick('Annual Household Income (Optional)', 'income', 'Select income range', INCOME, 'all')}${pick('Investible / Liquid Assets', 'assets', 'Select asset range', ASSETS, 'all')}
      <div class="all">${more('What counts?', `<p>${VERBATIM.liquid}</p><p>${VERBATIM.income}</p>`, 'small')}</div>
      <fieldset class="f all" data-field="funds"><legend>Funding sources</legend><div class="chips">${FUNDS.map(x => `<label><input type="checkbox" name="funds" value="${x}"><span>${x}</span></label>`).join('')}</div></fieldset></div>` },
  { name: 'Employment', go: 'Continue', html: `<h1 tabindex="-1">Employment information</h1>
    <p>Regulatory requirements ask us to collect employment details for compliance purposes.</p>
    <div class="grid">${pick('Employment status', 'work', 'Select employment status', ['Employed', 'Unemployed', 'Student', 'Retired'], 'all')}</div>
    <div class="grid only" data-when="employed">${field('Employer name', 'employer', '', 'placeholder="Company name"')}${field('Position/Title', 'job', '', 'placeholder="Your job title"')}
      ${field('Employer street address', 'estreet')}${field('Apt/Suite', 'eapt')}<div class="three">${field('City', 'ecity')}${pick('State', 'estate', 'State', STATES)}${field('ZIP code', 'ezip', '', 'placeholder="12345" inputmode="numeric" maxlength="10"')}</div>
      <button type="button" class="skip all">Skip for now</button></div>` },
  { name: 'Citizenship & tax', go: 'Continue', html: `<h1 tabindex="-1">Citizenship & tax residency</h1>
    <p>We’re required to collect citizenship and tax residency information for regulatory compliance.</p>
    <div class="grid">${pick('Residency status', 'status', 'Select residency status', [['citizen', 'U.S. Citizen'], ['resident', 'Permanent Resident'], ['visa', 'Visa Holder']], 'all')}
      ${pick('Country of citizenship', 'citizen', 'Select country', COUNTRIES)}${pick('Country of birth', 'birthplace', 'Select country', COUNTRIES)}${pick('Country of tax residence', 'taxhome', 'Select country', COUNTRIES, 'all')}</div>
    <div class="grid only" data-when="visa">${pick('Visa type', 'visa', 'Select visa type', VISAS)}${field('Visa expiration date', 'visaend', '', 'inputmode="numeric" placeholder="MM/DD/YYYY" maxlength="10"')}
      <div class="all only" data-when="visitor">${field('Date of departure from USA (optional)', 'leaving', '', 'inputmode="numeric" placeholder="MM/DD/YYYY" maxlength="10"')}</div></div>` },
  { name: 'ID result', go: 'Open brokerage account', html: `<div class="swap"><div class="checking"><p>Sample check</p><h1 tabindex="-1">Checking your ID</h1></div><div class="passed"><p>Your identity was verified</p><h1 tabindex="-1">You can now open your brokerage account to start investing in stocks with USDC</h1></div></div>
    <div class="proof">${FRONT}<div class="scan"></div><div class="halo"></div><div class="light"><canvas></canvas><div class="tile"><svg viewBox="20 20 220 220" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs><linearGradient id="seal" x1="70" y1="70" x2="190" y2="190" gradientUnits="userSpaceOnUse"><stop stop-color="#ffffc4"/><stop offset="1" stop-color="#ffb3dc"/></linearGradient></defs><path d="${SEAL}"/><path class="yes" pathLength="1" d="m102 135 17 17 39-39"/></svg></div></div></div>` },
  { name: 'Agreements', go: 'Open account', wide: true, html: `<h1 tabindex="-1">Terms of service</h1><div class="terms">${TERMS}</div>
    ${more('<span>Required Documents<small>Important regulatory disclosures and notices</small></span>', DOCS.map(([t, f]) => `<p>${link(f && LIB + f + '.pdf', t)}</p>`).join(''), 'docs')}
    <h2>Third Party Agreements</h2>
    ${tick('securities', `<b>Alpaca Account, Customer and Margin Agreement</b>${agree(VERBATIM.securities)}`, 'card')}
    ${tick('crypto', `<b>Crypto Customer Agreement</b>${agree(VERBATIM.crypto)}`, 'card')}
    <h2>Disclosures</h2>
    <fieldset data-field="apply"><legend>${VERBATIM.question}</legend>
      ${VERBATIM.apply.map((t, i) => tick('apply' + i, t)).join('')}
      ${more('What do these mean?', VERBATIM.more.map(t => `<p>${t}</p>`).join(''), 'small')}</fieldset>
    <div class="only" data-when="applies"><label class="f">Tell us more<textarea name="context" rows="3" placeholder="Please describe your role, organization, country, and dates of service..."></textarea></label></div>
    <div class="only" data-when="affiliated"><div class="f">Approval letter from a Compliance Officer at your employer${drop('letter', 'It must state that your employer does not require Alpaca to send duplicate statements.')}</div></div>
    ${tick('accurate', 'I acknowledge that the above disclosures are accurate and complete, and I understand that providing false information may result in account termination or legal action.')}
    ${tick('esign', VERBATIM.sign)}` },
  { name: 'Done', go: 'Add money', html: `<div class="opening"><svg viewBox="-60 -60 120 120" aria-hidden="true"><defs><linearGradient id="pl" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#182f2f"/><stop offset=".45" stop-color="#3e4bf3"/><stop offset="1" stop-color="#f7aaff"/></linearGradient></defs>${[0, 1, 2, 3, 4, 5].map(i => `<path style="--i:${i}" transform="rotate(${i * 60})" d="M0-8C-17-24-15-44 0-54C15-44 17-24 0-8Z"/>`).join('')}</svg><p role="status">Opening your brokerage account</p><ul>${['Creating your brokerage account', 'Setting up trading permissions', 'Initializing your portfolio'].map(t => `<li>${box}${t}</li>`).join('')}</ul></div><div class="open" hidden><p>Account approved</p><h1 tabindex="-1">Your brokerage account is ready!</h1></div>` },
]

const date = s => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s || ''); if (!m) return null; const d = new Date(+m[3], m[1] - 1, +m[2]); return d.getMonth() === m[1] - 1 && d.getDate() === +m[2] ? d : null }
const years = d => { const n = new Date; return n.getFullYear() - d.getFullYear() - (n < new Date(n.getFullYear(), d.getMonth(), d.getDate()) ? 1 : 0) }
const zip = s => /^\d{5}(-\d{4})?$/.test(s)
export function badTin(raw, method) {
  const d = (raw || '').replace(/\D/g, ''); if (d.length !== 9) return method === 'itin' ? 'ITIN must be 9 digits' : 'SSN must be 9 digits (format: XXX-XX-XXXX)'
  if (method === 'itin') return d[0] === '9' ? '' : 'An ITIN starts with 9'
  if (/^98765432\d$/.test(d)) return ''
  if (d.startsWith('000')) return 'SSN area number cannot be 000'; if (d.startsWith('666')) return 'SSN area number cannot be 666'; if (d[0] === '9') return 'SSN area number cannot start with 9'
  if (d.slice(3, 5) === '00') return 'SSN group number cannot be 00'; if (d.slice(5) === '0000') return 'SSN serial number cannot be 0000'; if (/^(\d)\1+$/.test(d)) return 'SSN cannot be all the same digit'; if (d === '123456789') return 'SSN cannot be a sequential pattern'
  return ''
}
export const CHECKS = {
  0: a => [!/^\S+@\S+\.\S+$/.test(a.email) && ['email', 'Enter your email']],
  1: a => [!a.country ? ['country', 'Select your country'] : a.country !== 'United States' && ['country', 'Only the US path is built here so far']],
  3: a => { const b = date(a.born); return [!a.first && ['first', 'Enter your legal first name'], !a.last && ['last', 'Enter your legal last name'], !b ? ['born', 'Use MM/DD/YYYY'] : years(b) < 18 && ['born', 'You must be 18 or older'], !a.street && ['street', 'Enter your address'], !a.city && ['city', 'Enter your city'], !a.state && ['state', 'Select one'], !zip(a.zip) && ['zip', '5 digits'], a.phone.replace(/\D/g, '').length < 10 && ['phone', 'Phone number is required']] },
  4: a => { const bad = a.method && badTin(a.tin, a.method); return [!a.method && ['method', 'Select verification method'], bad && ['tin', bad], !a.document && ['document', 'Select document type'], !a.front && ['front', 'Please upload the front of your ID'], a.document !== 'passport' && !a.back && ['back', 'Please upload the back of your ID']] },
  5: a => [!a.signature && ['signature', 'Sign to continue'], !a.certify && ['certify', 'Tick to certify']],
  6: a => [!a.assets && ['assets', 'Investible / liquid assets is required'], !a.funds.length && ['funds', 'Pick at least one']],
  7: a => [!a.work && ['work', 'Employment status is required'], a.work === 'Employed' && !a.skipped && !a.employer && ['employer', 'Company name, or skip for now'], a.work === 'Employed' && !a.skipped && !a.job && ['job', 'Your job title']],
  8: a => { const end = date(a.visaend), v = a.status === 'visa'; return [!a.status && ['status', 'Residency status is required'], !a.citizen && ['citizen', 'Country of citizenship is required'], !a.birthplace && ['birthplace', 'Country of birth is required'], !a.taxhome && ['taxhome', 'Country of tax residence is required'], v && !a.visa && ['visa', 'Visa type is required'], v && (!end || end - new Date < 90 * 864e5) && ['visaend', 'Must be more than 90 days away']] },
  10: a => { const some = a.apply.some((x, i) => x && i < 4); return [!a.securities && ['securities', 'Required to open your account'], !a.crypto && ['crypto', 'Required to open your account'], !a.apply.some(Boolean) && ['apply', 'Pick at least one'], some && !a.context.trim() && ['context', 'Tell us more'], (a.apply[0] || a.apply[1]) && !a.letter && ['letter', 'An approval letter is required'], !a.accurate && ['accurate', 'Required to open your account'], !a.esign && ['esign', 'Required to open your account']] },
}
export const SAMPLE = { country: 'United States', state: 'CA', method: 'ssn', tin: '987-65-4329', document: 'license', income: INCOME[2], assets: ASSETS[1], work: 'Employed', employer: 'Sample Company', job: 'Designer', estreet: '1 Sample Way', ecity: 'San Mateo', estate: 'CA', ezip: '94401', status: 'citizen', citizen: 'United States', birthplace: 'United States', taxhome: 'United States' }
