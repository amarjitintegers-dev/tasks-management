import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import { kpisApi, usersApi } from '../../api/client'
import { useFetch } from '../../hooks/useFetch'
import { useApp } from '../../context/AppContext'

const COS = ['All','Umang Global','Consumer','Integers']
const TIMELINES = ['Monthly','Quarterly','6 Months','FY 2026','Yearly','Custom']

export default function KPIModal({ kpi, defaultType, parentKPIs = [], onClose, onSaved }) {
  const { currentUser } = useApp()
  const editing = !!kpi

  const [form, setForm] = useState(kpi ?? {
    type: defaultType ?? 'user',
    company: 'Umang Global',
    goal: '', metric: '', timeline: 'Monthly',
    target: '', current: 0, unit: '',
    status: 'On Track', assignedTo: '', parentId: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')

  const { data: users = [] } = useFetch(() => usersApi.list(), [])
  const up = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  async function save() {
    if (!form.goal.trim()) { setError('Goal is required.'); return }
    setSaving(true); setError('')
    try {
      const payload = {
        ...form,
        target: Number(form.target) || 0,
        current: Number(form.current) || 0,
        parentId: form.parentId || null,
        assignedTo: form.assignedTo || null,
        createdBy: currentUser.name,
      }
      editing ? await kpisApi.update(kpi.id, payload) : await kpisApi.create(payload)
      onSaved(); onClose()
    } catch (e) {
      setError(e.message)
    } finally { setSaving(false) }
  }

  return (
    <Modal
      onClose={onClose}
      title={editing ? 'Edit KPI' : `New ${form.type === 'dept' ? 'Department' : form.type === 'manager' ? 'Manager' : 'User'} KPI`}
      maxWidth={560}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="btn-primary" onClick={save} disabled={saving}>
            {saving ? <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> : null}
            {editing ? 'Save Changes' : 'Create KPI'}
          </button>
        </>
      }
    >
      {error && <div className="form-error"><i className="fa-solid fa-circle-exclamation" />{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div>
          <label className="form-label">Company</label>
          <select className="form-select" value={form.company} onChange={up('company')}>
            {COS.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label">Timeline</label>
          <select className="form-select" value={form.timeline} onChange={up('timeline')}>
            {TIMELINES.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Goal Statement</label>
          <input className="form-input" value={form.goal} onChange={up('goal')} placeholder="e.g. 800+ Leads / Month" />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Metric (how it's measured)</label>
          <input className="form-input" value={form.metric} onChange={up('metric')} placeholder="Describe how this KPI is tracked" />
        </div>
        <div>
          <label className="form-label">Target</label>
          <input className="form-input" type="number" value={form.target} onChange={up('target')} />
        </div>
        <div>
          <label className="form-label">Unit</label>
          <input className="form-input" value={form.unit} onChange={up('unit')} placeholder="leads / % / ₹ / reports" />
        </div>
        <div>
          <label className="form-label">Current Value</label>
          <input className="form-input" type="number" value={form.current} onChange={up('current')} />
        </div>
        <div>
          <label className="form-label">Status</label>
          <select className="form-select" value={form.status} onChange={up('status')}>
            {['On Track','At Risk','Behind','Achieved'].map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        {form.type !== 'dept' && (
          <div>
            <label className="form-label">Assigned To</label>
            <select className="form-select" value={form.assignedTo} onChange={up('assignedTo')}>
              <option value="">— Select member —</option>
              {users.filter(u => u.status === 'Active').map(u => (
                <option key={u.id} value={u.name}>{u.name} ({u.role})</option>
              ))}
            </select>
          </div>
        )}
        {parentKPIs.length > 0 && (
          <div>
            <label className="form-label">Parent KPI</label>
            <select className="form-select" value={form.parentId} onChange={up('parentId')}>
              <option value="">— None —</option>
              {parentKPIs.map(k => <option key={k.id} value={k.id}>{k.goal}</option>)}
            </select>
          </div>
        )}
      </div>
    </Modal>
  )
}
