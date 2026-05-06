import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { useFetch } from '../hooks/useFetch'
import { leadsApi } from '../api/client'
import { useToast } from '../context/ToastContext'
import { fmtDate, exportCSV } from '../utils/helpers'
import StatusBadge from '../components/ui/StatusBadge'
import CompanyChip from '../components/ui/CompanyChip'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import LeadModal from './modals/LeadModal'

const PIPELINE = ['New','Contacted','Qualified','Proposal','Closed Won','Closed Lost']

export default function Leads() {
  const { activeCompany, can } = useApp()
  const toast = useToast()

  const [search,  setSearch]  = useState('')
  const [statusF, setStatusF] = useState('')
  const [sourceF, setSourceF] = useState('')

  const [leadModal, setLeadModal] = useState(null)
  const [confirm,   setConfirm]   = useState(null)
  const [deleting,  setDeleting]  = useState(false)

  const { data: leads = [], loading, error, refetch } = useFetch(
    () => leadsApi.list(activeCompany ? { company: activeCompany } : {}),
    [activeCompany]
  )

  const filtered = useMemo(() => leads.filter(l => {
    const matchS = !search  || l.name.toLowerCase().includes(search.toLowerCase()) || l.email?.toLowerCase().includes(search.toLowerCase())
    const matchSt= !statusF || l.status === statusF
    const matchSo= !sourceF || l.source === sourceF
    return matchS && matchSt && matchSo
  }), [leads, search, statusF, sourceF])

  const sources = useMemo(() => [...new Set(leads.map(l => l.source))].sort(), [leads])

  async function handleDelete() {
    setDeleting(true)
    try {
      await leadsApi.remove(confirm.id)
      toast({ message: `Lead "${confirm.name}" deleted`, type: 'info' })
      setConfirm(null)
      refetch()
    } catch (e) {
      toast({ message: e.message, type: 'error' })
    } finally {
      setDeleting(false) }
  }

  function handleExport() {
    exportCSV(
      filtered.map(l => ({ Company: l.company, Name: l.name, Email: l.email, Phone: l.phone, Source: l.source, Date: l.date, Status: l.status, Notes: l.notes })),
      `leads-${activeCompany || 'all'}-${new Date().toISOString().slice(0,10)}.csv`
    )
    toast({ message: `${filtered.length} leads exported to CSV`, type: 'success' })
  }

  // Pipeline summary counts
  const pipelineCounts = useMemo(() =>
    Object.fromEntries(PIPELINE.map(s => [s, leads.filter(l => l.status === s).length])),
    [leads]
  )

  return (
    <>
      {/* Header */}
      <div className="page-header">
        <div>
          <div className="page-title">Lead Tracker</div>
          <div className="page-subtitle">
            {loading ? 'Loading…' : `${leads.length} leads`}
            {activeCompany ? ` — ${activeCompany}` : ''}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button className="btn-ghost" onClick={handleExport} disabled={!filtered.length}>
            <i className="fa-solid fa-download" /> Export CSV
          </button>
          {can('add-lead') && (
            <button className="btn-primary" onClick={() => setLeadModal('new')}>
              <i className="fa-solid fa-plus" /> Add Lead
            </button>
          )}
        </div>
      </div>

      {/* Pipeline summary chips */}
      {!loading && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {PIPELINE.map(stage => (
            <button
              key={stage}
              type="button"
              className={`co-pill ${statusF === stage ? 'co-active' : ''}`}
              onClick={() => setStatusF(prev => prev === stage ? '' : stage)}
              style={{ fontSize: 12 }}
            >
              {stage}
              <span style={{
                marginLeft: 5, background: 'rgba(0,0,0,.1)',
                borderRadius: 99, padding: '1px 6px', fontSize: 11, fontWeight: 700,
              }}>
                {pipelineCounts[stage] ?? 0}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Filter bar */}
      <div className="filter-bar">
        <div className="search-wrap" style={{ flex: 1, minWidth: 200 }}>
          <i className="fa-solid fa-magnifying-glass search-icon" />
          <input className="search-input" placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={sourceF} onChange={e => setSourceF(e.target.value)}>
          <option value="">All Sources</option>
          {sources.map(s => <option key={s}>{s}</option>)}
        </select>
        {(search || statusF || sourceF) && (
          <button className="btn-ghost" style={{ padding: '7px 12px', fontSize: 12.5 }} onClick={() => { setSearch(''); setStatusF(''); setSourceF('') }}>
            <i className="fa-solid fa-xmark" /> Clear
          </button>
        )}
        <span className="result-count">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Table */}
      <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ minWidth: 240 }}>Lead</th>
                <th style={{ minWidth: 180 }}>Contact</th>
                <th style={{ width: 130 }}>Source</th>
                <th style={{ width: 110 }}>Date</th>
                <th style={{ width: 130 }}>Status</th>
                <th style={{ width: 80 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={6} style={{ padding: 32, textAlign: 'center' }}>
                  <span className="spinner" style={{ margin: '0 auto' }} />
                </td></tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={6}>
                  <div className="empty-state">
                    <i className="fa-solid fa-filter" />
                    <p>No leads match your filters.</p>
                  </div>
                </td></tr>
              )}
              {filtered.map(lead => (
                <tr key={lead.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                      <CompanyChip company={lead.company} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>{lead.name}</div>
                        {lead.notes && (
                          <div style={{ fontSize: 12, color: 'var(--color-ink-muted)', marginTop: 2, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {lead.notes}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="text-muted" style={{ fontSize: 12.5 }}>
                    {lead.email && <div>{lead.email}</div>}
                    {lead.phone && <div>{lead.phone}</div>}
                  </td>
                  <td><span className="tag">{lead.source}</span></td>
                  <td className="text-muted" style={{ fontSize: 12.5, whiteSpace: 'nowrap' }}>{fmtDate(lead.date)}</td>
                  <td><StatusBadge status={lead.status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {can('edit-lead') && (
                        <button className="action-btn" title="Edit lead" onClick={() => setLeadModal(lead)}>
                          <i className="fa-solid fa-pen" />
                        </button>
                      )}
                      {can('delete-lead') && (
                        <button className="action-btn danger" title="Delete lead" onClick={() => setConfirm(lead)}>
                          <i className="fa-solid fa-trash-can" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {leadModal && (
        <LeadModal
          lead={leadModal === 'new' ? null : leadModal}
          onClose={() => setLeadModal(null)}
          onSaved={() => {
            toast({ message: leadModal === 'new' ? 'Lead added' : 'Lead updated', type: 'success' })
            refetch()
          }}
        />
      )}
      {confirm && (
        <ConfirmDialog
          title="Delete Lead"
          message={`Delete lead "${confirm.name}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirm(null)}
          loading={deleting}
        />
      )}
    </>
  )
}
