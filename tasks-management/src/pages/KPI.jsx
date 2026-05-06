import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { useFetch } from '../hooks/useFetch'
import { kpisApi } from '../api/client'
import { useToast } from '../context/ToastContext'
import CompanyChip from '../components/ui/CompanyChip'
import KPIModal from './modals/KPIModal'

const STATUS_COLORS = {
  'On Track': { bg: '#DCFCE7', color: '#15803D' },
  'At Risk':  { bg: '#FEF3C7', color: '#B45309' },
  Behind:     { bg: '#FEE2E2', color: '#DC2626' },
  Achieved:   { bg: '#F0FDFC', color: '#00A8A3' },
}

function KPICard({ kpi, onUpdate }) {
  const toast = useToast()
  const pct = kpi.target > 0 ? Math.round((kpi.current / kpi.target) * 100) : 0
  const sc  = STATUS_COLORS[kpi.status] ?? STATUS_COLORS['On Track']
  const [addVal,   setAddVal]   = useState('')
  const [updating, setUpdating] = useState(false)

  async function submitUpdate() {
    const v = Number(addVal)
    if (!v) return
    setUpdating(true)
    try {
      await kpisApi.addValue(kpi.id, { add_value: v })
      toast({ message: `KPI updated: +${v} ${kpi.unit}`, type: 'success' })
      onUpdate()
    } catch (e) {
      toast({ message: e.message || 'Failed to update KPI', type: 'error' })
    } finally {
      setUpdating(false)
      setAddVal('')
    }
  }

  // Allow Enter key to submit
  function handleKeyDown(e) {
    if (e.key === 'Enter') submitUpdate()
  }

  return (
    <div className="section-card" style={{ padding: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
            {kpi.company !== 'All' && <CompanyChip company={kpi.company} />}
            <span className={`kpi-level-badge kpi-level-${kpi.type}`}>
              {kpi.type === 'dept' ? 'Department' : kpi.type === 'manager' ? 'Manager' : 'User'}
            </span>
            <span style={{ fontSize: 11, padding: '3px 9px', borderRadius: 20, fontWeight: 600, ...sc }}>
              {kpi.status}
            </span>
          </div>
          <div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--color-ink)', lineHeight: 1.4 }}>{kpi.goal}</div>
          <div style={{ fontSize: 12, color: 'var(--color-ink-muted)', marginTop: 4 }}>{kpi.metric}</div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--color-brand)' }}>{pct}%</div>
          <div style={{ fontSize: 11, color: 'var(--color-ink-muted)' }}>{kpi.current} / {kpi.target} {kpi.unit}</div>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 8, background: 'var(--color-border)', borderRadius: 99, overflow: 'hidden', marginBottom: 10 }}>
        <div style={{
          height: '100%', width: `${Math.min(pct, 100)}%`,
          borderRadius: 99, background: pct >= 100 ? '#22C55E' : 'var(--color-brand)',
          transition: 'width .4s ease',
        }} />
      </div>

      {/* Meta row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 12, color: 'var(--color-ink-muted)', marginBottom: 14 }}>
        <span><i className="fa-regular fa-clock" style={{ marginRight: 4 }} />{kpi.timeline}</span>
        {kpi.assignedTo && (
          <span><i className="fa-solid fa-user" style={{ marginRight: 4 }} />{kpi.assignedTo}</span>
        )}
        <span style={{ marginLeft: 'auto', fontSize: 11 }}>by {kpi.createdBy}</span>
      </div>

      {/* Update input */}
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          type="number"
          className="form-input"
          style={{ flex: 1 }}
          placeholder={`Add value (${kpi.unit})`}
          value={addVal}
          onChange={e => setAddVal(e.target.value)}
          onKeyDown={handleKeyDown}
          min="0"
        />
        <button
          className="btn-primary"
          style={{ padding: '8px 14px', fontSize: 12.5, flexShrink: 0 }}
          onClick={submitUpdate}
          disabled={updating || !addVal}
        >
          {updating
            ? <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
            : <i className="fa-solid fa-plus" />
          }
          {' '}Update
        </button>
      </div>
    </div>
  )
}

export default function KPI() {
  const { can, currentUser } = useApp()
  const toast = useToast()
  const [tab,      setTab]      = useState('dept')
  const [kpiModal, setKpiModal] = useState(null) // null | { type, parentKPIs }

  const { data: allKpis = [], loading, error, refetch } = useFetch(() => kpisApi.list(), [])

  // Role-based visibility (mirrors backend logic for immediate UI feedback)
  const visibleKpis = useMemo(() => {
    const role = currentUser.role
    const name = currentUser.name
    if (tab === 'dept') return allKpis.filter(k => k.type === 'dept')
    if (tab === 'manager') {
      if (role === 'admin') return allKpis.filter(k => k.type === 'manager')
      if (role === 'manager') return allKpis.filter(k => k.type === 'manager' && k.assignedTo === name)
      return []
    }
    if (tab === 'user') {
      if (role === 'admin') return allKpis.filter(k => k.type === 'user')
      if (role === 'manager') return allKpis.filter(k => k.type === 'user' && k.createdBy === name)
      return allKpis.filter(k => k.type === 'user' && k.assignedTo === name)
    }
    return []
  }, [allKpis, tab, currentUser])

  const deptKpis    = allKpis.filter(k => k.type === 'dept')
  const managerKpis = allKpis.filter(k => k.type === 'manager')

  function handleKpiSaved() {
    toast({ message: 'KPI created successfully', type: 'success' })
    refetch()
  }

  if (error) {
    return (
      <div className="section-card">
        <div className="empty-state">
          <i className="fa-solid fa-triangle-exclamation" style={{ color: 'var(--color-red)', opacity: 1 }} />
          <p style={{ fontWeight: 600 }}>Failed to load KPIs</p>
          <p style={{ fontSize: 12.5 }}>{error}</p>
          <button className="btn-ghost" style={{ marginTop: 12 }} onClick={refetch}>
            <i className="fa-solid fa-rotate-right" /> Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">KPI Tracker</div>
          <div className="page-subtitle">
            {loading ? 'Loading…' : `${allKpis.length} KPIs`} — 3-tier performance framework
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div className="kpi-tab-bar">
        <div className="kpi-tabs">
          <button className={`kpi-tab${tab === 'dept' ? ' active' : ''}`} onClick={() => setTab('dept')}>
            <i className="fa-solid fa-building" style={{ marginRight: 6, fontSize: 11 }} />Department
          </button>
          {(can('view-activity') || can('create-kpi-manager')) && (
            <button className={`kpi-tab${tab === 'manager' ? ' active' : ''}`} onClick={() => setTab('manager')}>
              <i className="fa-solid fa-user-tie" style={{ marginRight: 6, fontSize: 11 }} />Team KPIs
            </button>
          )}
          <button className={`kpi-tab${tab === 'user' ? ' active' : ''}`} onClick={() => setTab('user')}>
            <i className="fa-solid fa-user" style={{ marginRight: 6, fontSize: 11 }} />My KPIs
          </button>
        </div>

        {/* Create buttons */}
        {tab === 'dept' && can('create-kpi-dept') && (
          <button className="btn-primary" onClick={() => setKpiModal({ type: 'dept', parentKPIs: [] })}>
            <i className="fa-solid fa-plus" /> New Dept KPI
          </button>
        )}
        {tab === 'manager' && can('create-kpi-manager') && (
          <button className="btn-primary" onClick={() => setKpiModal({ type: 'manager', parentKPIs: deptKpis })}>
            <i className="fa-solid fa-plus" /> New Manager KPI
          </button>
        )}
        {tab === 'user' && can('create-kpi-user') && (
          <button className="btn-primary" onClick={() => setKpiModal({ type: 'user', parentKPIs: managerKpis })}>
            <i className="fa-solid fa-plus" /> New User KPI
          </button>
        )}
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="section-card" style={{ padding: 20, minHeight: 180 }}>
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <span className="spinner" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* KPI grid */}
      {!loading && visibleKpis.length === 0 && (
        <div className="section-card">
          <div className="empty-state">
            <i className="fa-solid fa-bullseye" />
            <p>No KPIs in this category yet.</p>
            {can('create-kpi-dept') && tab === 'dept' && (
              <button className="btn-ghost" style={{ marginTop: 12 }} onClick={() => setKpiModal({ type: 'dept', parentKPIs: [] })}>
                <i className="fa-solid fa-plus" /> Create first KPI
              </button>
            )}
          </div>
        </div>
      )}

      {!loading && visibleKpis.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
          {visibleKpis.map(kpi => (
            <KPICard key={kpi.id} kpi={kpi} onUpdate={refetch} />
          ))}
        </div>
      )}

      {/* KPI Modal */}
      {kpiModal && (
        <KPIModal
          kpi={null}
          defaultType={kpiModal.type}
          parentKPIs={kpiModal.parentKPIs}
          onClose={() => setKpiModal(null)}
          onSaved={handleKpiSaved}
        />
      )}
    </>
  )
}
