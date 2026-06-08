import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

const OrderModal = ({ isOpen, onClose, onSave, clients = [] }) => {
  const [clientId, setClientId] = useState('');
  const [type, setType] = useState('commande');
  const [status, setStatus] = useState('brouillon');
  const [lines, setLines] = useState([
    { productName: '', quantity: 1, unitPrice: '' }
  ]);
  const [error, setError] = useState('');
  const [orderTotal, setOrderTotal] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setClientId(clients[0]?.id || '');
      setType('commande');
      setStatus('brouillon');
      setLines([{ productName: '', quantity: 1, unitPrice: '' }]);
      setError('');
    }
  }, [isOpen, clients]);

  // Recalculate order total whenever lines change
  useEffect(() => {
    const total = lines.reduce((sum, line) => {
      const qty = parseInt(line.quantity) || 0;
      const price = parseFloat(line.unitPrice) || 0;
      return sum + (qty * price);
    }, 0);
    setOrderTotal(total);
  }, [lines]);

  if (!isOpen) return null;

  const handleAddLine = () => {
    setLines([...lines, { productName: '', quantity: 1, unitPrice: '' }]);
  };

  const handleRemoveLine = (index) => {
    if (lines.length === 1) {
      setError('An order must contain at least one product line.');
      return;
    }
    const newLines = lines.filter((_, idx) => idx !== index);
    setLines(newLines);
    setError('');
  };

  const handleLineChange = (index, field, value) => {
    const newLines = [...lines];
    newLines[index][field] = value;
    setLines(newLines);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!clientId) {
      setError('Please select a client.');
      return;
    }

    // Validation
    for (const [idx, line] of lines.entries()) {
      if (!line.productName.trim()) {
        setError(`Product name is empty on line ${idx + 1}.`);
        return;
      }
      const qty = parseInt(line.quantity);
      if (isNaN(qty) || qty < 1) {
        setError(`Quantity must be at least 1 on line ${idx + 1}.`);
        return;
      }
      const price = parseFloat(line.unitPrice);
      if (isNaN(price) || price < 0) {
        setError(`Price must be a positive number on line ${idx + 1}.`);
        return;
      }
    }

    const payload = {
      clientId: parseInt(clientId),
      type,
      status,
      lines: lines.map(line => ({
        productName: line.productName,
        quantity: parseInt(line.quantity),
        unitPrice: parseFloat(line.unitPrice)
      }))
    };

    onSave(payload);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '750px' }}>
        <div className="modal-header">
          <h3>Create New Order / Quote</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-muted))' }}>
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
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

            {/* General Info */}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Client</label>
                <select 
                  className="form-control"
                  value={clientId} 
                  onChange={(e) => setClientId(e.target.value)}
                  required
                >
                  <option value="" disabled>Select a client...</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Type</label>
                <select 
                  className="form-control"
                  value={type} 
                  onChange={(e) => setType(e.target.value)}
                  required
                >
                  <option value="commande">Commande (Order)</option>
                  <option value="devis">Devis (Quote)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select 
                  className="form-control"
                  value={status} 
                  onChange={(e) => setStatus(e.target.value)}
                  required
                >
                  <option value="brouillon">Brouillon (Draft)</option>
                  <option value="en attente">En attente (Pending)</option>
                  <option value="validé">Validé (Approved)</option>
                  <option value="traité">Traité (Processed)</option>
                </select>
              </div>
            </div>

            {/* Lines section */}
            <div>
              <div style={{
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                marginBottom: '1rem',
                borderBottom: '1px solid hsl(var(--border-color))',
                paddingBottom: '0.5rem'
              }}>
                <label className="form-label">Line Items</label>
                <button type="button" className="btn btn-secondary" onClick={handleAddLine} style={{
                  padding: '0.375rem 0.75rem',
                  fontSize: '0.8125rem'
                }}>
                  <Plus size={14} /> Add Product
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {lines.map((line, index) => (
                  <div key={index} style={{
                    display: 'grid',
                    gridTemplateColumns: '3fr 1.2fr 1.5fr 1.5fr auto',
                    gap: '0.75rem',
                    alignItems: 'center'
                  }}>
                    <input 
                      type="text"
                      className="form-control"
                      placeholder="Product description"
                      value={line.productName}
                      onChange={(e) => handleLineChange(index, 'productName', e.target.value)}
                      required
                    />
                    <input 
                      type="number"
                      className="form-control"
                      placeholder="Qty"
                      min="1"
                      value={line.quantity}
                      onChange={(e) => handleLineChange(index, 'quantity', e.target.value)}
                      required
                    />
                    <input 
                      type="number"
                      className="form-control"
                      placeholder="Unit Price (Dhs)"
                      step="0.01"
                      min="0.00"
                      value={line.unitPrice}
                      onChange={(e) => handleLineChange(index, 'unitPrice', e.target.value)}
                      required
                    />
                    <div className="form-control" style={{
                      background: 'hsl(var(--bg-card-hover) / 0.5)',
                      border: '1px solid transparent',
                      textAlign: 'right',
                      fontWeight: 600
                    }}>
                      {((parseInt(line.quantity) || 0) * (parseFloat(line.unitPrice) || 0)).toFixed(2)} Dhs
                    </div>
                    <button type="button" className="btn btn-secondary" onClick={() => handleRemoveLine(index)} style={{
                      padding: '0.75rem',
                      borderColor: 'hsl(var(--color-danger) / 0.3)',
                      color: 'hsl(var(--color-danger))'
                    }}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Overall Calculation Summary */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              borderTop: '1px solid hsl(var(--border-color))',
              paddingTop: '1.25rem',
              marginTop: '0.5rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <span style={{ color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Total Order Value:</span>
                <span style={{
                  fontSize: '1.5rem',
                  fontWeight: 800,
                  color: 'hsl(var(--secondary))',
                  background: 'hsl(var(--secondary) / 0.08)',
                  padding: '0.25rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid hsl(var(--secondary) / 0.2)'
                }}>
                  {orderTotal.toFixed(2)} Dhs
                </span>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Order
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderModal;
