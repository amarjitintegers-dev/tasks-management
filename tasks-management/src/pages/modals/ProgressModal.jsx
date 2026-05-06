import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import { tasksApi } from '../../api/client'

const STATUSES = ['Not Started', 'In Progress', 'Review', 'Blocker', 'Completed']

export default function ProgressModal({ task, onClose, onSaved }) {
  const [status, setStatus]     = useState(task.status)
  const [progress, setProgress] = useState(task.progress ?? 0)
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState('')

  async function save() {
    setSaving(true)
    setError('')
    try {
      await tasksApi.progress(task.id, { status, progress })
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
      title="Update Progress"
      maxWidth={380}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="btn-primary" onClick={save} disabled={saving}>
            {saving ? <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> : <i className="fa-solid fa-check" />}
            Save
          </button>
        </>
      }
    >
      <p style={{ fontSize: 13, color: 'var(--color-ink-muted)', lineHeight: 1.5, marginBottom: 4 }}>
        {task.description}
      </p>

      {error && <div className="form-error"><i className="fa-solid fa-circle-exclamation" />{error}</div>}

      <div>
        <label className="form-label">Status</label>
        <select className="form-select" value={status} onChange={e => setStatus(e.target.value)}>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <label className="form-label" style={{ margin: 0 }}>Progress</label>
          <span style={{ fontWeight: 800, fontSize: 20, color: 'var(--color-brand)' }}>{progress}%</span>
        </div>
        <input
          type="range" min={0} max={100} step={5}
          value={progress}
          onChange={e => setProgress(Number(e.target.value))}
          className="progress-slider"
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--color-ink-soft)', marginTop: 4 }}>
          <span>0%</span><span>50%</span><span>100%</span>
        </div>
      </div>
    </Modal>
  )
}
