import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import visitService from '../services/visitService';
import clientService from '../services/clientService';
import VisitModal from '../components/VisitModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { Plus, Calendar, Edit2, Trash2, Filter, Eye, Download } from 'lucide-react';
import { exportToCSV } from '../utils/csvExport';

const Visits = () => {
  const { user } = useAuth();
  const [visits, setVisits] = useState([]);
  const [clients, setClients] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);

  // Filters
  const [status, setStatus] = useState('');
  const [clientId, setClientId] = useState('');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVisit, setEditingVisit] = useState(null);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchVisits = async () => {
    setLoading(true);
    try {
      const offset = (page - 1) * limit;
      const data = await visitService.getVisits({ status, clientId, limit, offset });
      setVisits(data.data);
      setTotal(data.total);
    } catch (error) {
      console.error('Failed to load visits:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const response = await clientService.getClients({ limit: 100 });
      setClients(response.data);
    } catch (error) {
      console.error('Failed to load clients:', error);
    }
  };

  useEffect(() => { fetchVisits(); }, [status, clientId, page, limit]);
  useEffect(() => { fetchClients(); }, []);

  const [isReadOnlyMode, setIsReadOnlyMode] = useState(false);

  const handleOpenLogModal = () => { setEditingVisit(null); setIsReadOnlyMode(false); setIsModalOpen(true); };
  const handleOpenEditModal = (visit) => { setEditingVisit(visit); setIsReadOnlyMode(false); setIsModalOpen(true); };
  const handleOpenDetailsModal = (visit) => { setEditingVisit(visit); setIsReadOnlyMode(true); setIsModalOpen(true); };

  const handleSaveVisit = async (visitData, photoFiles) => {
    try {
      if (editingVisit) {
        await visitService.updateVisit(editingVisit.id, visitData, photoFiles);
      } else {
        await visitService.createVisit(visitData, photoFiles);
      }
      setIsModalOpen(false);
      fetchVisits();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save visit.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await visitService.deleteVisit(deleteTarget.id);
      fetchVisits();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete visit.');
    } finally {
      setDeleteTarget(null);
    }
  };

  // Only COMMERCIAL can create/edit visits
  const canCreate = user.role === 'COMMERCIAL';

  const handleExportCSV = () => {
    const headers = ['Date', 'Client', 'Code Client', 'Commercial', 'Objectif', 'Résultat', 'Raison Non-Commande', 'Observations'];
    const dataToExport = visits.map(v => [
      v.date,
      v.client ? v.client.name : '',
      v.client ? v.client.code : '',
      v.user ? `${v.user.firstName} ${v.user.lastName}` : '',
      v.purpose,
      v.status === 'commande' ? 'ORDER' : 'NO ORDER',
      v.nonOrderReason || '',
      v.comment || ''
    ]);
    exportToCSV(dataToExport, headers, 'visites_export.csv');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h1>Journal des Visites</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
            <button className="btn btn-secondary" onClick={handleExportCSV}>
              <Download size={16} /> Exporter en CSV
            </button>
          )}
          {canCreate && (
            <button className="btn btn-primary" onClick={handleOpenLogModal}>
              <Plus size={16} /> Enregistrer une Visite
            </button>
          )}
        </div>
      </div>
      <p className="page-subtitle">Suivi des interactions commerciales et résultats de visites</p>

      {/* ── STICKY Filters Bar ── */}
      <div className="sticky-filter-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexGrow: 1, minWidth: '180px' }}>
          <Filter size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <select className="form-control" style={{ flexGrow: 1 }} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
            <option value="">Tous les résultats</option>
            <option value="commande">Commande (Ordre passé)</option>
            <option value="non-commande">Non-commande</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexGrow: 1, minWidth: '200px' }}>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>Client :</span>
          <select className="form-control" style={{ flexGrow: 1 }} value={clientId} onChange={e => { setClientId(e.target.value); setPage(1); }}>
            <option value="">Tous les clients</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
          </select>
        </div>

        <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 500, whiteSpace: 'nowrap' }}>
          {total} visite{total !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Visits Table */}
      <div className="glass-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Chargement...</div>
        ) : visits.length > 0 ? (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Client</th>
                  <th>Commercial</th>
                  <th>Objectif</th>
                  <th>Résultat</th>
                  <th>Raison non-commande</th>
                  <th>Observations</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visits.map(visit => (
                  <tr key={visit.id}>
                    <td style={{ fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Calendar size={14} style={{ color: 'var(--color-gold)' }} />
                        {visit.date}
                      </div>
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {visit.client ? `${visit.client.name} (${visit.client.code})` : '—'}
                    </td>
                    <td>{visit.user ? `${visit.user.firstName} ${visit.user.lastName}` : '—'}</td>
                    <td><span className="badge badge-info" style={{ fontSize: '0.7rem', textTransform: 'capitalize' }}>{visit.purpose}</span></td>
                    <td>
                      <span className={`badge ${visit.status === 'commande' ? 'badge-success' : 'badge-danger'}`}>
                        {visit.status === 'commande' ? 'ORDER' : 'NO ORDER'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--color-danger)', fontStyle: 'italic', fontSize: '0.8125rem' }}>
                      {visit.nonOrderReason || '—'}
                    </td>
                    <td style={{ maxWidth: '260px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      {visit.comment || <span>—</span>}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary" style={{ padding: '0.5rem', color: 'var(--color-gold)' }} onClick={() => handleOpenDetailsModal(visit)}>
                          <Eye size={14} />
                        </button>
                        {canCreate && (
                          <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={() => handleOpenEditModal(visit)}>
                            <Edit2 size={14} />
                          </button>
                        )}
                        <button className="btn btn-secondary" style={{ padding: '0.5rem', color: 'var(--color-danger)' }}
                          onClick={() => setDeleteTarget({ id: visit.id, name: `Visite – ${visit.client?.name || ''} le ${visit.date}` })}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)', background: 'rgba(10, 17, 26, 0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Afficher par page :</span>
                <select 
                  className="form-control" 
                  style={{ width: '70px', padding: '0.3rem' }}
                  value={limit}
                  onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
                >
                  <option value={15}>15</option>
                  <option value={30}>30</option>
                  <option value={45}>45</option>
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button 
                  className="btn btn-secondary" 
                  disabled={page === 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  style={{ padding: '0.4rem 0.8rem' }}
                >
                  Précédent
                </button>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  Page {page} sur {Math.max(1, Math.ceil(total / limit))}
                </span>
                <button 
                  className="btn btn-secondary" 
                  disabled={page >= Math.ceil(total / limit)}
                  onClick={() => setPage(p => p + 1)}
                  style={{ padding: '0.4rem 0.8rem' }}
                >
                  Suivant
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Aucune visite enregistrée. {canCreate && 'Cliquez sur "Enregistrer une Visite" pour commencer.'}
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        itemName={deleteTarget?.name}
        message="Voulez-vous vraiment supprimer définitivement cette visite ? Cette action est irréversible."
      />

      {/* Visit Create/Edit/Details Modal */}
      <VisitModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveVisit}
        visit={editingVisit}
        clients={clients}
        isReadOnly={isReadOnlyMode}
      />
    </div>
  );
};

export default Visits;
