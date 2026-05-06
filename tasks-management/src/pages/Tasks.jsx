import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useFetch } from '../hooks/useFetch'
import { tasksApi } from '../api/client'
import { useToast } from '../context/ToastContext'
import { effectiveStatus, isOverdue, fmtDate, companyKey } from '../utils/helpers'
import StatusBadge from '../components/ui/StatusBadge'
import CompanyChip from '../components/ui/CompanyChip'
import ProgressBar from '../components/ui/ProgressBar'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import TaskModal from './modals/TaskModal'
import ProgressModal from './modals/ProgressModal'
import DelegateModal from './modals/DelegateModal'

const CATEGORIES = ['Web','Social','Emailer','Content','Backend','Design','Analysis','Lead','Report','Other']
const STATUSES   = ['Not Started','In Progress','Review','Blocker','Completed','Overdue']

export default function Tasks() {
  const { activeCompany, can, currentUser } = useApp()
  const toast = useToast()

  const [search,  setSearch]  = useState('')
  const [statusF, setStatusF] = useState('')
  const [catF,    setCatF]    = useState('')

  const [taskModal,     setTaskModal]     = useState(null) // null | 'new' | task
  const [progressModal, setProgressModal] = useState(null)
  const [delegateModal, setDelegateModal] = useState(null)
  const [confirm,       setConfirm]       = useState(null)
  const [deleting,      setDeleting]      = useState(false)

  const { data: tasks = [], loading, error, refetch } = useFetch(
    () => tasksApi.list(activeCompany ? { company: activeCompany } : {}),
    [activeCompany]
  )

  // ── Client-side filter ─────────────────────────────────────
  const filtered = useMemo(() => tasks.filter(t => {
    const eff = effectiveStatus(t)
    return (
      (!search  || t.description.toLowerCase().includes(search.toLowerCase()) || t.assignedTo.toLowerCase().includes(search.toLowerCase())) &&
      (!statusF || eff === statusF || t.status === statusF) &&
      (!catF    || t.category === catF)
    )
  }), [tasks, search, statusF, catF])

  const categories = useMemo(() => [...new Set(tasks.map(t => t.category))].sort(), [tasks])

  // ── Handlers ───────────────────────────────────────────────
  function onSaved(isNew) {
    toast({ message: isNew ? 'Task created' : 'Task updated', type: 'success' })
    refetch()
  }

  function onDelegated() {
    toast({ message: 'Task transferred successfully', type: 'success' })
    refetch()
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await tasksApi.remove(confirm.id)
      toast({ message: 'Task deleted', type: 'info' })
      setConfirm(null)
      refetch()
    } catch (e) {
      toast({ message: e.message, type: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  // Can update progress if own task and no edit permission
  const canUpdateProgress = (task) =>
    task.assignedTo === currentUser.name && !can('edit-task')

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
      {/* Header */}
      <div className="page-header">
        <div>
          <div className="page-title">All Tasks</div>
          <div className="page-subtitle">
            {loading ? 'Loading…' : `${filtered.length} of ${tasks.length} tasks`}
            {activeCompany ? ` — ${activeCompany}` : ''}
          </div>
        </div>
        {can('add-task') && (
          <button className="btn-primary" onClick={() => setTaskModal('new')}>
            <i className="fa-solid fa-plus" /> New Task
          </button>
        )}
      </div>

      {/* Filter bar */}
      <div className="filter-bar">
        <div className="search-wrap" style={{ flex: 1, minWidth: 200 }}>
          <i className="fa-solid fa-magnifying-glass search-icon" />
          <input
            className="search-input"
            placeholder="Search tasks or assignee…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="filter-select" value={statusF} onChange={e => setStatusF(e.target.value)}>
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="filter-select" value={catF} onChange={e => setCatF(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
        {(search || statusF || catF) && (
          <button className="btn-ghost" style={{ padding: '7px 12px', fontSize: 12.5 }} onClick={() => { setSearch(''); setStatusF(''); setCatF('') }}>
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
                <th style={{ minWidth: 260 }}>Task</th>
                <th style={{ minWidth: 140 }}>Assigned To</th>
                <th style={{ width: 110 }}>Category</th>
                <th style={{ width: 170 }}>Progress</th>
                <th style={{ width: 120 }}>Due Date</th>
                <th style={{ width: 120 }}>Status</th>
                <th style={{ width: 110 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} style={{ padding: 32, textAlign: 'center' }}>
                    <span className="spinner" style={{ margin: '0 auto' }} />
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <i className="fa-solid fa-list-check" />
                      <p>No tasks match your filters.</p>
                    </div>
                  </td>
                </tr>
              )}
              {filtered.map(task => {
                const chain    = task.delegationChain ?? []
                const delegated = chain.length > 0
                const overdue  = isOverdue(task)

                return (
                  <tr key={task.id}>
                    {/* Task description */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                        <CompanyChip company={task.company} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: 13.5, lineHeight: 1.45, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 240 }}>
                            {task.description}
                          </div>
                          {delegated && (
                            <div className="delegation-trail" style={{ marginTop: 4 }}>
                              <i className="fa-solid fa-share-nodes" style={{ fontSize: 9 }} />
                              {chain.map((h, i) => (
                                <span key={i}>
                                  {i > 0 && <i className="fa-solid fa-arrow-right" style={{ fontSize: 8, margin: '0 2px' }} />}
                                  {i === 0 ? h.from : h.to}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Assignee */}
                    <td>
                      <div style={{ fontWeight: 500, fontSize: 13 }}>{task.assignedTo}</div>
                      {delegated && (
                        <div style={{ fontSize: 10.5, color: '#F97316', fontWeight: 600 }}>Delegated</div>
                      )}
                    </td>

                    {/* Category */}
                    <td><span className="tag">{task.category}</span></td>

                    {/* Progress */}
                    <td style={{ width: 170 }}><ProgressBar value={task.progress ?? 0} /></td>

                    {/* Due date */}
                    <td>
                      <span style={{ fontSize: 12.5, whiteSpace: 'nowrap', color: overdue ? 'var(--color-orange)' : 'var(--color-ink-muted)', fontWeight: overdue ? 600 : undefined }}>
                        {fmtDate(task.dueDate)}
                      </span>
                    </td>

                    {/* Status */}
                    <td><StatusBadge status={effectiveStatus(task)} /></td>

                    {/* Actions */}
                    <td>
                      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                        {can('edit-task') && (
                          <button className="action-btn" title="Edit task" onClick={() => setTaskModal(task)}>
                            <i className="fa-solid fa-pen" />
                          </button>
                        )}
                        {can('delegate-task') && task.assignedTo === currentUser.name && task.status !== 'Completed' && (
                          <button className="action-btn delegate" title="Transfer task" onClick={() => setDelegateModal(task)}>
                            <i className="fa-solid fa-share-nodes" />
                          </button>
                        )}
                        {canUpdateProgress(task) && task.status !== 'Completed' && (
                          <button className="action-btn" title="Update progress" onClick={() => setProgressModal(task)}>
                            <i className="fa-solid fa-pen-to-square" />
                          </button>
                        )}
                        {can('delete-task') && (
                          <button className="action-btn danger" title="Delete task" onClick={() => setConfirm(task)}>
                            <i className="fa-solid fa-trash-can" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {taskModal && (
        <TaskModal
          task={taskModal === 'new' ? null : taskModal}
          onClose={() => setTaskModal(null)}
          onSaved={() => onSaved(taskModal === 'new')}
        />
      )}
      {progressModal && (
        <ProgressModal
          task={progressModal}
          onClose={() => setProgressModal(null)}
          onSaved={() => { toast({ message: 'Progress updated', type: 'success' }); refetch() }}
        />
      )}
      {delegateModal && (
        <DelegateModal
          task={delegateModal}
          onClose={() => setDelegateModal(null)}
          onSaved={onDelegated}
        />
      )}
      {confirm && (
        <ConfirmDialog
          title="Delete Task"
          message={`Delete "${confirm.description}"? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirm(null)}
          loading={deleting}
        />
      )}
    </>
  )
}
