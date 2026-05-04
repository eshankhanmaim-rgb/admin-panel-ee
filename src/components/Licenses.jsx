import { useState, useEffect, useCallback } from 'react'
import { ref, onValue, update, remove } from 'firebase/database'
import { db } from '../firebase'
import Modal from './Modal'

export default function Licenses() {
  const [licenses, setLicenses] = useState([])
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    const unsub = onValue(ref(db, 'licenses'), (snap) => {
      const data = snap.val()
      if (!data) {
        setLicenses([])
        return
      }
      const arr = Object.entries(data).map(([key, val]) => ({ id: key, ...val }))
      setLicenses(arr)
    })
    return () => unsub()
  }, [])

  const activateLicense = useCallback((id) => {
    update(ref(db, 'licenses/' + id), { status: 'active' }).catch((err) =>
      alert('ACTIVATE FAILED: ' + err.message)
    )
  }, [])

  const banLicense = useCallback((id) => {
    update(ref(db, 'licenses/' + id), { status: 'banned' }).catch((err) =>
      alert('BAN FAILED: ' + err.message)
    )
  }, [])

  const deleteLicense = useCallback((id) => {
    if (confirm('Purge Identity?')) {
      remove(ref(db, 'licenses/' + id)).catch((err) =>
        alert('DELETE FAILED: ' + err.message)
      )
    }
  }, [])

  const togglePayment = useCallback((id, current) => {
    const next = current === 'paid' ? 'unpaid' : 'paid'
    update(ref(db, 'licenses/' + id), { payment_status: next }).catch((err) =>
      alert('PAYMENT UPDATE FAILED: ' + err.message)
    )
  }, [])

  return (
    <div id="view-licenses" className="view-panel">
      <div className="view-header">
        <div>
          <h1>Protocol Registry</h1>
          <p className="small-text">Managing active authorization matrix</p>
        </div>
        <button
          className="btn-primary"
          style={{ width: 'auto', padding: '12px 24px' }}
          onClick={() => setShowModal(true)}
        >
          Initialize New Protocol
        </button>
      </div>

      <div className="glass-card">
        <table>
          <thead>
            <tr>
              <th>Protocol ID</th>
              <th>Status</th>
              <th>Settlement</th>
              <th>Fingerprint</th>
              <th>Duration / Note</th>
              <th>Command</th>
            </tr>
          </thead>
          <tbody>
            {licenses.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-dim)' }}>
                  No active protocols in the registry.
                </td>
              </tr>
            )}
            {licenses.map((d) => {
              const settlement = d.payment_status || 'unpaid'
              const days = d.days || 'N/A'
              const note = d.note || ''
              const meta = note ? `${days}d — ${note}` : `${days}d`

              return (
                <tr key={d.id} className="fade-in">
                  <td
                    style={{
                      fontFamily: 'monospace',
                      fontWeight: 800,
                      color: 'var(--primary)',
                      wordBreak: 'break-all',
                    }}
                  >
                    {d.id}
                    <br />
                    <small style={{ color: 'rgba(255,255,255,0.2)' }}>
                      OP: {d.origin}
                    </small>
                  </td>
                  <td>
                    <span className={'badge bg-' + (d.status || 'active')}>{d.status || 'active'}</span>
                  </td>
                  <td>
                    <span className={'badge bg-' + settlement}>{settlement}</span>
                    <button
                      className="action-icon owner-only"
                      style={{ marginLeft: '8px' }}
                      onClick={() => togglePayment(d.id, settlement)}
                      title="Toggle Payment"
                    >
                      T
                    </button>
                  </td>
                  <td
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '10px',
                      opacity: 0.5,
                    }}
                  >
                    {d.hwid === 'null' ? 'ACCESS_OPEN' : d.hwid}
                  </td>
                  <td style={{ fontSize: '12px', color: 'var(--text-dim)' }}>
                    {meta}
                  </td>
                  <td>
                    <button
                      className="action-icon"
                      onClick={() => activateLicense(d.id)}
                      title="Revive"
                    >
                      A
                    </button>
                    <button
                      className="action-icon"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => deleteLicense(d.id)}
                      title="Purge"
                    >
                      X
                    </button>
                    <button
                      className="action-icon"
                      onClick={() => banLicense(d.id)}
                      title="Ban"
                    >
                      B
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {showModal && <Modal onClose={() => setShowModal(false)} />}
    </div>
  )
}
