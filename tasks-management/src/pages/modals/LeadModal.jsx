import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import { leadsApi } from '../../api/client'

const SOURCES  = ['Website','Social','Email','Referral','Cold Outreach','Other']
const STATUSES = ['New','Contacted','Qualified','Proposal','Closed Won','Closed Lost']
const COS      = ['Umang Global','Consumer','Integers']

const BLANK = { company: 'Umang Global', name: '', email: '', phone: '', source: 'Website', date: new Date().toISOString().split('T')[0], status: 'New', notes: '' }

export default function LeadModal({ lead, onClose, onSaved }) {
  const editing = !!lead
  const [form, setForm] = useState(lead ?? { ...BLANK })
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')

  const up = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  async function save() {
    if (!form.name.trim()) { setError('Lead name is required.'); return }
    setSaving(true); setError('')
    try {
      editing ? await leadsApi.update(lead.id, form) : await leadsApi.create(form)
      onSaved(); onClose()
    } catch (e) {
      setError(e.message)
    } finally { setSaving(false) }
  }

  return (
    <Modal
      onClose={onClose}
      title={editing ? 'Edit Lead' : 'New Lead'}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="btn-primary" onClick={save} disabled={saving}>
            {saving ? <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> : null}
            {editing ? 'Save Changes' : 'Add Lead'}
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
          <label className="form-label">Lead Name</label>
          <input className="form-input" value={form.name} onChange={up('name')} placeholder="Person or company name" />
        </div>
        <div>
          <label className="form-label">Email</label>
          <input className="form-input" type="email" value={form.email} onChange={up('email')} placeholder="email@example.com" />
        </div>
        <div>
          <label className="form-label">Phone</label>
          <input className="form-input" value={form.phone} onChange={up('phone')} placeholder="+91 98765 43210" />
        </div>
        <div>
          <label className="form-label">Source</label>
          <select className="form-select" value={form.source} onChange={up('source')}>
            {SOURCES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label">Date</label>
          <input className="form-input" type="date" value={form.date} onChange={up('date')} />
        </div>
        <div>
          <label className="form-label">Status</label>
          <select className="form-select" value={form.status} onChange={up('status')}>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Notes</label>
          <textarea className="form-textarea" rows={3} value={form.notes} onChange={up('notes')} placeholder="Any relevant notes…" />
        </div>
      </div>
    </Modal>
  )
}
