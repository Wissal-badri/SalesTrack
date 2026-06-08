import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import orderService from '../services/orderService';
import clientService from '../services/clientService';
import OrderModal from '../components/OrderModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { Plus, Eye, Trash2, X, Check, FileText, Filter, Download, Printer } from 'lucide-react';
import { exportToCSV } from '../utils/csvExport';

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

  const handleExportCSV = () => {
    const headers = ['ID Document', 'Client', 'Code Client', 'Commercial', 'Type', 'Date de Création', 'Statut', 'Montant Total (Dhs)'];
    const dataToExport = orders.map(order => {
      const grandTotal = calculateGrandTotal(order.lines);
      return [
        `#${String(order.id).padStart(5, '0')}`,
        order.client ? order.client.name : '',
        order.client ? order.client.code : '',
        order.user ? `${order.user.firstName} ${order.user.lastName}` : '',
        order.type,
        new Date(order.createdAt).toLocaleDateString('fr-FR'),
        order.status,
        grandTotal.toFixed(2)
      ];
    });
    exportToCSV(dataToExport, headers, 'commandes_export.csv');
  };

  const handlePrint = (order) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Veuillez autoriser les fenêtres pop-up pour imprimer.');
      return;
    }
    
    const grandTotal = calculateGrandTotal(order.lines);
    const linesHtml = order.lines?.map(line => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: left; font-weight: 500;">${line.productName}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${line.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">${parseFloat(line.unitPrice).toFixed(2)} Dhs</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right; font-weight: bold; color: #1e2c3d;">${parseFloat(line.total).toFixed(2)} Dhs</td>
      </tr>
    `).join('') || '';

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Commande #${String(order.id).padStart(5, '0')}</title>
          <meta charset="utf-8">
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap');
            body {
              font-family: 'Inter', sans-serif;
              color: #333;
              margin: 40px;
              line-height: 1.6;
            }
            .invoice-box {
              max-width: 800px;
              margin: auto;
              padding: 30px;
              border: 1px solid #eee;
              box-shadow: 0 0 10px rgba(0, 0, 0, 0.05);
              border-radius: 8px;
            }
            .header-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 30px;
            }
            .header-table td {
              vertical-align: top;
            }
            .title {
              font-family: 'Outfit', sans-serif;
              font-size: 28px;
              font-weight: 700;
              color: #d4af37;
              text-transform: uppercase;
              margin: 0;
            }
            .doc-type {
              font-size: 14px;
              color: #666;
              margin-top: 5px;
            }
            .meta-info {
              text-align: right;
              font-size: 14px;
              color: #555;
            }
            .details-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 20px;
              margin-bottom: 35px;
            }
            .details-card {
              background: #fbfbfb;
              border: 1px solid #eee;
              border-radius: 6px;
              padding: 15px;
            }
            .details-card h4 {
              margin: 0 0 10px 0;
              font-family: 'Outfit', sans-serif;
              color: #666;
              font-size: 12px;
              text-transform: uppercase;
              letter-spacing: 0.05em;
            }
            .details-card div {
              font-size: 14px;
              margin-bottom: 4px;
            }
            .details-card div:last-child {
              margin-bottom: 0;
            }
            .items-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 30px;
            }
            .items-table th {
              background: #f8f9fa;
              padding: 12px 10px;
              font-family: 'Outfit', sans-serif;
              font-size: 12px;
              text-transform: uppercase;
              color: #666;
              border-bottom: 2px solid #ddd;
              text-align: left;
            }
            .total-banner {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 15px 20px;
              background: #f8f9fa;
              border: 1px solid #eee;
              border-radius: 6px;
              margin-top: 20px;
            }
            .total-label {
              font-weight: 600;
              color: #666;
              font-size: 14px;
            }
            .total-amount {
              font-family: 'Outfit', sans-serif;
              font-size: 20px;
              font-weight: 800;
              color: #d4af37;
            }
            .footer-note {
              margin-top: 40px;
              text-align: center;
              font-size: 12px;
              color: #999;
              border-top: 1px solid #eee;
              padding-top: 20px;
            }
            @media print {
              body { margin: 20px; }
              .invoice-box { border: none; box-shadow: none; padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="invoice-box">
            <table class="header-table">
              <tr>
                <td>
                  <h2 class="title">SalesTrack</h2>
                  <div class="doc-type">${order.type === 'devis' ? 'Devis Commercial' : 'Bon de Commande'}</div>
                </td>
                <td class="meta-info">
                  <strong>Document N°:</strong> #${String(order.id).padStart(5, '0')}<br>
                  <strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString('fr-FR')}<br>
                  <strong>Heure:</strong> ${new Date(order.createdAt).toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}
                </td>
              </tr>
            </table>

            <div class="details-grid">
              <div class="details-card">
                <h4>Informations Client</h4>
                <div style="font-weight: bold; font-size: 15px; color: #111;">${order.client?.name || '—'}</div>
                <div>Code Client: ${order.client?.code || '—'}</div>
                <div>Ville: ${order.client?.city || '—'}</div>
              </div>
              <div class="details-card">
                <h4>Suivi Commercial</h4>
                <div>Commercial: ${order.user ? `${order.user.firstName} ${order.user.lastName}` : '—'}</div>
                <div>Email: ${order.user?.email || '—'}</div>
                <div>Statut du Document: <span style="text-transform: capitalize; font-weight: bold;">${order.status}</span></div>
              </div>
            </div>

            <table class="items-table">
              <thead>
                <tr>
                  <th>Désignation Produit</th>
                  <th style="text-align: center; width: 80px;">Qté</th>
                  <th style="text-align: right; width: 120px;">Prix Unit.</th>
                  <th style="text-align: right; width: 120px;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${linesHtml}
              </tbody>
            </table>

            <div class="total-banner">
              <span class="total-label">Montant Total de la Commande :</span>
              <span class="total-amount">${grandTotal.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} Dhs</span>
            </div>

            <div class="footer-note">
              Merci pour votre confiance. Document généré automatiquement via la plateforme SalesTrack.
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h1>Orders & Quotes</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
            <button className="btn btn-secondary" onClick={handleExportCSV}>
              <Download size={16} /> Exporter en CSV
            </button>
          )}
          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={16} /> Create Order/Quote
          </button>
        </div>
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
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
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
                          <FileText size={14} style={{ color: 'var(--color-gold)' }} />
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
                            border: '1px solid currentColor',
                            outline: 'none',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            padding: '0.2rem 0.5rem',
                            borderRadius: '9999px',
                            background: 'transparent',
                            color: 'inherit',
                            transition: 'all 0.2s',
                          }}
                          value={order.status}
                          onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                          onMouseEnter={e => e.currentTarget.style.filter = 'brightness(1.2)'}
                          onMouseLeave={e => e.currentTarget.style.filter = 'none'}
                        >
                          <option value="brouillon" style={{ background: 'var(--bg-card)', color: 'var(--text-main)' }}>Brouillon</option>
                          <option value="en attente" style={{ background: 'var(--bg-card)', color: 'var(--text-main)' }}>En attente</option>
                          <option value="validé" style={{ background: 'var(--bg-card)', color: 'var(--text-main)' }}>Validé</option>
                          <option value="traité" style={{ background: 'var(--bg-card)', color: 'var(--text-main)' }}>Traité</option>
                        </select>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--color-gold)', whiteSpace: 'nowrap' }}>
                        {grandTotal.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Dhs
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                          <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={() => setViewOrder(order)}>
                            <Eye size={14} />
                          </button>
                          <button className="btn btn-secondary" style={{ padding: '0.5rem', color: 'var(--color-danger)' }} onClick={() => handleDeleteOrder(order.id)}>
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
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No orders or quotes logged. Click "Create Order/Quote" to open the form.
          </div>
        )}
      </div>

      {/* Invoice Details Modal */}
      {viewOrder && (
        <div className="modal-overlay" onClick={() => setViewOrder(null)}>
          <div className="modal-content" style={{ maxWidth: '650px' }} onClick={e => e.stopPropagation()}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg, transparent, var(--color-gold), transparent)', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0' }} />

            <div className="modal-header">
              <div>
                <h3 style={{ margin: 0, fontSize: '1.5rem', fontFamily: 'var(--font-heading)' }}>
                  {viewOrder.type === 'devis' ? 'Devis' : 'Commande'} #{String(viewOrder.id).padStart(5, '0')}
                </h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Créé le : {new Date(viewOrder.createdAt).toLocaleString('fr-FR')}
                </span>
              </div>
              <button onClick={() => setViewOrder(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.125rem' }}>
                <div className="glass-card" style={{ padding: '1.25rem', background: 'rgba(20, 34, 51, 0.5)', borderColor: 'var(--border-color)' }}>
                  <span className="form-label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem' }}>Informations Client</span>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: '#fff' }}>{viewOrder.client?.name}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Code: {viewOrder.client?.code}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Ville: {viewOrder.client?.city || '—'}</div>
                </div>

                <div className="glass-card" style={{ padding: '1.25rem', background: 'rgba(20, 34, 51, 0.5)', borderColor: 'var(--border-color)' }}>
                  <span className="form-label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem' }}>Statut du document</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className={`badge ${viewOrder.type === 'commande' ? 'badge-info' : 'badge-secondary'}`}>
                      {viewOrder.type}
                    </span>
                    <span className={`badge ${getStatusBadge(viewOrder.status)}`}>
                      {viewOrder.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                    Commercial: {viewOrder.user ? `${viewOrder.user.firstName} ${viewOrder.user.lastName}` : 'Non assigné'}
                  </div>
                </div>
              </div>

              {/* Line Items Table */}
              <div>
                <span className="form-label" style={{ display: 'block', marginBottom: '0.75rem', fontSize: '0.75rem' }}>Articles commandés</span>
                <div className="table-container" style={{ borderColor: 'var(--border-color)' }}>
                  <table className="data-table" style={{ fontSize: '0.875rem' }}>
                    <thead>
                      <tr>
                        <th>Désignation Produit</th>
                        <th style={{ textAlign: 'center' }}>Qté</th>
                        <th style={{ textAlign: 'right' }}>Prix Unitaire</th>
                        <th style={{ textAlign: 'right' }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewOrder.lines?.map(line => (
                        <tr key={line.id}>
                          <td style={{ fontWeight: 600 }}>{line.productName}</td>
                          <td style={{ textAlign: 'center' }}>{line.quantity}</td>
                          <td style={{ textAlign: 'right' }}>{parseFloat(line.unitPrice).toFixed(2)} Dhs</td>
                          <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--color-gold)', whiteSpace: 'nowrap' }}>
                            {parseFloat(line.total).toFixed(2)} Dhs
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
                padding: '1.125rem 1.5rem',
                background: 'rgba(20, 34, 51, 0.7)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)'
              }}>
                <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Montant Total (TTC) :</span>
                <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-gold)', fontFamily: 'var(--font-heading)' }}>
                  {calculateGrandTotal(viewOrder.lines).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} Dhs
                </span>
              </div>
            </div>

            <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => handlePrint(viewOrder)}>
                  <Printer size={15} /> Imprimer
                </button>
                {viewOrder.status !== 'validé' && viewOrder.status !== 'traité' && (
                  <button className="btn btn-secondary" style={{ color: 'var(--color-success)', borderColor: 'rgba(16, 185, 129, 0.3)' }}
                    onClick={() => handleUpdateStatus(viewOrder.id, 'validé')}
                  >
                    <Check size={14} /> Valider la commande
                  </button>
                )}
              </div>
              <button className="btn btn-primary" onClick={() => setViewOrder(null)}>Fermer</button>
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
