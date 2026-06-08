import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import orderService from '../services/orderService';
import clientService from '../services/clientService';
import OrderModal from '../components/OrderModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { Plus, ShoppingBag, Eye, Trash2, X, Check, FileText, Filter } from 'lucide-react';

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [clients, setClients] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');

  // Modal control
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewOrder, setViewOrder] = useState(null);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await orderService.getOrders({ status, type });
      setOrders(data.data);
      setTotal(data.total);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const response = await clientService.getClients({ limit: 100 });
      setClients(response.data);
    } catch (error) {
      console.error('Failed to load clients list:', error);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [status, type]);

  useEffect(() => {
    fetchClients();
  }, []);

  const handleOpenCreateModal = () => {
    setIsModalOpen(true);
  };

  const handleSaveOrder = async (orderData) => {
    try {
      await orderService.createOrder(orderData);
      setIsModalOpen(false);
      fetchOrders();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create order.');
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await orderService.updateOrderStatus(id, newStatus);
      fetchOrders();
      if (viewOrder && viewOrder.id === id) {
        // Refresh details modal too
        const refreshed = await orderService.getOrderById(id);
        setViewOrder(refreshed);
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update order status.');
    }
  };

  const handleDeleteOrder = async (id) => {
    const order = orders.find(o => o.id === id);
    setDeleteTarget({ id, name: `Commande #${String(id).padStart(5, '0')} — ${order?.client?.name || ''}` });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await orderService.deleteOrder(deleteTarget.id);
      fetchOrders();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete order.');
    } finally {
      setDeleteTarget(null);
    }
  };

  const calculateGrandTotal = (lines = []) => {
    return lines.reduce((sum, line) => sum + parseFloat(line.total || 0), 0);
  };

  const getStatusBadge = (statusValue) => {
    switch (statusValue) {
      case 'brouillon': return 'badge-secondary';
      case 'en attente': return 'badge-warning';
      case 'validé': return 'badge-success';
      case 'traité': return 'badge-info';
      default: return 'badge-secondary';
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h1>Orders & Quotes</h1>
        <button className="btn btn-primary" onClick={handleOpenCreateModal}>
          <Plus size={16} /> Create Order/Quote
        </button>
      </div>
      <p className="page-subtitle">Track quotes, pending transactions, and commercial revenue</p>

      {/* ── STICKY Filters Bar ── */}
      <div className="sticky-filter-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexGrow: 1, minWidth: '200px' }}>
          <Filter size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <select className="form-control" style={{ flexGrow: 1 }} value={type} onChange={e => setType(e.target.value)}>
            <option value="">Tous types</option>
            <option value="commande">Commande</option>
            <option value="devis">Devis</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexGrow: 1, minWidth: '200px' }}>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>Statut :</span>
          <select className="form-control" style={{ flexGrow: 1 }} value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">Tous les statuts</option>
            <option value="brouillon">Brouillon</option>
            <option value="en attente">En attente</option>
            <option value="validé">Validé</option>
            <option value="traité">Traité</option>
          </select>
        </div>

        <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 500, whiteSpace: 'nowrap' }}>
          {total} document{total !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'hsl(var(--text-muted))' }}>
            Loading transactional documents...
          </div>
        ) : orders.length > 0 ? (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Doc ID</th>
                  <th>Client</th>
                  <th>Commercial Rep</th>
                  <th>Type</th>
                  <th>Date Created</th>
                  <th>Order Status</th>
                  <th style={{ textAlign: 'right' }}>Total Value</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => {
                  const grandTotal = calculateGrandTotal(order.lines);
                  return (
                    <tr key={order.id}>
                      <td style={{ fontWeight: 600 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <FileText size={14} style={{ color: 'hsl(var(--primary))' }} />
                          #{String(order.id).padStart(5, '0')}
                        </div>
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {order.client ? `${order.client.name} (${order.client.code})` : '—'}
                      </td>
                      <td>
                        {order.user ? `${order.user.firstName} ${order.user.lastName}` : '—'}
                      </td>
                      <td>
                        <span className={`badge ${order.type === 'commande' ? 'badge-info' : 'badge-secondary'}`}>
                          {order.type}
                        </span>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString('fr-FR')}</td>
                      <td>
                        <select
                          className={`badge ${getStatusBadge(order.status)}`}
                          style={{
                            border: 'none',
                            outline: 'none',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            fontWeight: 600
                          }}
                          value={order.status}
                          onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                        >
                          <option value="brouillon" style={{ background: 'hsl(var(--bg-card))', color: 'hsl(var(--text-main))' }}>Brouillon</option>
                          <option value="en attente" style={{ background: 'hsl(var(--bg-card))', color: 'hsl(var(--text-main))' }}>En attente</option>
                          <option value="validé" style={{ background: 'hsl(var(--bg-card))', color: 'hsl(var(--text-main))' }}>Validé</option>
                          <option value="traité" style={{ background: 'hsl(var(--bg-card))', color: 'hsl(var(--text-main))' }}>Traité</option>
                        </select>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: 'hsl(var(--secondary))' }}>
                        {grandTotal.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                          <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={() => setViewOrder(order)}>
                            <Eye size={14} />
                          </button>
                          <button className="btn btn-secondary" style={{ padding: '0.5rem', color: 'hsl(var(--color-danger))' }} onClick={() => handleDeleteOrder(order.id)}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'hsl(var(--text-muted))' }}>
            No orders or quotes logged. Click "Create Order/Quote" to open the form.
          </div>
        )}
      </div>

      {/* Invoice Details Modal */}
      {viewOrder && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <div className="modal-header">
              <div>
                <h3>Order #{String(viewOrder.id).padStart(5, '0')}</h3>
                <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>
                  Created on: {new Date(viewOrder.createdAt).toLocaleString('fr-FR')}
                </span>
              </div>
              <button onClick={() => setViewOrder(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-muted))' }}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="glass-card" style={{ padding: '1rem', background: 'hsl(var(--bg-card-hover) / 0.3)' }}>
                  <span className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Client Information</span>
                  <div style={{ fontWeight: 700 }}>{viewOrder.client?.name}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'hsl(var(--text-muted))' }}>Code: {viewOrder.client?.code}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'hsl(var(--text-muted))' }}>City: {viewOrder.client?.city || '—'}</div>
                </div>

                <div className="glass-card" style={{ padding: '1rem', background: 'hsl(var(--bg-card-hover) / 0.3)' }}>
                  <span className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Document Status</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className={`badge ${viewOrder.type === 'commande' ? 'badge-info' : 'badge-secondary'}`}>
                      {viewOrder.type}
                    </span>
                    <span className={`badge ${getStatusBadge(viewOrder.status)}`}>
                      {viewOrder.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'hsl(var(--text-muted))', marginTop: '0.5rem' }}>
                    Commercial: {viewOrder.user ? `${viewOrder.user.firstName} ${viewOrder.user.lastName}` : 'Unassigned'}
                  </div>
                </div>
              </div>

              {/* Line Items Table */}
              <div>
                <span className="form-label" style={{ display: 'block', marginBottom: '0.75rem' }}>Line Items</span>
                <div className="table-container">
                  <table className="data-table" style={{ fontSize: '0.875rem' }}>
                    <thead>
                      <tr>
                        <th>Product / Description</th>
                        <th style={{ textAlign: 'center' }}>Quantity</th>
                        <th style={{ textAlign: 'right' }}>Unit Price</th>
                        <th style={{ textAlign: 'right' }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewOrder.lines?.map(line => (
                        <tr key={line.id}>
                          <td style={{ fontWeight: 600 }}>{line.productName}</td>
                          <td style={{ textAlign: 'center' }}>{line.quantity}</td>
                          <td style={{ textAlign: 'right' }}>{parseFloat(line.unitPrice).toFixed(2)} €</td>
                          <td style={{ textAlign: 'right', fontWeight: 600, color: 'hsl(var(--secondary))' }}>
                            {parseFloat(line.total).toFixed(2)} €
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Total calculation banner */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 1.25rem',
                background: 'hsl(var(--bg-card-hover) / 0.5)',
                border: '1px solid hsl(var(--border-color))',
                borderRadius: 'var(--radius-sm)'
              }}>
                <span style={{ fontWeight: 600, color: 'hsl(var(--text-muted))' }}>Grand Total (All lines):</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'hsl(var(--secondary))' }}>
                  {calculateGrandTotal(viewOrder.lines).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
                </span>
              </div>
            </div>

            <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                {viewOrder.status !== 'validé' && viewOrder.status !== 'traité' && (
                  <button className="btn btn-secondary" style={{ color: 'hsl(var(--color-success))', borderColor: 'hsl(var(--color-success) / 0.3)' }}
                    onClick={() => handleUpdateStatus(viewOrder.id, 'validé')}
                  >
                    <Check size={14} /> Approve Document
                  </button>
                )}
              </div>
              <button className="btn btn-primary" onClick={() => setViewOrder(null)}>Close Invoice</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        itemName={deleteTarget?.name}
        message="Voulez-vous vraiment supprimer définitivement ce document ? Toutes les lignes de commande associées seront également supprimées."
      />

      {/* Order Modal Form */}
      <OrderModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveOrder}
        clients={clients}
      />
    </div>
  );
};

export default Orders;
