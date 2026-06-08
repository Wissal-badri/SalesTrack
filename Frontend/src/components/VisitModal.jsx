import React, { useState, useEffect, useRef } from 'react';
import { X, Camera, CheckCircle, AlertTriangle, MapPin, Upload, Eye, ExternalLink } from 'lucide-react';

const VisitModal = ({ isOpen, onClose, onSave, visit = null, clients = [], isReadOnly = false }) => {
  const [clientId, setClientId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [purpose, setPurpose] = useState('suivi client');
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState('commande');
  const [nonOrderReason, setNonOrderReason] = useState('');
  const [error, setError] = useState('');

  // Local uploaded files
  const [photoFiles, setPhotoFiles] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);
  const fileInputRef = useRef();

  // Existing uploaded photos (for edit/view modes)
  const [existingPhotos, setExistingPhotos] = useState([]);

  // Lightbox for full screen image preview
  const [lightboxImg, setLightboxImg] = useState(null);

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
      
      // Parse photo URLs
      if (visit.photoUrls && visit.photoUrls.length > 0) {
        setExistingPhotos(visit.photoUrls.map(url => `http://localhost:5000${url}`));
      } else if (visit.photoUrl) {
        setExistingPhotos([`http://localhost:5000${visit.photoUrl}`]);
      } else {
        setExistingPhotos([]);
      }

      setPhotoFiles([]);
      setPhotoPreviews([]);
      
      if (visit.gpsLat && visit.gpsLng) {
        setGpsCoords({ lat: Number(visit.gpsLat), lng: Number(visit.gpsLng) });
        setGpsStatus('captured');
      } else {
        setGpsStatus('unavailable');
        setGpsCoords(null);
      }
    } else {
      setClientId(clients[0]?.id || '');
      setDate(new Date().toISOString().split('T')[0]);
      setPurpose('suivi client');
      setComment('');
      setStatus('commande');
      setNonOrderReason('');
      setPhotoFiles([]);
      setPhotoPreviews([]);
      setExistingPhotos([]);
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
    }

    setError('');
  }, [isOpen, visit, clients]);

  if (!isOpen) return null;

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    let hasError = false;
    const newFiles = [];
    const newPreviews = [];

    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        setError('Chaque photo ne doit pas dépasser 5 Mo.');
        hasError = true;
      } else {
        newFiles.push(file);
        newPreviews.push(URL.createObjectURL(file));
      }
    });

    if (hasError) return;

    setPhotoFiles(prev => [...prev, ...newFiles]);
    setPhotoPreviews(prev => [...prev, ...newPreviews]);
    setError('');
  };

  const handleRemoveLocalPhoto = (index) => {
    setPhotoFiles(prev => prev.filter((_, i) => i !== index));
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!clientId) { setError('Veuillez sélectionner un client.'); return; }
    
    // Photo proof check for COMMERCIAL
    const totalPhotos = existingPhotos.length + photoFiles.length;
    if (!visit && totalPhotos === 0) {
      setError('⚠️ Au moins une photo de preuve est obligatoire pour valider la visite.');
      return;
    }

    const payload = {
      clientId: parseInt(clientId),
      date,
      purpose,
      comment,
      status,
      nonOrderReason: status === 'non-commande' ? nonOrderReason : null,
      ...(gpsCoords && { gpsLat: gpsCoords.lat, gpsLng: gpsCoords.lng })
    };

    onSave(payload, photoFiles);
  };

  const selectedClient = clients.find(c => Number(c.id) === Number(clientId));
  const googleMapsUrl = gpsCoords ? `https://www.google.com/maps/search/?api=1&query=${gpsCoords.lat},${gpsCoords.lng}` : null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content" 
        style={{ 
          maxWidth: '560px', 
          maxHeight: '90vh', 
          display: 'flex', 
          flexDirection: 'column', 
          overflow: 'hidden' 
        }} 
        onClick={e => e.stopPropagation()}
      >
        {/* Gold accent line */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg, transparent, var(--color-gold), transparent)', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0' }} />

        <div className="modal-header" style={{ flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Camera size={20} style={{ color: 'var(--color-gold)' }} />
            <h3 style={{ margin: 0 }}>
              {isReadOnly ? 'Détails de la Visite' : visit ? 'Modifier la Visite' : 'Enregistrer une Visite'}
            </h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', flexGrow: 1 }}>
          <div className="modal-body" style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingRight: '0.5rem' }}>
            
            {/* Error display */}
            {error && (
              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', color: 'var(--color-danger)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={16} /> {error}
              </div>
            )}

            {/* GPS coordinates mapping */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.625rem 0.875rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.06)', fontSize: '0.8125rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={14} style={{ color: gpsStatus === 'captured' ? 'var(--color-success)' : 'var(--text-muted)' }} />
                {gpsStatus === 'pending' && <span style={{ color: 'var(--text-muted)' }}>Localisation en cours...</span>}
                {gpsStatus === 'captured' && <span style={{ color: 'var(--color-success)', fontWeight: 500 }}>✅ Localisation capturée ({gpsCoords?.lat?.toFixed(5)}, {gpsCoords?.lng?.toFixed(5)})</span>}
                {gpsStatus === 'unavailable' && <span style={{ color: 'var(--text-muted)' }}>⚠️ Localisation non disponible</span>}
              </div>
              {gpsStatus === 'captured' && googleMapsUrl && (
                <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-gold)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}>
                  Voir sur Maps <ExternalLink size={12} />
                </a>
              )}
            </div>

            {/* Client selection */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Client</label>
              {isReadOnly ? (
                <div className="form-control" style={{ background: 'rgba(255,255,255,0.02)', color: '#fff', border: '1px solid var(--border-color)' }}>
                  {selectedClient ? `${selectedClient.name} (${selectedClient.code})` : visit?.client ? `${visit.client.name} (${visit.client.code})` : '—'}
                </div>
              ) : (
                <select className="form-control" value={clientId} onChange={e => setClientId(e.target.value)} disabled={!!visit} required>
                  <option value="" disabled>Sélectionner un client...</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
                </select>
              )}
            </div>

            {/* Date + Purpose row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Date</label>
                {isReadOnly ? (
                  <div className="form-control" style={{ background: 'rgba(255,255,255,0.02)', color: '#fff', border: '1px solid var(--border-color)' }}>{date}</div>
                ) : (
                  <input type="date" className="form-control" value={date} onChange={e => setDate(e.target.value)} required />
                )}
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Objectif</label>
                {isReadOnly ? (
                  <div className="form-control" style={{ background: 'rgba(255,255,255,0.02)', color: '#fff', border: '1px solid var(--border-color)', textTransform: 'capitalize' }}>{purpose}</div>
                ) : (
                  <select className="form-control" value={purpose} onChange={e => setPurpose(e.target.value)} required>
                    {purposes.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                )}
              </div>
            </div>

            {/* Outcome status */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Résultat</label>
              {isReadOnly ? (
                <div style={{ display: 'flex' }}>
                  <span className={`badge ${status === 'commande' ? 'badge-success' : 'badge-danger'}`} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                    {status === 'commande' ? '✓ Commande (Ordre passé)' : '✗ Non-commande'}
                  </span>
                </div>
              ) : (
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
              )}
            </div>

            {/* Non-order reason */}
            {status === 'non-commande' && (
              <div className="form-group" style={{ margin: 0, animation: 'fadeIn 0.2s ease' }}>
                <label className="form-label">Raison du non-achat</label>
                {isReadOnly ? (
                  <div className="form-control" style={{ background: 'rgba(255,255,255,0.02)', color: 'var(--color-danger)', border: '1px solid var(--border-color)', fontStyle: 'italic' }}>
                    {nonOrderReason || '—'}
                  </div>
                ) : (
                  <select className="form-control" value={nonOrderReason} onChange={e => setNonOrderReason(e.target.value)} required>
                    <option value="" disabled>Sélectionner la raison...</option>
                    {nonOrderReasons.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                )}
              </div>
            )}

            {/* Observations / Comments */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Observations / Commentaires</label>
              {isReadOnly ? (
                <div style={{ 
                  background: 'rgba(255,255,255,0.02)', 
                  color: 'var(--text-muted)', 
                  border: '1px solid var(--border-color)', 
                  padding: '0.75rem 1rem', 
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.875rem',
                  minHeight: '60px',
                  whiteSpace: 'pre-wrap'
                }}>
                  {comment || 'Aucune observation enregistrée.'}
                </div>
              ) : (
                <textarea className="form-control" rows="3" placeholder="Résumé de la visite, points importants..." value={comment} onChange={e => setComment(e.target.value)} />
              )}
            </div>

            {/* Photos section */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">
                Photos de preuve {!visit && !isReadOnly && <span style={{ color: 'var(--color-danger)' }}>*</span>}
              </label>

              {/* Photo thumbnails grid (existing & newly added) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '0.5rem' }}>
                
                {/* Existing uploaded photos */}
                {existingPhotos.map((imgUrl, idx) => (
                  <div key={`exist-${idx}`} style={{ position: 'relative', height: '100px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                    <img src={imgUrl} alt="Preuve" style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'pointer' }} onClick={() => setLightboxImg(imgUrl)} />
                    <div style={{ position: 'absolute', bottom: '0.25rem', left: '0.25rem', background: 'rgba(16,185,129,0.85)', borderRadius: '9999px', padding: '0.1rem 0.4rem', fontSize: '0.6rem', fontWeight: 600, color: '#fff' }}>
                      Enregistrée
                    </div>
                  </div>
                ))}

                {/* Local photo previews */}
                {photoPreviews.map((previewUrl, idx) => (
                  <div key={`local-${idx}`} style={{ position: 'relative', height: '100px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                    <img src={previewUrl} alt="Nouveau" style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'pointer' }} onClick={() => setLightboxImg(previewUrl)} />
                    {!isReadOnly && (
                      <button type="button" onClick={() => handleRemoveLocalPhoto(idx)}
                        style={{ position: 'absolute', top: '0.25rem', right: '0.25rem', background: 'rgba(239,68,68,0.85)', border: 'none', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}>
                        <X size={12} />
                      </button>
                    )}
                    <div style={{ position: 'absolute', bottom: '0.25rem', left: '0.25rem', background: 'rgba(212,175,55,0.85)', borderRadius: '9999px', padding: '0.1rem 0.4rem', fontSize: '0.6rem', fontWeight: 600, color: '#fff' }}>
                      Nouveau
                    </div>
                  </div>
                ))}

                {/* Add Photo block (only if not readOnly) */}
                {!isReadOnly && (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      height: '100px',
                      border: '2px dashed var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      background: 'rgba(255,255,255,0.02)',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--color-gold)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
                  >
                    <Upload size={20} style={{ color: 'var(--color-gold)', marginBottom: '0.25rem' }} />
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Ajouter</span>
                  </div>
                )}
              </div>

              {/* Warnings and Fallbacks */}
              {!isReadOnly && existingPhotos.length === 0 && photoFiles.length === 0 && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem', border: '1px dashed rgba(255,255,255,0.05)', borderRadius: 'var(--radius-sm)' }}>
                  Aucune photo attachée. Sélectionnez des photos de preuve. (5 Mo maximum par fichier)
                </div>
              )}

              {isReadOnly && existingPhotos.length === 0 && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem', border: '1px dashed rgba(255,255,255,0.05)', borderRadius: 'var(--radius-sm)' }}>
                  Aucune photo attachée pour cette visite.
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handlePhotoChange}
              />
            </div>

          </div>

          <div className="modal-footer" style={{ flexShrink: 0 }}>
            {isReadOnly ? (
              <button type="button" className="btn btn-secondary" style={{ width: '100%' }} onClick={onClose}>Fermer</button>
            ) : (
              <>
                <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
                <button type="submit" className="btn btn-primary">
                  <Camera size={15} />
                  {visit ? 'Mettre à jour' : 'Enregistrer la visite'}
                </button>
              </>
            )}
          </div>
        </form>

        <style dangerouslySetInnerHTML={{__html: `
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-4px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}} />
      </div>

      {/* Lightbox popups for fullscreen photos */}
      {lightboxImg && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.9)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            cursor: 'zoom-out'
          }}
          onClick={() => setLightboxImg(null)}
        >
          <img 
            src={lightboxImg} 
            alt="Agrandissement" 
            style={{ 
              maxWidth: '100%', 
              maxHeight: '100%', 
              objectFit: 'contain',
              borderRadius: 'var(--radius-sm)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.8)'
            }} 
          />
          <button 
            onClick={() => setLightboxImg(null)}
            style={{
              position: 'absolute',
              top: '1.5rem',
              right: '1.5rem',
              background: 'rgba(255,255,255,0.1)',
              border: 'none',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              cursor: 'pointer'
            }}
          >
            <X size={24} />
          </button>
        </div>
      )}
    </div>
  );
};

export default VisitModal;
