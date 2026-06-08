import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import clientService from '../services/clientService';
import userService from '../services/userService';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { Plus, Search, Edit2, Trash2, Eye, X, Filter, Download } from 'lucide-react';
import { exportToCSV } from '../utils/csvExport';

const Clients = () => {
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [commercials, setCommercials] = useState([]);

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [limit] = useState(50);
  const [offset] = useState(0);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [viewClient, setViewClient] = useState(null);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, name }

  // Form states
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [canal, setCanal] = useState('ON-trade');
  const [category, setCategory] = useState('CHR');
  const [assignedUserId, setAssignedUserId] = useState('');
  const [clientStatus, setClientStatus] = useState('prospect');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const fetchClients = async () => {
    setLoading(true);
    try {
      const data = await clientService.getClients({ search, status, limit, offset });
      setClients(data.data);
      setTotal(data.total);
    } catch (error) {
      console.error('Failed to load clients:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchClients(); }, [search, status]);

  useEffect(() => {
    const loadCommercials = async () => {
      if (user.role === 'ADMIN' || user.role === 'MANAGER') {
        try {
          const usersList = await userService.getUsers();
          setCommercials(usersList.filter(u => u.role === 'COMMERCIAL'));
        } catch (error) { console.error('Failed to load commercials:', error); }
      }
    };
    loadCommercials();
  }, [user]);

  const handleOpenCreateModal = () => {
    setSelectedClient(null);
    setCode(`CL${Math.floor(100 + Math.random() * 900)}`);
    setName(''); setCity(''); setCanal('ON-trade'); setCategory('CHR');
    setAssignedUserId(user.role === 'COMMERCIAL' ? user.id : '');
    setClientStatus('prospect'); setNotes(''); setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (client) => {
    setSelectedClient(client);
    setCode(client.code); setName(client.name); setCity(client.city || '');
    setCanal(client.canal || 'ON-trade'); setCategory(client.category || 'CHR');
    setAssignedUserId(client.assignedUserId || ''); setClientStatus(client.status);
    setNotes(client.notes || ''); setFormError('');
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await clientService.deleteClient(deleteTarget.id);
      fetchClients();
    } catch (error) {
      alert(error.response?.data?.message || 'Delete operation failed.');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleSaveClient = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!code || !name) { setFormError('Code and Name are required fields.'); return; }
    const payload = { code, name, city, canal, category, assignedUserId: assignedUserId ? parseInt(assignedUserId) : null, status: clientStatus, notes };
    try {
      if (selectedClient) {
        await clientService.updateClient(selectedClient.id, payload);
      } else {
        await clientService.createClient(payload);
      }
      setIsModalOpen(false);
      fetchClients();
    } catch (error) {
      setFormError(error.response?.data?.message || 'Failed to save client.');
    }
  };

  const handleExportCSV = () => {
    const headers = ['Code Client', 'Nom Client', 'Ville', 'Canal', 'Catégorie', 'Commercial Assigné', 'Statut', 'Notes'];
    const dataToExport = clients.map(c => [
      c.code,
      c.name,
      c.city || '',
      c.canal || '',
      c.category || '',
      c.assignedUser ? `${c.assignedUser.firstName} ${c.assignedUser.lastName}` : 'Non assigné',
      c.status,
      c.notes || ''
    ]);
    exportToCSV(dataToExport, headers, 'clients_export.csv');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h1>Base de Clients</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
            <button className="btn btn-secondary" onClick={handleExportCSV}>
              <Download size={16} /> Exporter en CSV
            </button>
          )}
          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={16} /> Ajouter un Client
          </button>
        </div>
      </div>
      <p className="page-subtitle">Gérez vos prospects et relations commerciales actives</p>

      {/* ── STICKY Filters Panel ── */}
      <div className="sticky-filter-bar">
        <div style={{ position: 'relative', flexGrow: 1, minWidth: '200px' }}>
          <input
            type="text"
            className="form-control"
            style={{ width: '100%', paddingLeft: '2.5rem' }}
            placeholder="Rechercher par nom, code ou ville..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: '200px' }}>
          <Filter size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <select className="form-control" style={{ flexGrow: 1 }} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Tous les statuts</option>
            <option value="actif">Actif</option>
            <option value="inactif">Inactif</option>
            <option value="prospect">Prospect</option>
          </select>
        </div>

        <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 500, whiteSpace: 'nowrap' }}>
          {total} résultat{total !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Main Table */}
      <div className="glass-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Chargement...</div>
        ) : clients.length > 0 ? (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Nom</th>
                  <th>Ville</th>
                  <th>Canal</th>
                  <th>Catégorie</th>
                  <th>Commercial assigné</th>
                  <th>Statut</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.map(client => (
                  <tr key={client.id}>
                    <td style={{ fontWeight: 600, color: 'var(--color-gold)' }}>{client.code}</td>
                    <td style={{ fontWeight: 600 }}>{client.name}</td>
                    <td>{client.city || '—'}</td>
                    <td><span className="badge badge-info" style={{ fontSize: '0.7rem' }}>{client.canal || '—'}</span></td>
                    <td>{client.category || '—'}</td>
                    <td>
                      {client.assignedUser
                        ? `${client.assignedUser.firstName} ${client.assignedUser.lastName}`
                        : <span style={{ color: 'var(--text-muted)' }}>Non assigné</span>
                      }
                    </td>
                    <td>
                      <span className={`badge ${client.status === 'actif' ? 'badge-success' : client.status === 'inactif' ? 'badge-danger' : 'badge-warning'}`}>
                        {client.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={() => setViewClient(client)}>
                          <Eye size={14} />
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={() => handleOpenEditModal(client)}>
                          <Edit2 size={14} />
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '0.5rem', color: 'var(--color-danger)' }}
                          onClick={() => setDeleteTarget({ id: client.id, name: client.name })}>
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
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Aucun client trouvé. Cliquez sur "Ajouter un Client" pour commencer.
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        itemName={deleteTarget?.name}
        message="Voulez-vous vraiment supprimer définitivement ce client ? Toutes ses visites et commandes associées seront également supprimées."
      />

      {/* View Details Modal */}
      {viewClient && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3>Détails du Client</h3>
              <button onClick={() => setViewClient(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                ['Code', <span style={{ fontWeight: 600, color: 'var(--color-gold)' }}>{viewClient.code}</span>],
                ['Nom', viewClient.name],
                ['Ville', viewClient.city || '—'],
                ['Canal', <span className="badge badge-info">{viewClient.canal || '—'}</span>],
                ['Catégorie', viewClient.category || '—'],
                ['Statut', <span className={`badge ${viewClient.status === 'actif' ? 'badge-success' : 'badge-warning'}`}>{viewClient.status}</span>],
                ['Commercial', viewClient.assignedUser ? `${viewClient.assignedUser.firstName} ${viewClient.assignedUser.lastName}` : 'Non assigné'],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.875rem' }}>{label}</span>
                  <span>{val}</span>
                </div>
              ))}
              <div>
                <span style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.875rem', display: 'block', marginBottom: '0.25rem' }}>Notes</span>
                <div style={{ background: 'rgba(14,24,38,0.6)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '0.75rem', fontSize: '0.875rem', whiteSpace: 'pre-line' }}>
                  {viewClient.notes || 'Aucune note disponible.'}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setViewClient(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '550px' }}>
            <div className="modal-header">
              <h3>{selectedClient ? 'Modifier le Client' : 'Enregistrer un Client'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveClient}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {formError && (
                  <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', color: 'var(--color-danger)', fontSize: '0.875rem' }}>
                    {formError}
                  </div>
                )}
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Code Client</label>
                    <input type="text" className="form-control" value={code} onChange={e => setCode(e.target.value)} disabled={!!selectedClient} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Nom de l'entreprise</label>
                    <input type="text" className="form-control" value={name} placeholder="ex. Café Central" onChange={e => setName(e.target.value)} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Ville</label>
                    <input type="text" className="form-control" value={city} placeholder="ex. Casablanca" onChange={e => setCity(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Canal</label>
                    <select className="form-control" value={canal} onChange={e => setCanal(e.target.value)}>
                      <option value="ON-trade">ON-trade</option>
                      <option value="OFF-trade">OFF-trade</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Catégorie</label>
                    <select className="form-control" value={category} onChange={e => setCategory(e.target.value)}>
                      {['CHR','hotel','restaurant','cafe','epicerie','GMS','traditionnel'].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Statut</label>
                    <select className="form-control" value={clientStatus} onChange={e => setClientStatus(e.target.value)}>
                      <option value="prospect">Prospect</option>
                      <option value="actif">Actif</option>
                      <option value="inactif">Inactif</option>
                    </select>
                  </div>
                </div>
                {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
                  <div className="form-group">
                    <label className="form-label">Commercial Assigné</label>
                    <select className="form-control" value={assignedUserId} onChange={e => setAssignedUserId(e.target.value)}>
                      <option value="">Non assigné</option>
                      {commercials.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
                    </select>
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea className="form-control" rows="3" placeholder="Remarques, horaires spéciaux..." value={notes} onChange={e => setNotes(e.target.value)} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">{selectedClient ? 'Enregistrer' : 'Ajouter'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;
