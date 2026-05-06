import { useApp } from '../context/AppContext'
import { useFetch } from '../hooks/useFetch'
import { dashboardApi } from '../api/client'
import { useNavigate } from 'react-router-dom'
import { Line, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, Tooltip, Legend, Filler,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler)

const STAT_CONFIG = [
  { key: 'total_tasks',      label: 'Total Tasks',     icon: 'fa-list-check',        iconBg: '#F1F5F9', iconColor: '#64748B', valueColor: 'var(--color-ink)' },
  { key: 'completed',        label: 'Completed',       icon: 'fa-circle-check',      iconBg: '#DCFCE7', iconColor: '#22C55E', valueColor: '#22C55E' },
  { key: 'in_progress',      label: 'In Progress',     icon: 'fa-spinner',           iconBg: '#DBEAFE', iconColor: '#3B82F6', valueColor: '#3B82F6' },
  { key: 'blockers',         label: 'Blockers',        icon: 'fa-circle-exclamation',iconBg: '#FEE2E2', iconColor: '#EF4444', valueColor: '#EF4444' },
  { key: 'overdue',          label: 'Overdue',         icon: 'fa-clock-rotate-left', iconBg: '#FFEDD5', iconColor: '#F97316', valueColor: '#F97316' },
  { key: 'completion_rate',  label: 'Completion Rate', icon: 'fa-chart-line',        iconBg: '#F0FDFC', iconColor: '#00CEC9', valueColor: '#00CEC9', suffix: '%' },
]

const LINE_OPTS = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 12 } } } },
  scales: { y: { beginAtZero: true, grid: { color: '#F1F5F9' } }, x: { grid: { color: '#F1F5F9' } } },
}

const DONUT_OPTS = {
  responsive: true,
  maintainAspectRatio: true,
  cutout: '66%',
  plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 12 } } } },
}

const DONUT_COLORS = ['#00CEC9','#3B82F6','#8B5CF6','#F59E0B','#EF4444','#22C55E','#F97316']

export default function Dashboard() {
  const { activeCompany, period } = useApp()
  const navigate = useNavigate()

  const { data: stats,    loading: loadStats }  = useFetch(() => dashboardApi.stats({ company: activeCompany, period }),         [activeCompany, period])
  const { data: weekly,   loading: loadWeekly } = useFetch(() => dashboardApi.weekly({ company: activeCompany, period }),        [activeCompany, period])
  const { data: bySource, loading: loadSource } = useFetch(() => dashboardApi.leadsBySource({ company: activeCompany }),         [activeCompany])

  const lineData = {
    labels: weekly?.map(w => `Wk ${w.week}`) ?? [],
    datasets: [
      {
        label: 'Total',
        data: weekly?.map(w => w.total) ?? [],
        borderColor: '#CBD5E1', backgroundColor: 'rgba(203,213,225,.15)',
        tension: .4, fill: true, pointRadius: 3, pointHoverRadius: 5,
      },
      {
        label: 'Completed',
        data: weekly?.map(w => w.completed) ?? [],
        borderColor: '#00CEC9', backgroundColor: 'rgba(0,206,201,.12)',
        tension: .4, fill: true, pointRadius: 3, pointHoverRadius: 5,
      },
    ],
  }

  const donutData = {
    labels: bySource?.map(s => s.source) ?? [],
    datasets: [{
      data: bySource?.map(s => s.count) ?? [],
      backgroundColor: DONUT_COLORS,
      borderWidth: 0,
      hoverOffset: 4,
    }],
  }

  return (
    <>
      {/* Page header */}
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">
            {activeCompany ? `${activeCompany} workspace` : 'All companies'} —{' '}
            {{ week: 'This week', month: 'This month', 'last-month': 'Last month', ytd: 'Year to date' }[period] ?? period}
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="stats-grid">
        {STAT_CONFIG.map(s => (
          <div key={s.key} className="stat-card">
            <div className="stat-icon" style={{ background: s.iconBg }}>
              <i className={`fa-solid ${s.icon}`} style={{ color: s.iconColor }} />
            </div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ color: s.valueColor }}>
              {loadStats ? '—' : (stats?.[s.key] ?? 0)}{s.suffix ?? ''}
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="charts-row">
        {/* Line chart */}
        <div className="section-card" style={{ flex: 1, minWidth: 0 }}>
          <div className="section-card-title">
            <i className="fa-solid fa-chart-line" style={{ color: 'var(--color-brand)', fontSize: 13 }} />
            Weekly Task Progress
            <button
              className="btn-ghost"
              style={{ marginLeft: 'auto', padding: '5px 10px', fontSize: 12 }}
              onClick={() => navigate('/tasks')}
            >
              View all <i className="fa-solid fa-arrow-right" style={{ fontSize: 10 }} />
            </button>
          </div>
          {loadWeekly ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 220 }}>
              <span className="spinner" />
            </div>
          ) : (
            <Line data={lineData} options={LINE_OPTS} />
          )}
        </div>

        {/* Donut chart */}
        <div className="section-card" style={{ width: 300, flexShrink: 0 }}>
          <div className="section-card-title">
            <i className="fa-solid fa-circle-nodes" style={{ color: 'var(--color-brand)', fontSize: 13 }} />
            Leads by Source
            <button
              className="btn-ghost"
              style={{ marginLeft: 'auto', padding: '5px 10px', fontSize: 12 }}
              onClick={() => navigate('/leads')}
            >
              View all <i className="fa-solid fa-arrow-right" style={{ fontSize: 10 }} />
            </button>
          </div>
          {loadSource ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
              <span className="spinner" />
            </div>
          ) : (
            <Doughnut data={donutData} options={DONUT_OPTS} />
          )}
        </div>
      </div>
    </>
  )
}
