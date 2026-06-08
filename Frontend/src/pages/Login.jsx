import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, Shield, Briefcase, UserCheck } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setError(result.message);
    }
  };

  const autofill = (userEmail, userPass) => {
    setEmail(userEmail);
    setPassword(userPass);
    setError('');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(ellipse at top, rgba(212, 175, 55, 0.05), transparent 50%), var(--bg-main)',
      padding: '1.5rem',
      position: 'relative',
      overflow: 'hidden',
      fontFamily: 'var(--font-sans)'
    }}>
      {/* Background Decor */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '40vh',
        background: 'linear-gradient(180deg, rgba(212, 175, 55, 0.03) 0%, transparent 100%)',
        pointerEvents: 'none'
      }} />

      <div style={{
        width: '100%',
        maxWidth: '440px',
        background: 'rgba(14, 24, 38, 0.8)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        borderRadius: 'var(--radius-lg)',
        padding: '3rem',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
        position: 'relative',
        zIndex: 10
      }}>
        
        {/* Gold Header Accent */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '80px',
          height: '2px',
          background: 'var(--color-gold)',
          boxShadow: '0 2px 10px rgba(212, 175, 55, 0.5)'
        }} />

        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h1 style={{ 
            fontSize: '2.5rem', 
            fontWeight: 800, 
            letterSpacing: '-0.02em', 
            margin: '0 0 0.5rem 0',
            fontFamily: 'var(--font-heading)',
            color: '#fff'
          }}>
            Sales<span style={{ color: 'var(--color-gold)' }}>Track</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: 500 }}>
            Accès au Portail Sécurisé
          </p>
        </div>

        {/* Quick Login Test Accounts */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <button type="button" onClick={() => autofill('admin@salestrack.com', 'admin123')} className="lux-pill">
              <Shield size={14} /> Admin
            </button>
            <button type="button" onClick={() => autofill('nadia.elfassi@salestrack.com', 'manager123')} className="lux-pill">
              <Briefcase size={14} /> Manager
            </button>
            <button type="button" onClick={() => autofill('commercial@salestrack.com', 'commercial123')} className="lux-pill">
              <UserCheck size={14} /> Agent
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255, 255, 255, 0.05)' }}></div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>ou via email</span>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255, 255, 255, 0.05)' }}></div>
        </div>

        {/* Error State */}
        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: 'var(--color-danger)',
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.875rem',
            marginBottom: '1.5rem',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group" style={{ margin: 0 }}>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                className="form-control"
                style={{ 
                  width: '100%', 
                  paddingLeft: '3rem', 
                  height: '52px', 
                  fontSize: '1rem',
                  background: 'rgba(10, 17, 26, 0.5)',
                  borderColor: 'rgba(255, 255, 255, 0.05)'
                }}
                placeholder="Adresse Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Mail size={18} style={{
                position: 'absolute',
                left: '1.25rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-gold)'
              }} />
            </div>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                className="form-control"
                style={{ 
                  width: '100%', 
                  paddingLeft: '3rem', 
                  height: '52px', 
                  fontSize: '1rem',
                  background: 'rgba(10, 17, 26, 0.5)',
                  borderColor: 'rgba(255, 255, 255, 0.05)'
                }}
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Lock size={18} style={{
                position: 'absolute',
                left: '1.25rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-gold)'
              }} />
            </div>
          </div>

          <button
            type="submit"
            style={{ 
              width: '100%', 
              marginTop: '1rem', 
              height: '52px',
              fontSize: '1rem',
              fontWeight: 700,
              fontFamily: 'var(--font-heading)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              background: 'linear-gradient(90deg, var(--color-gold), var(--color-gold-dark))',
              color: '#000',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(212, 175, 55, 0.2)',
              transition: 'all 0.3s ease'
            }}
            disabled={loading}
            onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 6px 20px rgba(212, 175, 55, 0.4)'}
            onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 4px 15px rgba(212, 175, 55, 0.2)'}
          >
            {loading ? 'Connexion en cours...' : 'Se Connecter'}
          </button>
        </form>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .lux-pill {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          cursor: pointer;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          color: var(--text-muted);
          transition: all 0.3s ease;
          font-family: var(--font-heading);
        }

        .lux-pill:hover {
          color: var(--color-gold);
          border-color: var(--color-gold);
          background: rgba(212, 175, 55, 0.05);
        }
      `}} />
    </div>
  );
};

export default Login;
