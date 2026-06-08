import React, { useState, useEffect, useRef } from 'react';
import { X, Camera, CheckCircle, AlertTriangle, MapPin, Upload } from 'lucide-react';

const VisitModal = ({ isOpen, onClose, onSave, visit = null, clients = [] }) => {
  const [clientId, setClientId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [purpose, setPurpose] = useState('suivi client');
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState('commande');
  const [nonOrderReason, setNonOrderReason] = useState('');
  const [error, setError] = useState('');

  // Photo state
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const fileInputRef = useRef();

  // GPS state
  const [gpsStatus, setGpsStatus] = useState('pending'); // pending | captured | unavailable
  const [gpsCoords, setGpsCoords] = useState(null);

  const purposes = [
    'prise de commande', 'suivi client', 'recouvrement',
    'visibilité marque', 'implantation produit', 'négociation',
    'livraison', 'relance', 'autre'
  ];

  const nonOrderReasons = [
    'stock non écoulé', 'prix trop élevé', 'client absent',
    'trop de stock', 'baisse activité', 'changement fournisseur',
    'attente validation', 'problème livraison', 'autre'
  ];

  useEffect(() => {
    if (!isOpen) return;

    if (visit) {
      setClientId(visit.clientId || '');
      setDate(visit.date || new Date().toISOString().split('T')[0]);
      setPurpose(visit.purpose || 'suivi client');
      setComment(visit.comment || '');
      setStatus(visit.status || 'commande');
      setNonOrderReason(visit.nonOrderReason || '');
      // Existing visit keeps its photo — no re-upload needed
      setPhotoFile(null);
      setPhotoPreview(visit.photoUrl ? `http://localhost:5000${visit.photoUrl}` : null);
    } else {
      setClientId(clients[0]?.id || '');
      setDate(new Date().toISOString().split('T')[0]);
      setPurpose('suivi client');
      setComment('');
      setStatus('commande');
      setNonOrderReason('');
      setPhotoFile(null);
      setPhotoPreview(null);
    }

    setError('');
    setGpsStatus('pending');
    setGpsCoords(null);

    // Silently try GPS on form load
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setGpsStatus('captured');
        },
        () => setGpsStatus('unavailable'),
        { timeout: 6000 }
      );
    } else {
      setGpsStatus('unavailable');
    }
  }, [isOpen, visit]);

  if (!isOpen) return null;

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('La photo ne doit pas dépasser 5 Mo.');
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!clientId) { setError('Veuillez sélectionner un client.'); return; }
    if (!visit && !photoFile) { setError('⚠️ Une photo de preuve est obligatoire pour valider la visite.'); return; }

    const payload = {
      clientId: parseInt(clientId),
      date,
      purpose,
      comment,
      status,
      nonOrderReason: status === 'non-commande' ? nonOrderReason : null,
      ...(gpsCoords && { gpsLat: gpsCoords.lat, gpsLng: gpsCoords.lng })
    };

    onSave(payload, photoFile);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '520px' }} onClick={e => e.stopPropagation()}>

        {/* Gold accent */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg, transparent, var(--color-gold), transparent)', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0' }} />

        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Camera size={20} style={{ color: 'var(--color-gold)' }} />
            <h3 style={{ margin: 0 }}>{visit ? 'Modifier la Visite' : 'Enregistrer une Visite'}</h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>

            {/* Error */}
            {error && (
              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', color: 'var(--color-danger)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={16} /> {error}
              </div>
            )}

            {/* GPS Status */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.06)', fontSize: '0.8125rem' }}>
              <MapPin size={14} style={{ color: gpsStatus === 'captured' ? 'var(--color-success)' : 'var(--text-muted)' }} />
              {gpsStatus === 'pending' && <span style={{ color: 'var(--text-muted)' }}>Localisation en cours...</span>}
              {gpsStatus === 'captured' && <span style={{ color: 'var(--color-success)' }}>✅ Localisation capturée ({gpsCoords?.lat?.toFixed(4)}, {gpsCoords?.lng?.toFixed(4)})</span>}
              {gpsStatus === 'unavailable' && <span style={{ color: 'var(--text-muted)' }}>⚠️ Localisation non disponible</span>}
            </div>

            {/* Client */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Client *</label>
              <select className="form-control" value={clientId} onChange={e => setClientId(e.target.value)} disabled={!!visit} required>
                <option value="" disabled>Sélectionner un client...</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
              </select>
            </div>

            {/* Date + Purpose row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Date *</label>
                <input type="date" className="form-control" value={date} onChange={e => setDate(e.target.value)} required />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Objectif *</label>
                <select className="form-control" value={purpose} onChange={e => setPurpose(e.target.value)} required>
                  {purposes.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>

            {/* Outcome status */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Résultat *</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                {['commande', 'non-commande'].map(opt => (
                  <label key={opt} onClick={() => setStatus(opt)} style={{
                    display: 'flex', alignItems: 'center', gap: '0.625rem',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${status === opt ? (opt === 'commande' ? 'rgba(16,185,129,0.5)' : 'rgba(239,68,68,0.5)') : 'var(--border-color)'}`,
                    background: status === opt ? (opt === 'commande' ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)') : 'rgba(255,255,255,0.02)',
                    cursor: 'pointer', transition: 'all 0.2s', userSelect: 'none'
                  }}>
                    <div style={{
                      width: '16px', height: '16px', borderRadius: '50%',
                      border: `2px solid ${status === opt ? (opt === 'commande' ? 'var(--color-success)' : 'var(--color-danger)') : 'var(--text-muted)'}`,
                      background: status === opt ? (opt === 'commande' ? 'var(--color-success)' : 'var(--color-danger)') : 'transparent',
                      flexShrink: 0
                    }} />
                    <span style={{ fontSize: '0.875rem', fontWeight: 500, color: status === opt ? '#fff' : 'var(--text-muted)', textTransform: 'capitalize' }}>
                      {opt === 'commande' ? '✓ Commande' : '✗ Non-commande'}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Non-order reason (conditional) */}
            {status === 'non-commande' && (
              <div className="form-group" style={{ margin: 0, animation: 'fadeIn 0.2s ease' }}>
                <label className="form-label">Raison du non-achat *</label>
                <select className="form-control" value={nonOrderReason} onChange={e => setNonOrderReason(e.target.value)} required>
                  <option value="" disabled>Sélectionner la raison...</option>
                  {nonOrderReasons.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            )}

            {/* Comment */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Observations / Commentaires</label>
              <textarea className="form-control" rows="3" placeholder="Résumé de la visite, points importants..." value={comment} onChange={e => setComment(e.target.value)} />
            </div>

            {/* Photo Upload — required for new visits */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">
                Photo de preuve {!visit && <span style={{ color: 'var(--color-danger)' }}>*</span>}
              </label>

              {/* Photo preview */}
              {photoPreview ? (
                <div style={{ position: 'relative', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--border-color)', marginBottom: '0.5rem' }}>
                  <img src={photoPreview} alt="Aperçu" style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', display: 'block' }} />
                  <button type="button" onClick={() => { setPhotoFile(null); setPhotoPreview(null); fileInputRef.current.value = ''; }}
                    style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', background: 'rgba(239,68,68,0.85)', border: 'none', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}>
                    <X size={14} />
                  </button>
                  <div style={{ position: 'absolute', bottom: '0.5rem', left: '0.5rem', background: 'rgba(16,185,129,0.9)', borderRadius: '9999px', padding: '0.2rem 0.6rem', fontSize: '0.7rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <CheckCircle size={12} /> Photo ajoutée
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    border: `2px dashed ${!visit ? 'rgba(212,175,55,0.4)' : 'var(--border-color)'}`,
                    borderRadius: 'var(--radius-sm)',
                    padding: '1.5rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: 'rgba(255,255,255,0.02)',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(212,175,55,0.05)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                >
                  <Upload size={28} style={{ color: 'var(--color-gold)', marginBottom: '0.5rem' }} />
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#fff', marginBottom: '0.25rem' }}>
                    {visit ? 'Changer la photo (optionnel)' : 'Ajouter une photo de preuve'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>JPG, PNG, GIF jusqu'à 5 Mo</div>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handlePhotoChange}
              />
            </div>

          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn btn-primary">
              <Camera size={15} />
              {visit ? 'Mettre à jour' : 'Enregistrer la visite'}
            </button>
          </div>
        </form>

        <style dangerouslySetInnerHTML={{__html: `
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-4px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}} />
      </div>
    </div>
  );
};

export default VisitModal;
