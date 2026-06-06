import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const VisitModal = ({ isOpen, onClose, onSave, visit = null, clients = [] }) => {
  const [clientId, setClientId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [purpose, setPurpose] = useState('suivi client');
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState('commande');
  const [nonOrderReason, setNonOrderReason] = useState('');
  const [error, setError] = useState('');

  const purposes = [
    'prise de commande',
    'suivi client',
    'recouvrement',
    'visibilité marque',
    'implantation produit',
    'négociation',
    'livraison',
    'relance',
    'autre'
  ];

  const nonOrderReasons = [
    'stock non écoulé',
    'prix trop élevé',
    'client absent',
    'trop de stock',
    'baisse activité',
    'changement fournisseur',
    'attente validation',
    'problème livraison',
    'autre'
  ];

  useEffect(() => {
    if (visit) {
      setClientId(visit.clientId || '');
      setDate(visit.date || new Date().toISOString().split('T')[0]);
      setPurpose(visit.purpose || 'suivi client');
      setComment(visit.comment || '');
      setStatus(visit.status || 'commande');
      setNonOrderReason(visit.nonOrderReason || '');
    } else {
      setClientId(clients[0]?.id || '');
      setDate(new Date().toISOString().split('T')[0]);
      setPurpose('suivi client');
      setComment('');
      setStatus('commande');
      setNonOrderReason('');
    }
    setError('');
  }, [visit, isOpen, clients]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!clientId) {
      setError('Please select a client.');
      return;
    }

    const payload = {
      clientId: parseInt(clientId),
      date,
      purpose,
      comment,
      status,
      nonOrderReason: status === 'non-commande' ? nonOrderReason : null
    };

    onSave(payload);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '500px' }}>
        <div className="modal-header">
          <h3>{visit ? 'Edit Visit Log' : 'Log New Visit'}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-muted))' }}>
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {error && (
              <div style={{
                background: 'hsl(var(--color-danger) / 0.1)',
                border: '1px solid hsl(var(--color-danger) / 0.3)',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-sm)',
                color: 'hsl(var(--color-danger))',
                fontSize: '0.875rem'
              }}>
                {error}
              </div>
            )}

            {/* Client Selection */}
            <div className="form-group">
              <label className="form-label">Client</label>
              <select 
                className="form-control"
                value={clientId} 
                onChange={(e) => setClientId(e.target.value)}
                disabled={!!visit}
                required
              >
                <option value="" disabled>Select a client...</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                ))}
              </select>
            </div>

            {/* Visit Date */}
            <div className="form-group">
              <label className="form-label">Date</label>
              <input 
                type="date" 
                className="form-control"
                value={date} 
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            {/* Purpose */}
            <div className="form-group">
              <label className="form-label">Purpose</label>
              <select 
                className="form-control"
                value={purpose} 
                onChange={(e) => setPurpose(e.target.value)}
                required
              >
                {purposes.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            {/* Status (Order vs No Order) */}
            <div className="form-group">
              <label className="form-label">Outcome Status</label>
              <select 
                className="form-control"
                value={status} 
                onChange={(e) => setStatus(e.target.value)}
                required
              >
                <option value="commande">Commande (Order Placed)</option>
                <option value="non-commande">Non-commande (No Order Placed)</option>
              </select>
            </div>

            {/* Non-order Reason - Conditional on status */}
            {status === 'non-commande' && (
              <div className="form-group" style={{
                animation: 'fadeIn 0.2s ease-out'
              }}>
                <label className="form-label">Reason for No Order</label>
                <select 
                  className="form-control"
                  value={nonOrderReason} 
                  onChange={(e) => setNonOrderReason(e.target.value)}
                  required
                >
                  <option value="" disabled>Select reason...</option>
                  {nonOrderReasons.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Comments */}
            <div className="form-group">
              <label className="form-label">Comments / Notes</label>
              <textarea 
                className="form-control"
                rows="4"
                placeholder="Log visit observations..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {visit ? 'Save Changes' : 'Log Visit'}
            </button>
          </div>
        </form>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />
    </div>
  );
};

export default VisitModal;
