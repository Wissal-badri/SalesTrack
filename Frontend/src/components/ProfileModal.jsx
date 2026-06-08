import React, { useEffect, useRef } from 'react';
import { X, Mail, Shield, User, Phone, Calendar, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { uploadProfilePicture } from '../services/userService';

/**
 * ProfileModal — Luxury profile popup shown when clicking on the sidebar avatar.
 * Props:
 *  - isOpen: boolean
 *  - onClose: () => void
 *  - user: object (from AuthContext)
 */
const ProfileModal = ({ isOpen, onClose, user }) => {
  const { updateUserContext } = useAuth();
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen || !user) return null;

  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();

  const roleBadgeColor = {
    ADMIN: { bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)', text: '#ef4444' },
    MANAGER: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', text: '#f59e0b' },
    COMMERCIAL: { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)', text: '#10b981' },
  }[user.role] || { bg: 'transparent', border: 'var(--border-color)', text: 'var(--text-muted)' };

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      style={{ zIndex: 1050, alignItems: 'center', justifyContent: 'center' }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'rgba(10, 17, 26, 0.97)',
          border: '1px solid rgba(212, 175, 55, 0.2)',
          borderRadius: 'var(--radius-lg)',
          width: '340px',
          overflow: 'hidden',
          boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 40px rgba(212,175,55,0.04)',
          animation: 'profileSlideIn 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
          marginLeft: '4px',
          marginTop: '0'
        }}
      >
        {/* Gold accent top bar */}
        <div style={{
          height: '3px',
          background: 'linear-gradient(90deg, transparent, var(--color-gold), transparent)'
        }} />

        {/* Header */}
        <div style={{
          padding: '1.5rem 1.5rem 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start'
        }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Mon Profil
          </span>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px', borderRadius: '4px', display: 'flex' }}
            onMouseEnter={e => e.currentTarget.style.color = '#fff'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <X size={16} />
          </button>
        </div>

        {/* Avatar + Name block */}
        <div style={{
          padding: '1.25rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem'
        }}>
          {/* Avatar */}
          <div 
            onClick={() => fileInputRef.current?.click()}
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--color-gold), var(--color-gold-dark))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '1.5rem',
              color: '#000',
              flexShrink: 0,
              boxShadow: '0 0 0 3px rgba(212,175,55,0.2), 0 6px 20px rgba(212,175,55,0.2)',
              cursor: 'pointer',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            {user.profilePicture ? (
              <img src={`http://localhost:5000${user.profilePicture}`} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              initials
            )}
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              background: 'rgba(0,0,0,0.5)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '24px',
              opacity: 0,
              transition: 'opacity 0.2s ease-in-out',
            }}
            onMouseEnter={e => e.currentTarget.style.opacity = 1}
            onMouseLeave={e => e.currentTarget.style.opacity = 0}
            >
              <Camera size={14} color="#fff" />
            </div>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            style={{ display: 'none' }} 
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files[0];
              if (file) {
                try {
                  const updatedUser = await uploadProfilePicture(file);
                  updateUserContext(updatedUser);
                } catch (error) {
                  alert(error.response?.data?.message || 'Failed to upload profile picture');
                }
              }
            }}
          />

          <div style={{ minWidth: 0 }}>
            <div style={{
              fontSize: '1.0625rem',
              fontWeight: 700,
              color: '#fff',
              fontFamily: 'var(--font-heading)',
              lineHeight: 1.3,
              marginBottom: '0.375rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {user.firstName} {user.lastName}
            </div>
            {/* Role badge */}
            <span style={{
              display: 'inline-block',
              fontSize: '0.65rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              padding: '0.2rem 0.6rem',
              borderRadius: '9999px',
              background: roleBadgeColor.bg,
              border: `1px solid ${roleBadgeColor.border}`,
              color: roleBadgeColor.text
            }}>
              {user.role}
            </span>
          </div>
        </div>

        {/* Gold divider line */}
        <div style={{ height: '1px', background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.4), transparent)', margin: '0 1.5rem' }} />

        {/* Info fields */}
        <div style={{ padding: '1rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>

          {/* Identifiant */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
            <User size={15} style={{ color: 'var(--color-gold)', flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.625rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.15rem' }}>
                Identifiant
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.firstName} {user.lastName}
              </div>
            </div>
          </div>

          {/* Email */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
            <Mail size={15} style={{ color: 'var(--color-gold)', flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.625rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.15rem' }}>
                Email
              </div>
              <div style={{ fontSize: '0.875rem', fontWeight: 500, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.email}
              </div>
            </div>
          </div>

          {/* Role */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
            <Shield size={15} style={{ color: 'var(--color-gold)', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.625rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.15rem' }}>
                Niveau d'accès
              </div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: roleBadgeColor.text }}>
                {user.role === 'ADMIN' ? 'Administrateur Système'
                  : user.role === 'MANAGER' ? 'Manager Commercial'
                  : 'Commercial Terrain'}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '0.875rem 1.5rem 1.25rem',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Session active · SalesTrack v1.0</span>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes profileSlideIn {
          from { opacity: 0; transform: translateX(-12px) scale(0.97); }
          to   { opacity: 1; transform: translateX(0) scale(1); }
        }
      `}} />
    </div>
  );
};

export default ProfileModal;
