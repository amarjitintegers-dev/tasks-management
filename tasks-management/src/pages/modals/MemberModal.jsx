import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import { usersApi } from '../../api/client'
import { useApp } from '../../context/AppContext'

const ROLES = ['admin','manager','lead','user']
const COMPANIES = ['Umang Global','Consumer','Integers']

const BLANK = { name: '', email: '', password: '', role: 'user', status: 'Active', companies: ['Umang Global'] }

export default function MemberModal({ user, onClose, onSaved }) {
  const { currentUser, can } = useApp()
  const editing = !!user
  const [form, setForm] = useState(user ? { ...user, password: '' } : { ...BLANK })
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')

  const up = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  function toggleCompany(co) {
    setForm(f => ({
      ...f,
      companies: f.companies.includes(co)
        ? f.companies.filter(c => c !== co)
        : [...f.companies, co],
    }))
  }

  async function save() {
    if (!form.name.trim() || !form.email.trim()) { setError('Name and email are required.'); return }
    if (!editing && !form.password) { setError('Password is required for new members.'); return }
    setSaving(true); setError('')
    try {
      const payload = { ...form }
      if (!payload.password) delete payload.password   // don't send empty password on edit
      editing ? await usersApi.update(user.id, payload) : await usersApi.create(payload)
      onSaved(); onClose()
    } catch (e) {
      setError(e.message)
    } finally { setSaving(false) }
  }

  return (
    <Modal
      onClose={onClose}
      title={editing ? 'Edit Member' : 'Add Member'}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="btn-primary" onClick={save} disabled={saving}>
            {saving ? <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> : null}
            {editing ? 'Save Changes' : 'Add Member'}
          </button>
        </>
      }
    >
      {error && <div className="form-error"><i className="fa-solid fa-circle-exclamation" />{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div>
          <label className="form-label">Full Name</label>
          <input className="form-input" value={form.name} onChange={up('name')} placeholder="Full name" />
        </div>
        <div>
          <label className="form-label">Email</label>
          <input className="form-input" type="email" value={form.email} onChange={up('email')} placeholder="work@email.com" />
        </div>
        <div>
          <label className="form-label">Role</label>
          <select className="form-select" value={form.role} onChange={up('role')}>
            {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label">Status</label>
          <select className="form-select" value={form.status} onChange={up('status')}>
            <option>Active</option><option>Inactive</option>
          </select>
        </div>

        {/* Password — always show for new; show for edit only if admin */}
        {(!editing || can('reset-password')) && (
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">{editing ? 'Reset Password (blank = keep current)' : 'Password'}</label>
            <input className="form-input" type="password" value={form.password} onChange={up('password')} placeholder={editing ? 'New password…' : 'Set a password'} />
          </div>
        )}

        {/* Companies */}
        <div style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Company Access</label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {COMPANIES.map(co => (
              <label key={co} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 13 }}>
                <input
                  type="checkbox"
                  checked={form.companies?.includes(co) ?? false}
                  onChange={() => toggleCompany(co)}
                  style={{ accentColor: 'var(--color-brand)', width: 15, height: 15 }}
                />
                {co}
              </label>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  )
}
