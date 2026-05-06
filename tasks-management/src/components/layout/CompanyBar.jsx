import { useApp } from '../../context/AppContext'

const COMPANIES = [
  { key: '',             label: 'All',          pillClass: '',                dot: null },
  { key: 'Umang Global', label: 'Umang Global', pillClass: 'co-pill-umang',  dot: '#3B82F6' },
  { key: 'Consumer',     label: 'Consumer',     pillClass: 'co-pill-consumer', dot: '#8B5CF6' },
  { key: 'Integers',     label: 'Integers',     pillClass: 'co-pill-integers', dot: '#00CEC9' },
]

const PERIODS = [
  { value: 'week',       label: 'This Week' },
  { value: 'month',      label: 'This Month' },
  { value: 'last-month', label: 'Last Month' },
  { value: 'ytd',        label: 'Year to Date' },
]

export default function CompanyBar() {
  const { activeCompany, setActiveCompany, period, setPeriod } = useApp()

  return (
    <div className="company-bar">
      {/* Company label */}
      <span className="bar-label">Company</span>

      {/* Company pills */}
      <div className="co-switcher">
        {COMPANIES.map(c => (
          <button
            key={c.key}
            className={`co-pill ${c.pillClass} ${activeCompany === c.key ? 'co-active' : ''}`}
            onClick={() => setActiveCompany(c.key)}
            type="button"
          >
            {c.dot && (
              <span style={{
                width: 7, height: 7, borderRadius: '50%',
                background: c.dot, display: 'inline-block', flexShrink: 0,
              }} />
            )}
            {c.label}
          </button>
        ))}
      </div>

      {/* Period selector — pushed to right */}
      <div className="bar-period">
        <span className="bar-label">Period</span>
        <select
          className="period-select"
          value={period}
          onChange={e => setPeriod(e.target.value)}
        >
          {PERIODS.map(p => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
      </div>
    </div>
  )
}
