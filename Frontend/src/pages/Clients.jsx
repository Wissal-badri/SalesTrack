import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import clientService from '../services/clientService';
import userService from '../services/userService';
import { Plus, Search, Edit2, Trash2, Eye, X, Filter } from 'lucide-react';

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

  useEffect(() => {
    fetchClients();
  }, [search, status]);

  // Load commercials for assignment if user is ADMIN or MANAGER
  useEffect(() => {
    const loadCommercials = async () => {
      if (user.role === 'ADMIN' || user.role === 'MANAGER') {
        try {
          const usersList = await userService.getUsers();
          // Filter to show only commercials
          const filtered = usersList.filter(u => u.role === 'COMMERCIAL');
          setCommercials(filtered);
        } catch (error) {
          console.error('Failed to load commercials list:', error);
        }
      }
    };
    loadCommercials();
  }, [user]);

  const handleOpenCreateModal = () => {
    setSelectedClient(null);
    setCode(`CL${Math.floor(100 + Math.random() * 900)}`); // pre-fill unique code
    setName('');
    setCity('');
    setCanal('ON-trade');
    setCategory('CHR');
    setAssignedUserId(user.role === 'COMMERCIAL' ? user.id : '');
    setClientStatus('prospect');
    setNotes('');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (client) => {
    setSelectedClient(client);
    setCode(client.code);
    setName(client.name);
    setCity(client.city || '');
    setCanal(client.canal || 'ON-trade');
    setCategory(client.category || 'CHR');
    setAssignedUserId(client.assignedUserId || '');
    setClientStatus(client.status);
    setNotes(client.notes || '');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleDeleteClient = async (id) => {
    if (window.confirm('Are you sure you want to delete this client? This cannot be undone.')) {
      try {
        await clientService.deleteClient(id);
        fetchClients();
      } catch (error) {
        alert(error.response?.data?.message || 'Delete operation failed.');
      }
    }
  };

  const handleSaveClient = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!code || !name) {
      setFormError('Code and Name are required fields.');
      return;
    }

    const payload = {
      code,
      name,
      city,
      canal,
      category,
      assignedUserId: assignedUserId ? parseInt(assignedUserId) : null,
      status: clientStatus,
      notes
    };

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

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h1>Client Database</h1>
        <button className="btn btn-primary" onClick={handleOpenCreateModal}>
          <Plus size={16} /> Register Client
        </button>
      </div>
      <p className="page-subtitle">Track prospects and active commercial relations</p>

      {/* Filters Panel */}
      <div className="glass-card" style={{
        display: 'flex',
        gap: '1.25rem',
        alignItems: 'center',
        flexWrap: 'wrap',
        marginBottom: '2rem',
        padding: '1rem 1.5rem'
      }}>
        {/* Search */}
        <div style={{ position: 'relative', flexGrow: 1, minWidth: '200px' }}>
          <input
            type="text"
            className="form-control"
            style={{ width: '100%', paddingLeft: '2.5rem' }}
            placeholder="Search by name, code or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Search size={16} style={{
            position: 'absolute',
            left: '1rem',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'hsl(var(--text-muted))'
          }} />
        </div>

        {/* Status Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: '200px' }}>
          <Filter size={16} style={{ color: 'hsl(var(--text-muted))' }} />
          <select
            className="form-control"
            style={{ flexGrow: 1 }}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="actif">Actif</option>
            <option value="inactif">Inactif</option>
            <option value="prospect">Prospect</option>
          </select>
        </div>

        <div style={{ color: 'hsl(var(--text-muted))', fontSize: '0.875rem', fontWeight: 500 }}>
          {total} record{total !== 1 ? 's' : ''} found
        </div>
      </div>

      {/* Main Table */}
      <div className="glass-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'hsl(var(--text-muted))' }}>
            Loading client entries...
          </div>
        ) : clients.length > 0 ? (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>City</th>
                  <th>Canal</th>
                  <th>Category</th>
                  <th>Commercial assigned</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.map(client => (
                  <tr key={client.id}>
                    <td style={{ fontWeight: 600, color: 'hsl(var(--secondary))' }}>{client.code}</td>
                    <td style={{ fontWeight: 600 }}>{client.name}</td>
                    <td>{client.city || '—'}</td>
                    <td><span className="badge badge-info" style={{ fontSize: '0.7rem' }}>{client.canal || '—'}</span></td>
                    <td>{client.category || '—'}</td>
                    <td>
                      {client.assignedUser 
                        ? `${client.assignedUser.firstName} ${client.assignedUser.lastName}`
                        : <span style={{ color: 'hsl(var(--text-muted))' }}>Unassigned</span>
                      }
                    </td>
                    <td>
                      <span className={`badge ${
                        client.status === 'actif' ? 'badge-success' : client.status === 'inactif' ? 'badge-danger' : 'badge-warning'
                      }`}>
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
                        <button className="btn btn-secondary" style={{ padding: '0.5rem', color: 'hsl(var(--color-danger))' }} onClick={() => handleDeleteClient(client.id)}>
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
            No clients match the filters. Click "Register Client" to add a new account.
          </div>
        )}
      </div>

      {/* View Details Modal */}
      {viewClient && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3>Client Details</h3>
              <button onClick={() => setViewClient(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-muted))' }}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid hsl(var(--border-color))', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Code</span>
                <span style={{ fontWeight: 600, color: 'hsl(var(--secondary))' }}>{viewClient.code}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid hsl(var(--border-color))', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Name</span>
                <span style={{ fontWeight: 600 }}>{viewClient.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid hsl(var(--border-color))', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'hsl(var(--text-muted))', fontWeight: 600 }}>City</span>
                <span>{viewClient.city || '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid hsl(var(--border-color))', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Canal</span>
                <span className="badge badge-info">{viewClient.canal || '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid hsl(var(--border-color))', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Category</span>
                <span>{viewClient.category || '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid hsl(var(--border-color))', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Status</span>
                <span className={`badge ${viewClient.status === 'actif' ? 'badge-success' : 'badge-warning'}`}>{viewClient.status}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid hsl(var(--border-color))', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Assigned Commercial</span>
                <span>{viewClient.assignedUser ? `${viewClient.assignedUser.firstName} ${viewClient.assignedUser.lastName}` : 'Unassigned'}</span>
              </div>
              <div>
                <span style={{ color: 'hsl(var(--text-muted))', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>Notes / Observations</span>
                <div style={{
                  background: 'hsl(var(--bg-main))',
                  border: '1px solid hsl(var(--border-color))',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                  whiteSpace: 'pre-line'
                }}>{viewClient.notes || 'No notes available.'}</div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setViewClient(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '550px' }}>
            <div className="modal-header">
              <h3>{selectedClient ? 'Modify Client Record' : 'Register Client Account'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-muted))' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveClient}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {formError && (
                  <div style={{
                    background: 'hsl(var(--color-danger) / 0.1)',
                    border: '1px solid hsl(var(--color-danger) / 0.3)',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    color: 'hsl(var(--color-danger))',
                    fontSize: '0.875rem'
                  }}>
                    {formError}
                  </div>
                )}

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Client Code</label>
                    <input
                      type="text"
                      className="form-control"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      disabled={!!selectedClient}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Company / Client Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={name}
                      placeholder="e.g. Cafe Central"
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input
                      type="text"
                      className="form-control"
                      value={city}
                      placeholder="e.g. Lyon"
                      onChange={(e) => setCity(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Canal</label>
                    <select className="form-control" value={canal} onChange={(e) => setCanal(e.target.value)}>
                      <option value="ON-trade">ON-trade</option>
                      <option value="OFF-trade">OFF-trade</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)}>
                      <option value="CHR">CHR</option>
                      <option value="hotel">hotel</option>
                      <option value="restaurant">restaurant</option>
                      <option value="cafe">cafe</option>
                      <option value="epicerie">epicerie</option>
                      <option value="GMS">GMS</option>
                      <option value="traditionnel">traditionnel</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-control" value={clientStatus} onChange={(e) => setClientStatus(e.target.value)}>
                      <option value="prospect">Prospect</option>
                      <option value="actif">Actif</option>
                      <option value="inactif">Inactif</option>
                    </select>
                  </div>
                </div>

                {/* Assignment Dropdown: Only visible/editable by Manager or Admin */}
                {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
                  <div className="form-group">
                    <label className="form-label">Assigned Commercial</label>
                    <select
                      className="form-control"
                      value={assignedUserId}
                      onChange={(e) => setAssignedUserId(e.target.value)}
                    >
                      <option value="">Unassigned</option>
                      {commercials.map(c => (
                        <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="Specific requests, schedules..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {selectedClient ? 'Update Profile' : 'Add Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;
