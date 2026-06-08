import React, { useState, useEffect } from 'react';
import { X, BookOpen, KeyRound, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';

const GuideModal = ({ isOpen, onClose }) => {
  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setCurrentPage(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const totalPages = 3;

  const handleNext = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ 
        maxWidth: '520px',
        border: '1px solid rgba(212, 175, 55, 0.2)'
      }}>
        
        {/* Gold Header Accent */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: 'linear-gradient(90deg, transparent, var(--color-gold), transparent)',
          opacity: 0.8
        }} />

        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              color: 'var(--color-gold)',
            }}>
              <BookOpen size={24} />
            </div>
            <h3 style={{ margin: 0, fontFamily: 'var(--font-heading)', color: '#fff', fontSize: '1.25rem' }}>
              Guide d'utilisation
            </h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
            <X size={20} />
          </button>
        </div>
        
        <div className="modal-body" style={{ minHeight: '220px' }}>
          
          {/* Page 0: Test Accounts */}
          {currentPage === 0 && (
            <div style={{ animation: 'fadeIn 0.3s ease' }}>
              <h4 style={{ marginBottom: '1.5rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-heading)', fontSize: '1.125rem' }}>
                <KeyRound size={18} style={{ color: 'var(--color-gold)' }} /> Comptes de Test
              </h4>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9375rem' }}>
                Utilisez ces identifiants pour tester les différentes interfaces et permissions de l'application.
              </p>
              <div className="table-container" style={{ background: 'rgba(0,0,0,0.1)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ background: 'transparent' }}>Rôle</th>
                      <th style={{ background: 'transparent' }}>Email</th>
                      <th style={{ background: 'transparent' }}>Mot de passe</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><span className="badge badge-danger">ADMIN</span></td>
                      <td style={{ userSelect: 'all', fontFamily: 'monospace', fontSize: '0.8rem' }}>admin@salestrack.com</td>
                      <td style={{ userSelect: 'all', fontFamily: 'monospace' }}>admin123</td>
                    </tr>
                    <tr>
                      <td><span className="badge badge-warning">MANAGER</span></td>
                      <td style={{ userSelect: 'all', fontFamily: 'monospace', fontSize: '0.8rem' }}>nadia.elfassi@salestrack.com</td>
                      <td style={{ userSelect: 'all', fontFamily: 'monospace' }}>manager123</td>
                    </tr>
                    <tr>
                      <td><span className="badge badge-success">COMMERCIAL</span></td>
                      <td style={{ userSelect: 'all', fontFamily: 'monospace', fontSize: '0.8rem' }}>commercial@salestrack.com</td>
                      <td style={{ userSelect: 'all', fontFamily: 'monospace' }}>commercial123</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Page 1: Features pt.1 */}
          {currentPage === 1 && (
            <div style={{ animation: 'fadeIn 0.3s ease' }}>
              <h4 style={{ marginBottom: '1.5rem', color: '#fff', fontFamily: 'var(--font-heading)', fontSize: '1.125rem' }}>
                <span style={{ color: 'var(--color-gold)', marginRight: '0.5rem' }}>01.</span> Fonctionnalités Principales
              </h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--color-gold)' }}>
                  <h5 style={{ color: '#fff', marginBottom: '0.5rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--color-gold)' }} /> Le Tableau de Bord (Dashboard)
                  </h5>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem', lineHeight: 1.6, margin: 0 }}>
                    Un aperçu global des performances. L'administrateur voit les statistiques de toute l'entreprise, le manager voit les chiffres de son équipe, et le commercial ne voit que ses propres performances.
                  </p>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--color-gold)' }}>
                  <h5 style={{ color: '#fff', marginBottom: '0.5rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--color-gold)' }} /> Gestion des Clients
                  </h5>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem', lineHeight: 1.6, margin: 0 }}>
                    Consultez et gérez vos prospects et clients actifs. L'application filtre intelligemment la base de données pour que chaque utilisateur ne voit que les clients qui lui sont assignés ou pertinents.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Page 2: Features pt.2 */}
          {currentPage === 2 && (
            <div style={{ animation: 'fadeIn 0.3s ease' }}>
              <h4 style={{ marginBottom: '1.5rem', color: '#fff', fontFamily: 'var(--font-heading)', fontSize: '1.125rem' }}>
                <span style={{ color: 'var(--color-gold)', marginRight: '0.5rem' }}>02.</span> Suivi Commercial
              </h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--color-gold)' }}>
                  <h5 style={{ color: '#fff', marginBottom: '0.5rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--color-gold)' }} /> Rapport de Visites
                  </h5>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem', lineHeight: 1.6, margin: 0 }}>
                    Saisissez l'historique de vos rendez-vous. Vous pouvez indiquer l'objectif de la visite et spécifier si elle a abouti à une commande ou noter la raison précise en cas de refus.
                  </p>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--color-gold)' }}>
                  <h5 style={{ color: '#fff', marginBottom: '0.5rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--color-gold)' }} /> Devis et Commandes
                  </h5>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem', lineHeight: 1.6, margin: 0 }}>
                    Générez de nouvelles commandes ou enregistrez des brouillons (devis). Ajoutez plusieurs lignes de produits, le total est calculé automatiquement.
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>
        
        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          {/* Progress Indicators */}
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                width: i === currentPage ? '20px' : '8px',
                height: '8px',
                borderRadius: '9999px',
                background: i === currentPage ? 'var(--color-gold)' : 'rgba(255,255,255,0.15)',
                transition: 'all 0.3s ease'
              }} />
            ))}
          </div>

          {/* Navigation Actions */}
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button 
              className="btn btn-secondary" 
              onClick={handlePrev}
              disabled={currentPage === 0}
              style={{ opacity: currentPage === 0 ? 0 : 1, pointerEvents: currentPage === 0 ? 'none' : 'auto', transition: 'opacity 0.2s', padding: '0.6rem 1rem' }}
            >
              <ArrowLeft size={16} /> Précédent
            </button>
            <button 
              className="btn btn-primary" 
              onClick={handleNext}
              style={{ padding: '0.6rem 1.25rem' }}
            >
              {currentPage === totalPages - 1 ? 'Fermer' : (
                <>Suivant <ArrowRight size={16} /></>
              )}
            </button>
          </div>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeIn {
          from { opacity: 0; transform: translateX(10px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}} />
    </div>
  );
};

export default GuideModal;
