import React, { useEffect } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';

/**
 * ConfirmDeleteModal — Reusable premium delete confirmation modal.
 * Props:
 *  - isOpen: boolean
 *  - onConfirm: () => void
 *  - onCancel: () => void
 *  - title: string (optional)
 *  - message: string (optional)
 *  - itemName: string (optional) — highlighted name of the item being deleted
 */
const ConfirmDeleteModal = ({
  isOpen,
  onConfirm,
  onCancel,
  title = 'Confirmer la suppression',
  message = 'Cette action est irréversible. Une fois supprimé, cet élément ne pourra pas être récupéré.',
  itemName = null
}) => {
  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      onClick={onCancel}
      style={{ zIndex: 1100 }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'rgba(14, 24, 38, 0.97)',
          border: '1px solid rgba(239, 68, 68, 0.25)',
          borderRadius: 'var(--radius-lg)',
          width: '100%',
          maxWidth: '420px',
          padding: '2rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
          boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 0 1px rgba(239,68,68,0.1)',
          position: 'relative',
          margin: 'auto',
          animation: 'confirmAppear 0.2s ease-out'
        }}
      >
        {/* Red accent top bar */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0,
          height: '3px',
          background: 'linear-gradient(90deg, transparent, var(--color-danger), transparent)',
          borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0'
        }} />

        {/* Icon + Title */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <AlertTriangle size={22} style={{ color: 'var(--color-danger)' }} />
          </div>
          <div>
            <h3 style={{
              fontSize: '1.0625rem',
              fontFamily: 'var(--font-heading)',
              color: '#fff',
              marginBottom: '0.375rem'
            }}>
              {title}
            </h3>
            {itemName && (
              <div style={{
                fontSize: '0.8125rem',
                color: 'var(--color-danger)',
                fontWeight: 600,
                background: 'rgba(239,68,68,0.08)',
                border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.25rem 0.625rem',
                display: 'inline-block',
                marginBottom: '0.5rem'
              }}>
                {itemName}
              </div>
            )}
            <p style={{
              fontSize: '0.875rem',
              color: 'var(--text-muted)',
              lineHeight: 1.6,
              margin: 0
            }}>
              {message}
            </p>
          </div>
        </div>

        {/* Separator */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }} />

        {/* Actions */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button
            className="btn btn-secondary"
            onClick={onCancel}
            style={{ minWidth: '100px' }}
          >
            Annuler
          </button>
          <button
            className="btn"
            onClick={onConfirm}
            style={{
              background: 'var(--color-danger)',
              color: '#fff',
              minWidth: '140px',
              gap: '0.5rem'
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#dc2626'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--color-danger)'}
          >
            <Trash2 size={15} />
            Supprimer définitivement
          </button>
        </div>

        <style dangerouslySetInnerHTML={{__html: `
          @keyframes confirmAppear {
            from { opacity: 0; transform: scale(0.94) translateY(-8px); }
            to   { opacity: 1; transform: scale(1) translateY(0); }
          }
        `}} />
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;
