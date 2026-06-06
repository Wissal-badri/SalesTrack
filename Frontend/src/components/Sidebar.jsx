import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  UserSquare2, 
  CalendarDays, 
  ShoppingBag, 
  LogOut, 
  Menu, 
  X,
  BookOpen
} from 'lucide-react';
import GuideModal from './GuideModal';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const toggleSidebar = () => setIsOpen(!isOpen);

  if (!user) return null;

  return (
    <>
      {/* Mobile Top Navigation Header */}
      <div className="mobile-header" style={{
        display: 'none',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '60px',
        background: 'rgba(14, 24, 38, 0.9)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-color)',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1.25rem',
        zIndex: 999
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--text-main)', fontFamily: 'var(--font-heading)' }}>
            Sales<span style={{ color: 'var(--color-gold)' }}>Track</span>
          </span>
        </div>
        <button onClick={toggleSidebar} style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--text-main)'
        }}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} style={{
        width: '280px',
        background: 'var(--bg-card)',
        borderRight: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '1.5rem',
        height: '100vh',
        position: 'sticky',
        top: 0,
        zIndex: 998,
        transition: 'transform var(--transition-normal)'
      }}>
        <div>
          {/* Top User Profile Card (Luxury Style) */}
          <div className="premium-card" style={{ 
            padding: '1.5rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginBottom: '2.5rem',
            textAlign: 'center',
            background: 'rgba(10, 17, 26, 0.5)'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--color-gold), var(--color-gold-dark))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '1.5rem',
              color: '#000',
              marginBottom: '1rem',
              boxShadow: '0 4px 15px rgba(212, 175, 55, 0.3)'
            }}>
              {user.firstName[0]}{user.lastName[0]}
            </div>
            <span style={{ 
              fontWeight: 700, 
              fontSize: '1rem', 
              color: '#fff', 
              fontFamily: 'var(--font-heading)',
              marginBottom: '0.25rem' 
            }}>
              {user.firstName} {user.lastName}
            </span>
            <span className={`badge`} style={{ 
              fontSize: '0.65rem',
              background: 'transparent',
              border: '1px solid var(--color-gold)',
              color: 'var(--color-gold)'
            }}>
              {user.role}
            </span>
          </div>

          {/* Navigation Links */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={18} />
              Vue d'ensemble
            </NavLink>

            <NavLink to="/clients" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <UserSquare2 size={18} />
              Clients
            </NavLink>

            <NavLink to="/visits" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <CalendarDays size={18} />
              Visites
            </NavLink>

            <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <ShoppingBag size={18} />
              Commandes
            </NavLink>

            {/* Admin and Manager User management tab */}
            {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
              <NavLink to="/users" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <Users size={18} />
                Comptes Utilisateurs
              </NavLink>
            )}
          </nav>
        </div>

        {/* Footer info & Logout */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          marginTop: '2rem'
        }}>
          <button onClick={() => setIsGuideOpen(true)} className="btn btn-secondary" style={{
            width: '100%',
            justifyContent: 'center',
            gap: '0.5rem'
          }}>
            <BookOpen size={16} />
            Guide
          </button>

          <button onClick={logout} className="btn" style={{
            background: 'transparent',
            color: 'var(--text-muted)',
            border: '1px solid var(--border-color)',
            width: '100%',
            justifyContent: 'center',
            gap: '0.5rem'
          }} onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--color-danger)';
            e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)';
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)';
          }} onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-muted)';
            e.currentTarget.style.borderColor = 'var(--border-color)';
            e.currentTarget.style.background = 'transparent';
          }}>
            <LogOut size={16} />
            Déconnexion
          </button>
        </div>
      </aside>

      <GuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />

      {/* Inject styling rules for navigation links and mobile */}
      <style dangerouslySetInnerHTML={{__html: `
        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.875rem 1rem;
          color: var(--text-muted);
          text-decoration: none;
          font-weight: 500;
          font-size: 0.9375rem;
          border-radius: var(--radius-sm);
          transition: all 0.3s ease;
          border-left: 3px solid transparent;
        }
        
        .nav-link:hover {
          color: var(--text-main);
          background: rgba(255, 255, 255, 0.03);
          border-left: 3px solid rgba(212, 175, 55, 0.3);
        }
        
        .nav-link.active {
          color: var(--color-gold);
          background: linear-gradient(90deg, rgba(212, 175, 55, 0.05), transparent);
          border-left: 3px solid var(--color-gold);
        }
        
        @media (max-width: 768px) {
          .mobile-header {
            display: flex !important;
          }
          .sidebar {
            position: fixed !important;
            top: 60px !important;
            bottom: 0 !important;
            left: 0 !important;
            height: calc(100vh - 60px) !important;
            transform: translateX(-100%) !important;
            width: 100% !important;
            max-width: 300px !important;
          }
          .sidebar.open {
            transform: translateX(0) !important;
          }
        }
      `}} />
    </>
  );
};

export default Sidebar;
