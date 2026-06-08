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
import ProfileModal from './ProfileModal';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const toggleSidebar = () => setIsOpen(!isOpen);

  if (!user) return null;

  return (
    <>
      {/* Mobile Top Navigation Header */}
      <div className="mobile-header">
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
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Scrollable top section: profile + nav */}
        <div className="sidebar-scroll-area">
          {/* Top User Profile Card — click to open profile popup */}
          <div
            className="sidebar-profile-card"
            onClick={() => setIsProfileOpen(true)}
            title="Voir mon profil"
            style={{ cursor: 'pointer' }}
          >
            <div className="sidebar-avatar" style={{ overflow: 'hidden' }}>
              {user.profilePicture ? (
                <img src={`http://localhost:5000${user.profilePicture}`} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <>{user.firstName?.[0]}{user.lastName?.[0]}</>
              )}
            </div>
            <span className="sidebar-username">
              {user.firstName} {user.lastName}
            </span>
            <span className="badge sidebar-role-badge">
              {user.role}
            </span>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.25rem', opacity: 0.6 }}>Cliquer pour voir le profil</span>
          </div>

          {/* Navigation Links */}
          <nav className="sidebar-nav">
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

            {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
              <NavLink to="/users" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <Users size={18} />
                Comptes Utilisateurs
              </NavLink>
            )}
          </nav>
        </div>

        {/* Footer — always pinned at bottom, never scrolls away */}
        <div className="sidebar-footer">
          <button onClick={() => setIsGuideOpen(true)} className="btn btn-secondary sidebar-footer-btn">
            <BookOpen size={16} />
            Guide d'utilisation
          </button>

          <button
            onClick={logout}
            className="btn sidebar-logout-btn"
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--color-danger)';
              e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)';
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '';
              e.currentTarget.style.borderColor = '';
              e.currentTarget.style.background = '';
            }}
          >
            <LogOut size={16} />
            Déconnexion
          </button>
        </div>
      </aside>

      <GuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} user={user} />

      <style dangerouslySetInnerHTML={{__html: `
        /* ── Sidebar shell ── */
        .sidebar {
          width: 260px;
          min-width: 260px;
          flex-shrink: 0;
          background: var(--bg-card);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          height: 100vh;
          position: sticky;
          top: 0;
          overflow: hidden;          /* prevents outer scroll bar */
          z-index: 998;
          transition: transform var(--transition-normal);
        }

        /* ── Scrollable area (profile + nav) ── */
        .sidebar-scroll-area {
          flex: 1;
          overflow-y: auto;
          padding: 1.5rem 1.25rem 1rem;
          display: flex;
          flex-direction: column;
          gap: 0;
          /* thin custom scrollbar inside sidebar */
          scrollbar-width: thin;
          scrollbar-color: var(--border-color) transparent;
        }
        .sidebar-scroll-area::-webkit-scrollbar { width: 4px; }
        .sidebar-scroll-area::-webkit-scrollbar-thumb {
          background: var(--border-color);
          border-radius: 4px;
        }

        /* ── Profile card ── */
        .sidebar-profile-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 1.25rem 0.75rem;
          margin-bottom: 1.75rem;
          background: rgba(10, 17, 26, 0.5);
          border: 1px solid rgba(255,255,255,0.05);
          border-radius: var(--radius-md);
          position: relative;
          flex-shrink: 0;
        }
        .sidebar-profile-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: var(--color-gold);
          opacity: 0.5;
          border-radius: var(--radius-md) var(--radius-md) 0 0;
        }

        .sidebar-avatar {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--color-gold), var(--color-gold-dark));
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 1.375rem;
          color: #000;
          margin-bottom: 0.75rem;
          box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
          flex-shrink: 0;
        }

        .sidebar-username {
          font-weight: 700;
          font-size: 0.9375rem;
          color: #fff;
          font-family: var(--font-heading);
          margin-bottom: 0.375rem;
          line-height: 1.3;
        }

        .sidebar-role-badge {
          font-size: 0.6rem;
          background: transparent;
          border: 1px solid var(--color-gold);
          color: var(--color-gold);
        }

        /* ── Nav links ── */
        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.8rem 1rem;
          color: var(--text-muted);
          text-decoration: none;
          font-weight: 500;
          font-size: 0.9375rem;
          border-radius: var(--radius-sm);
          transition: all 0.25s ease;
          border-left: 3px solid transparent;
          white-space: nowrap;
        }
        .nav-link:hover {
          color: var(--text-main);
          background: rgba(255,255,255,0.03);
          border-left-color: rgba(212, 175, 55, 0.35);
        }
        .nav-link.active {
          color: var(--color-gold);
          background: linear-gradient(90deg, rgba(212,175,55,0.07), transparent);
          border-left-color: var(--color-gold);
        }

        /* ── Footer (always visible, never scrolls away) ── */
        .sidebar-footer {
          flex-shrink: 0;
          padding: 1rem 1.25rem 1.25rem;
          border-top: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          gap: 0.625rem;
          background: var(--bg-card);  /* same as sidebar so it masks scroll content */
        }

        .sidebar-footer-btn {
          width: 100%;
          justify-content: center;
        }

        .sidebar-logout-btn {
          width: 100%;
          justify-content: center;
          background: transparent;
          color: var(--text-muted);
          border: 1px solid var(--border-color);
        }

        /* ── Mobile header (hidden on desktop) ── */
        .mobile-header {
          display: none;
          position: fixed;
          top: 0; left: 0; right: 0;
          height: 60px;
          background: rgba(14, 24, 38, 0.95);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border-color);
          align-items: center;
          justify-content: space-between;
          padding: 0 1.25rem;
          z-index: 999;
        }

        /* ── Mobile overrides ── */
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
            width: 100% !important;
            max-width: 300px !important;
            transform: translateX(-100%);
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
