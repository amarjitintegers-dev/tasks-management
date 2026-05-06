import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import { tasksApi, usersApi, kpisApi } from '../../api/client'
import { useFetch } from '../../hooks/useFetch'

const CATEGORIES = ['Web','Social','Emailer','Content','Backend','Design','Analysis','Lead','Report','Other']
const STATUSES   = ['Not Started','In Progress','Review','Blocker','Completed']
const COMPANIES  = ['Umang Global','Consumer','Integers']

const BLANK = {
  company: 'Umang Global', description: '', category: 'Web',
  assignedTo: '', components: 1, week: '',
  assignedOn: new Date().toISOString().split('T')[0],
  dueDate: '', status: 'Not Started', progress: 0, kpiId: '',
}

export default function TaskModal({ task, onClose, onSaved }) {
  const editing = !!task
  const [form, setForm] = useState(task ? { ...task, kpiId: task.kpiId ?? '' } : { ...BLANK })
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')

  const { data: users = [] } = useFetch(() => usersApi.list(), [])
  const { data: kpis  = [] } = useFetch(() => kpisApi.list(), [])

  const up = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  async function save() {
    if (!form.description.trim()) { setError('Description is required.'); return }
    if (!form.assignedTo)         { setError('Please assign to a member.'); return }
    setSaving(true); setError('')
    try {
      const payload = { ...form, kpiId: form.kpiId || null, components: Number(form.components) || 1, progress: Number(form.progress) || 0 }
      editing ? await tasksApi.update(task.id, payload) : await tasksApi.create(payload)
      onSaved()
      onClose()
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      onClose={onClose}
      title={editing ? 'Edit Task' : 'New Task'}
      maxWidth={580}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="btn-primary" onClick={save} disabled={saving}>
            {saving ? <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> : <i className={`fa-solid ${editing ? 'fa-pen' : 'fa-plus'}`} />}
            {editing ? 'Save Changes' : 'Create Task'}
          </button>
        </>
      }
    >
      {error && <div className="form-error"><i className="fa-solid fa-circle-exclamation" />{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {/* Company */}
        <div>
          <label className="form-label">Company</label>
          <select className="form-select" value={form.company} onChange={up('company')}>
            {COMPANIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        {/* Category */}
        <div>
          <label className="form-label">Category</label>
          <select className="form-select" value={form.category} onChange={up('category')}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        {/* Description — full width */}
        <div style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Task Description</label>
          <textarea className="form-textarea" rows={3} value={form.description} onChange={up('description')} placeholder="Describe the task…" />
        </div>
        {/* Assign To */}
        <div>
          <label className="form-label">Assign To</label>
          <select className="form-select" value={form.assignedTo} onChange={up('assignedTo')}>
            <option value="">— Select member —</option>
            {users.filter(u => u.status === 'Active').map(u => (
              <option key={u.id} value={u.name}>{u.name}</option>
            ))}
          </select>
        </div>
        {/* Components */}
        <div>
          <label className="form-label">Components</label>
          <input className="form-input" type="number" min={1} value={form.components} onChange={up('components')} />
        </div>
        {/* Week */}
        <div>
          <label className="form-label">Week #</label>
          <input className="form-input" type="number" min={1} max={53} value={form.week} onChange={up('week')} placeholder="ISO week number" />
        </div>
        {/* Due Date */}
        <div>
          <label className="form-label">Due Date</label>
          <input className="form-input" type="date" value={form.dueDate} onChange={up('dueDate')} />
        </div>
        {/* Status */}
        <div>
          <label className="form-label">Status</label>
          <select className="form-select" value={form.status} onChange={up('status')}>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        {/* Progress */}
        <div>
          <label className="form-label">Progress (%)</label>
          <input className="form-input" type="number" min={0} max={100} value={form.progress} onChange={up('progress')} />
        </div>
        {/* Link KPI */}
        <div style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Link to KPI (optional)</label>
          <select className="form-select" value={form.kpiId} onChange={up('kpiId')}>
            <option value="">— No KPI link —</option>
            {kpis.map(k => <option key={k.id} value={k.id}>{k.goal}</option>)}
          </select>
        </div>
      </div>
    </Modal>
  )
}
