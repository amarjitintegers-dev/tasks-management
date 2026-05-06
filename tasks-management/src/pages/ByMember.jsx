import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { useFetch } from '../hooks/useFetch'
import { tasksApi } from '../api/client'
import { effectiveStatus, getInitials } from '../utils/helpers'
import StatusBadge from '../components/ui/StatusBadge'
import CompanyChip from '../components/ui/CompanyChip'
import ProgressBar from '../components/ui/ProgressBar'

export default function ByMember() {
  const { activeCompany } = useApp()
  const [search, setSearch] = useState('')

  const { data: tasks = [], loading, error, refetch } = useFetch(
    () => tasksApi.list(activeCompany ? { company: activeCompany } : {}),
    [activeCompany]
  )

  const byMember = useMemo(() => {
    const map = {}
    tasks.forEach(t => {
      if (!map[t.assignedTo]) map[t.assignedTo] = { name: t.assignedTo, tasks: [] }
      map[t.assignedTo].tasks.push(t)
    })
    const all = Object.values(map).sort((a, b) => a.name.localeCompare(b.name))
    if (!search) return all
    return all.filter(m => m.name.toLowerCase().includes(search.toLowerCase()))
  }, [tasks, search])

  if (error) {
    return (
      <div className="section-card">
        <div className="empty-state">
          <i className="fa-solid fa-triangle-exclamation" style={{ color: 'var(--color-red)', opacity: 1 }} />
          <p style={{ fontWeight: 600 }}>Failed to load tasks</p>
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
          <div className="page-title">Tasks by Member</div>
          <div className="page-subtitle">
            {loading ? 'Loading…' : `${byMember.length} members with assigned tasks`}
            {activeCompany ? ` — ${activeCompany}` : ''}
          </div>
        </div>
      </div>

      {/* Search bar */}
      <div className="filter-bar">
        <div className="search-wrap" style={{ flex: 1, minWidth: 200, maxWidth: 360 }}>
          <i className="fa-solid fa-magnifying-glass search-icon" />
          <input
            className="search-input"
            placeholder="Search by member name…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {search && (
          <button className="btn-ghost" style={{ padding: '7px 12px', fontSize: 12.5 }} onClick={() => setSearch('')}>
            <i className="fa-solid fa-xmark" /> Clear
          </button>
        )}
        <span className="result-count">{byMember.length} member{byMember.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Loading state */}
      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="section-card" style={{ padding: 32, textAlign: 'center' }}>
              <span className="spinner" style={{ margin: '0 auto' }} />
            </div>
          ))}
        </div>
      )}

      {/* Member sections */}
      {!loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {byMember.length === 0 && (
            <div className="section-card">
              <div className="empty-state">
                <i className="fa-solid fa-users" />
                <p>{search ? 'No members match your search.' : 'No tasks assigned yet.'}</p>
              </div>
            </div>
          )}

          {byMember.map(member => {
            const done = member.tasks.filter(t => t.status === 'Completed').length
            const rate = member.tasks.length ? Math.round((done / member.tasks.length) * 100) : 0
            const inProgress = member.tasks.filter(t => t.status === 'In Progress').length
            const blockers = member.tasks.filter(t => t.status === 'Blocker').length

            return (
              <div key={member.name} className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
                {/* Member header */}
                <div style={{
                  padding: '16px 24px',
                  borderBottom: '1px solid var(--color-border)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  flexWrap: 'wrap',
                }}>
                  <div className="user-avatar" style={{ width: 40, height: 40, fontSize: 14, flexShrink: 0 }}>
                    {getInitials(member.name)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>{member.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-ink-muted)', marginTop: 2, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <span>{member.tasks.length} tasks</span>
                      <span style={{ color: '#22C55E' }}>{done} completed</span>
                      {inProgress > 0 && <span style={{ color: '#3B82F6' }}>{inProgress} in progress</span>}
                      {blockers > 0 && <span style={{ color: '#EF4444' }}>{blockers} blocked</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                    <span style={{ fontSize: 20, fontWeight: 800, color: rate >= 80 ? '#22C55E' : rate >= 50 ? '#3B82F6' : '#F97316' }}>
                      {rate}%
                    </span>
                    <div style={{ width: 120 }}>
                      <ProgressBar value={rate} />
                    </div>
                  </div>
                </div>

                {/* Tasks table */}
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ minWidth: 280 }}>Task</th>
                        <th style={{ width: 120 }}>Category</th>
                        <th style={{ minWidth: 140 }}>Progress</th>
                        <th style={{ width: 120 }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {member.tasks.map(task => (
                        <tr key={task.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <CompanyChip company={task.company} />
                              <span style={{ fontSize: 13.5, lineHeight: 1.4 }}>{task.description}</span>
                            </div>
                          </td>
                          <td><span className="tag">{task.category}</span></td>
                          <td><ProgressBar value={task.progress ?? 0} /></td>
                          <td><StatusBadge status={effectiveStatus(task)} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
