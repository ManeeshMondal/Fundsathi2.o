import { useMemo, useState } from 'react'
import { ArrowRight, BookOpen, Clock3, Search, ShieldCheck } from 'lucide-react'
import { Badge, Modal, Panel } from '../components/ui'
import { PageHeader } from '../components/AppShell'

type Article = { title: string; category: string; time: string; summary: string; body: string; icon: string }
const articles: Article[] = [
  { title: 'What is a mutual fund?', category: 'Fund basics', time: '4 min read', icon: '◉', summary: 'Understand how pooled investments work and the role of a professional fund manager.', body: 'A mutual fund pools money from multiple investors and invests according to a stated mandate. Investors hold units representing their share of the portfolio. Fund values can rise and fall, and there is no guarantee of returns. Review the scheme information document, costs, risks and objectives before investing.' },
  { title: 'SIP: building a savings habit', category: 'SIP & investing', time: '5 min read', icon: '↗', summary: 'Learn how a Systematic Investment Plan schedules regular contributions into a mutual fund.', body: 'A Systematic Investment Plan (SIP) is a method of contributing a chosen amount at regular intervals. It can help establish a disciplined investing routine, but it does not remove market risk or guarantee profits. Contributions, frequency and investment choices should reflect an investor’s circumstances and risk tolerance.' },
  { title: 'Understanding NAV', category: 'Fund basics', time: '3 min read', icon: '₹', summary: 'A simple explanation of Net Asset Value and what it does—and does not—tell you.', body: 'Net Asset Value (NAV) is the per-unit value of a mutual fund, calculated from assets minus liabilities divided by units outstanding. A lower NAV does not automatically make a scheme cheaper or a better investment. Compare objectives, portfolio, risk and costs rather than NAV alone.' },
  { title: 'Expense ratios explained', category: 'Fund basics', time: '4 min read', icon: '%', summary: 'See how ongoing scheme expenses are reflected and why costs matter over time.', body: 'The Total Expense Ratio (TER) represents recurring operating expenses charged to a scheme as a percentage of its assets. TER affects the returns reflected in NAV. Compare like-for-like schemes and consult current official disclosures; costs are only one part of evaluating a fund.' },
  { title: 'Market risk and volatility', category: 'Risk & suitability', time: '6 min read', icon: '⌁', summary: 'Explore how markets move and why a suitable time horizon matters.', body: 'Market values fluctuate due to economic conditions, company performance, interest rates and other factors. Past performance does not assure future results. Investors can experience losses, including over long periods. Risk tolerance, liquidity needs and time horizon should be reviewed before investing.' },
  { title: 'KYC and investor documents', category: 'Getting started', time: '3 min read', icon: '✓', summary: 'A non-exhaustive guide to knowing your customer processes and record keeping.', body: 'Know Your Customer (KYC) requirements help establish investor identity through regulated processes. Requirements can change and must be checked through authorised channels. A distributor should follow applicable regulations and never treat a demo checklist as actual identity verification.' },
]

const schemes = [
  { name: 'Parag Parikh Flexi Cap Fund', category: 'Equity · Flexi cap', risk: 'Very High', note: 'Example of a diversified equity-oriented scheme. Values may fluctuate substantially.' },
  { name: 'HDFC Balanced Advantage Fund', category: 'Hybrid · Dynamic allocation', risk: 'Very High', note: 'Example of a hybrid category scheme with allocation that may change over time.' },
  { name: 'SBI Bluechip Fund', category: 'Equity · Large cap', risk: 'Very High', note: 'Example of a large-cap equity category. Equity investments carry market risk.' },
  { name: 'UTI Nifty 50 Index Fund', category: 'Index · Large cap', risk: 'Very High', note: 'Example of an index-tracking scheme. Tracking difference and market risk remain.' },
  { name: 'Nippon India Growth Fund', category: 'Equity · Mid cap', risk: 'Very High', note: 'Example of a mid-cap oriented scheme, which can carry heightened volatility.' },
  { name: 'ICICI Prudential Value Discovery', category: 'Equity · Value', risk: 'Very High', note: 'Example of an equity scheme using a value-oriented investment style.' },
]
const categories = ['All topics', 'Fund basics', 'SIP & investing', 'Risk & suitability', 'Getting started']

export default function Education() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All topics')
  const [schemeSearch, setSchemeSearch] = useState('')
  const [selected, setSelected] = useState<Article | null>(null)
  const filtered = useMemo(() => articles.filter((article) => (category === 'All topics' || article.category === category) && `${article.title} ${article.summary} ${article.category}`.toLowerCase().includes(search.toLowerCase())), [category, search])
  const filteredSchemes = schemes.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(schemeSearch.toLowerCase()))
  return <div className="page-stack">
    <PageHeader eyebrow="INVESTOR LEARNING & DISCOVERY" title="Investor education" subtitle="Plain-language explainers and scheme information for informed conversations." actions={<Badge tone="blue"><BookOpen size={13} /> Education only</Badge>} />
    <div className="education-hero"><div><span className="eyebrow">LEARN WITH CONFIDENCE</span><h2>Make complex investing concepts easier to understand.</h2><p>Share impartial education to help investors ask better questions and understand the risks.</p></div><div className="education-hero-mark"><BookOpen size={34} /><span>Learn<br />& grow</span></div></div>
    <Panel title="Knowledge hub" subtitle="Short explainers for meaningful investor conversations">
      <div className="education-toolbar"><div className="table-search"><Search size={16} /><input placeholder="Search learning topics..." value={search} onChange={(event) => setSearch(event.target.value)} /></div><div className="education-categories">{categories.map((value) => <button key={value} className={category === value ? 'category-active' : ''} onClick={() => setCategory(value)}>{value}</button>)}</div></div>
      <div className="article-grid">{filtered.map((article) => <button className="article-card" key={article.title} onClick={() => setSelected(article)}><span className="article-icon">{article.icon}</span><span className="article-category">{article.category}</span><h3>{article.title}</h3><p>{article.summary}</p><span className="article-read"><Clock3 size={13} />{article.time}<span>Read article <ArrowRight size={13} /></span></span></button>)}</div>
      {!filtered.length && <div className="no-results">No articles match this search.</div>}
    </Panel>
    <Panel title="Scheme information" subtitle="Illustrative examples only · Always verify current official scheme disclosures" action={<div className="table-search scheme-search"><Search size={14} /><input placeholder="Search schemes..." value={schemeSearch} onChange={(event) => setSchemeSearch(event.target.value)} /></div>}>
      <div className="scheme-grid">{filteredSchemes.map((scheme) => <div className="scheme-card" key={scheme.name}><div className="scheme-card-top"><span className="scheme-symbol">₹</span><Badge tone="red">{scheme.risk} risk</Badge></div><h3>{scheme.name}</h3><span>{scheme.category}</span><p>{scheme.note}</p><div className="scheme-footer"><span>Illustrative information · Verify details</span><ArrowRight size={14} /></div></div>)}</div>
      {!filteredSchemes.length && <div className="no-results">No scheme examples match this search.</div>}
    </Panel>
    <div className="education-warning"><ShieldCheck size={17} /><div><b>Important information</b><p>This hub is for general education and is not personalised investment advice. Scheme names and categories are illustrative examples, not recommendations. Mutual fund investments are subject to market risks; read all scheme-related documents carefully. Past performance is not indicative of future returns. No returns are guaranteed.</p></div></div>
    <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.title ?? 'Learning article'}><div className="article-modal">{selected && <><Badge tone="blue">{selected.category}</Badge><p className="article-modal-summary">{selected.summary}</p><p>{selected.body}</p><div className="education-warning"><ShieldCheck size={16} /><span>General education only — not personal financial advice.</span></div></>}</div></Modal>
  </div>
}
