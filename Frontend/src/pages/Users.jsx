import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import userService from '../services/userService';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { Plus, UserPlus, Mail, ShieldAlert, Edit2, Trash2, X, Download } from 'lucide-react';
import { exportToCSV } from '../utils/csvExport';

const Users = () => {
  const { user } = useAuth();
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal control
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('COMMERCIAL');
  const [managerId, setManagerId] = useState('');
  const [formError, setFormError] = useState('');

  const isAdmin = user.role === 'ADMIN';

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await userService.getUsers();
      setUsersList(data);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenCreateModal = () => {
    if (!isAdmin) return;
    setSelectedUser(null);
    setFirstName('');
    setLastName('');
    setEmail('');
    setPassword('');
    setRole('COMMERCIAL');
    setManagerId('');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (targetUser) => {
    if (!isAdmin) return;
    setSelectedUser(targetUser);
    setFirstName(targetUser.firstName);
    setLastName(targetUser.lastName);
    setEmail(targetUser.email);
    setPassword(''); // leave empty unless modifying password
    setRole(targetUser.role);
    setManagerId(targetUser.managerId || '');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleDeleteUser = async (targetUser) => {
    if (!isAdmin) return;
    setDeleteTarget({ id: targetUser.id, name: `${targetUser.firstName} ${targetUser.lastName} (${targetUser.email})` });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await userService.deleteUser(deleteTarget.id);
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || 'Delete operation failed.');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!firstName || !lastName || !email || (!selectedUser && !password)) {
      setFormError('Please fill in all required fields.');
      return;
    }

    const payload = {
      firstName,
      lastName,
      email,
      role,
      managerId: role === 'COMMERCIAL' && managerId ? parseInt(managerId) : null
    };

    if (password) {
      payload.password = password;
    }

    try {
      if (selectedUser) {
        await userService.updateUser(selectedUser.id, payload);
      } else {
        await userService.createUser(payload);
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (error) {
      setFormError(error.response?.data?.message || 'Failed to save user.');
    }
  };

  // Get list of potential managers (users who have MANAGER role)
  const managers = usersList.filter(u => u.role === 'MANAGER');

  const handleExportCSV = () => {
    const headers = ['Nom', 'Prénom', 'Email', 'Rôle', 'Manager Référent'];
    const dataToExport = usersList.map(u => [
      u.lastName,
      u.firstName,
      u.email,
      u.role,
      u.role === 'COMMERCIAL' 
        ? (u.manager ? `${u.manager.firstName} ${u.manager.lastName}` : (u.managerId ? `Manager (ID: ${u.managerId})` : '-')) 
        : '-'
    ]);
    exportToCSV(dataToExport, headers, 'utilisateurs_export.csv');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h1>User Accounts</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
            <button className="btn btn-secondary" onClick={handleExportCSV}>
              <Download size={16} /> Exporter en CSV
            </button>
          )}
          {isAdmin && (
            <button className="btn btn-primary" onClick={handleOpenCreateModal}>
              <UserPlus size={16} /> Add User Account
            </button>
          )}
        </div>
      </div>
      <p className="page-subtitle">
        {isAdmin 
          ? 'Manage system clearance, credentials, and manager assignments.' 
          : 'List of Commercial Representatives under your supervision.'
        }
      </p>

      {/* Users list */}
      <div className="glass-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'hsl(var(--text-muted))' }}>
            Loading user list...
          </div>
        ) : usersList.length > 0 ? (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email Address</th>
                  <th>Access Role</th>
                  <th>Reporting Manager</th>
                  {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {usersList.map(u => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.firstName} {u.lastName}</td>
                    <td style={{ color: 'hsl(var(--text-muted))' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Mail size={14} />
                        {u.email}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${
                        u.role === 'ADMIN' ? 'badge-danger' : u.role === 'MANAGER' ? 'badge-warning' : 'badge-success'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      {u.role === 'COMMERCIAL' ? (
                        u.manager ? `${u.manager.firstName} ${u.manager.lastName}` : (
                          u.managerId ? `Manager (ID: ${u.managerId})` : <span style={{ color: 'hsl(var(--text-muted))' }}>-</span>
                        )
                      ) : <span style={{ color: 'hsl(var(--text-muted))' }}>-</span>}
                    </td>
                    {isAdmin && (
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                          <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={() => handleOpenEditModal(u)}>
                            <Edit2 size={14} />
                          </button>
                          <button className="btn btn-secondary" style={{ padding: '0.5rem', color: 'var(--color-danger)' }}
                            onClick={() => handleDeleteUser(u)}
                            disabled={user.id === u.id}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'hsl(var(--text-muted))' }}>
            No commercial subordinates logged under your team.
          </div>
        )}
      </div>

      {/* Create / Edit User Modal */}
      {isModalOpen && isAdmin && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3>{selectedUser ? 'Edit User Credentials' : 'Create User Account'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-muted))' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveUser}>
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
                    <label className="form-label">First Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={firstName}
                      placeholder="e.g. Jean"
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Last Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={lastName}
                      placeholder="e.g. Dupont"
                      onChange={(e) => setLastName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    placeholder="name@company.com"
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Password {selectedUser && '(leave blank to keep current)'}</label>
                  <input
                    type="password"
                    className="form-control"
                    value={password}
                    placeholder={selectedUser ? '••••••••' : 'Enter account password'}
                    onChange={(e) => setPassword(e.target.value)}
                    required={!selectedUser}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Access Clearance Role</label>
                  <select className="form-control" value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="COMMERCIAL">COMMERCIAL (Sales Rep)</option>
                    <option value="MANAGER">MANAGER (Supervisor)</option>
                    <option value="ADMIN">ADMIN (Full access)</option>
                  </select>
                </div>

                {/* Reporting Manager Assignment (only for COMMERCIALs) */}
                {role === 'COMMERCIAL' && (
                  <div className="form-group" style={{
                    animation: 'fadeIn 0.2s ease-out'
                  }}>
                    <label className="form-label">Reporting Manager</label>
                    <select
                      className="form-control"
                      value={managerId}
                      onChange={(e) => setManagerId(e.target.value)}
                    >
                      <option value="">No Manager Assigned</option>
                      {managers.map(m => (
                        <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {selectedUser ? 'Save Credentials' : 'Register User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        itemName={deleteTarget?.name}
        message="Voulez-vous vraiment supprimer définitivement ce compte utilisateur ? L'utilisateur perdra immédiatement tout accès au système."
      />

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />
    </div>
  );
};

export default Users;
