import { useState } from 'react'
import { ref, set, push } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'

export default function Modal({ onClose }) {
  const [duration, setDuration] = useState('1')
  const [saving, setSaving] = useState(false)
  const { session } = useAuth()

  function commitProtocol() {
    const cycles = parseInt(duration)
    if (!cycles || cycles < 1) return

    setSaving(true)
    const id = 'SHAX-' + Math.random().toString(36).substring(2, 11).toUpperCase()
    const horizon = Math.floor(Date.now() / 1000) + cycles * 86400

    set(ref(db, 'licenses/' + id), {
      status: 'active',
      expiry: horizon,
      hwid: 'null',
      created: Math.floor(Date.now() / 1000),
      payment_status: 'unpaid',
      origin: session.id,
      days: cycles,
    })
      .then(() => {
        return push(ref(db, 'bot_logs'), {
          operator: session.id,
          payload: id,
          duration: cycles,
          temporal: Date.now(),
        })
      })
      .then(() => {
        setSaving(false)
        onClose()
        alert('PROTOCOL COMMITTED: ' + id)
      })
      .catch((err) => {
        setSaving(false)
        alert('COMMIT FAILED: ' + err.message)
      })
  }

  return (
    <div className="modal-wrap" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-body fade-in">
        <h2 style={{ fontSize: '28px', marginBottom: '10px' }}>Initialize Protocol</h2>
        <p className="small-text" style={{ marginBottom: '35px' }}>
          Define parameters for the new authorization key.
        </p>

        <div className="input-group">
          <label>Temporal Cycle (Duration)</label>
          <select value={duration} onChange={(e) => setDuration(e.target.value)}>
            <option value="1">1 Solar Cycle (Day)</option>
            <option value="7">7 Solar Cycles (Week)</option>
            <option value="30">30 Solar Cycles (Month)</option>
            <option value="365">365 Solar Cycles (Year)</option>
            <option value="9999">Infinite Timeline (Lifetime)</option>
          </select>
        </div>

        <button className="btn-primary" onClick={commitProtocol} disabled={saving}>
          {saving ? 'Committing...' : 'Commit to Hive'}
        </button>
        <button className="btn-secondary" onClick={onClose}>
          Abort
        </button>
      </div>
    </div>
  )
}
