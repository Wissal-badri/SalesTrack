import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import visitService from '../services/visitService';
import clientService from '../services/clientService';
import VisitModal from '../components/VisitModal';
import { Plus, Calendar, CheckCircle, AlertCircle, Edit2, Trash2 } from 'lucide-react';

const Visits = () => {
  const { user } = useAuth();
  const [visits, setVisits] = useState([]);
  const [clients, setClients] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [status, setStatus] = useState('');
  const [clientId, setClientId] = useState('');

  // Modal control
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVisit, setEditingVisit] = useState(null);

  const fetchVisits = async () => {
    setLoading(true);
    try {
      const data = await visitService.getVisits({ status, clientId });
      setVisits(data.data);
      setTotal(data.total);
    } catch (error) {
      console.error('Failed to load visits log:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      // Fetch all clients available to the logged-in user
      const response = await clientService.getClients({ limit: 100 });
      setClients(response.data);
    } catch (error) {
      console.error('Failed to load clients dropdown list:', error);
    }
  };

  useEffect(() => {
    fetchVisits();
  }, [status, clientId]);

  useEffect(() => {
    fetchClients();
  }, []);

  const handleOpenLogModal = () => {
    setEditingVisit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (visit) => {
    setEditingVisit(visit);
    setIsModalOpen(true);
  };

  const handleSaveVisit = async (visitData) => {
    try {
      if (editingVisit) {
        await visitService.updateVisit(editingVisit.id, visitData);
      } else {
        await visitService.createVisit(visitData);
      }
      setIsModalOpen(false);
      fetchVisits();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save visit.');
    }
  };

  const handleDeleteVisit = async (id) => {
    if (window.confirm('Delete this visit log permanently?')) {
      try {
        await visitService.deleteVisit(id);
        fetchVisits();
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to delete visit.');
      }
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h1>Visits Log</h1>
        <button className="btn btn-primary" onClick={handleOpenLogModal}>
          <Plus size={16} /> Log a Visit
        </button>
      </div>
      <p className="page-subtitle">Track commercial interactions and meeting outcomes</p>

      {/* Filters */}
      <div className="glass-card" style={{
        display: 'flex',
        gap: '1.25rem',
        alignItems: 'center',
        flexWrap: 'wrap',
        marginBottom: '2rem',
        padding: '1rem 1.5rem'
      }}>
        {/* Outcome status filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: '220px' }}>
          <span style={{ fontSize: '0.875rem', color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Outcome:</span>
          <select
            className="form-control"
            style={{ flexGrow: 1 }}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All Outcomes</option>
            <option value="commande">Commande (Order Placed)</option>
            <option value="non-commande">Non-commande (No Order)</option>
          </select>
        </div>

        {/* Client filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: '220px' }}>
          <span style={{ fontSize: '0.875rem', color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Client:</span>
          <select
            className="form-control"
            style={{ flexGrow: 1 }}
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
          >
            <option value="">All Clients</option>
            {clients.map(c => (
              <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
            ))}
          </select>
        </div>

        <div style={{ color: 'hsl(var(--text-muted))', fontSize: '0.875rem', fontWeight: 500, marginLeft: 'auto' }}>
          {total} log{total !== 1 ? 's' : ''} recorded
        </div>
      </div>

      {/* Visits Table */}
      <div className="glass-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'hsl(var(--text-muted))' }}>
            Loading visit logs...
          </div>
        ) : visits.length > 0 ? (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Client</th>
                  <th>Commercial Rep</th>
                  <th>Purpose</th>
                  <th>Outcome</th>
                  <th>Reason for No Order</th>
                  <th>Observations / Comments</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visits.map(visit => (
                  <tr key={visit.id}>
                    <td style={{ fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Calendar size={14} style={{ color: 'hsl(var(--primary))' }} />
                        {visit.date}
                      </div>
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {visit.client ? `${visit.client.name} (${visit.client.code})` : '—'}
                    </td>
                    <td>
                      {visit.user ? `${visit.user.firstName} ${visit.user.lastName}` : '—'}
                    </td>
                    <td><span className="badge badge-info">{visit.purpose}</span></td>
                    <td>
                      <span className={`badge ${visit.status === 'commande' ? 'badge-success' : 'badge-danger'}`}>
                        {visit.status === 'commande' ? 'Order' : 'No Order'}
                      </span>
                    </td>
                    <td style={{ color: 'hsl(var(--color-danger))', fontStyle: 'italic' }}>
                      {visit.nonOrderReason || '—'}
                    </td>
                    <td style={{ maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {visit.comment || <span style={{ color: 'hsl(var(--text-muted))' }}>No comment</span>}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={() => handleOpenEditModal(visit)}>
                          <Edit2 size={14} />
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '0.5rem', color: 'hsl(var(--color-danger))' }} onClick={() => handleDeleteVisit(visit.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'hsl(var(--text-muted))' }}>
            No visit logs recorded yet. Click "Log a Visit" to add one.
          </div>
        )}
      </div>

      {/* Visit Edit/Create Modal */}
      <VisitModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveVisit}
        visit={editingVisit}
        clients={clients}
      />
    </div>
  );
};

export default Visits;
