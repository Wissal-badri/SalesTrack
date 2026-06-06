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
  TrendingUp
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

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
        background: 'hsla(var(--bg-card) / 0.8)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid hsl(var(--border-color))',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1.25rem',
        zIndex: 999
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <TrendingUp style={{ color: 'hsl(var(--primary))' }} size={24} />
          <span style={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.03em' }}>SalesTrack</span>
        </div>
        <button onClick={toggleSidebar} style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'hsl(var(--text-main))'
        }}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} style={{
        width: '280px',
        background: 'hsla(var(--bg-card) / 0.75)',
        backdropFilter: 'blur(16px)',
        borderRight: '1px solid hsl(var(--border-color))',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '2rem 1.5rem',
        height: '100vh',
        position: 'sticky',
        top: 0,
        zIndex: 998,
        transition: 'transform var(--transition-normal)'
      }}>
        <div>
          {/* Logo & Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '3rem' }}>
            <div style={{
              background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))',
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px var(--glow-primary)'
            }}>
              <TrendingUp style={{ color: '#fff' }} size={20} />
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.5rem', letterSpacing: '-0.03em' }}>SalesTrack</span>
          </div>

          {/* Navigation Links */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={18} />
              Dashboard
            </NavLink>

            <NavLink to="/clients" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <UserSquare2 size={18} />
              Clients
            </NavLink>

            <NavLink to="/visits" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <CalendarDays size={18} />
              Visits
            </NavLink>

            <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <ShoppingBag size={18} />
              Orders
            </NavLink>

            {/* Admin and Manager User management tab */}
            {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
              <NavLink to="/users" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <Users size={18} />
                User Accounts
              </NavLink>
            )}
          </nav>
        </div>

        {/* Footer info & Logout */}
        <div style={{
          borderTop: '1px solid hsl(var(--border-color))',
          paddingTop: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          {/* User profile capsule */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'hsl(var(--primary) / 0.1)',
              border: '1px solid hsl(var(--primary) / 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '1rem',
              color: 'hsl(var(--primary))'
            }}>
              {user.firstName[0]}{user.lastName[0]}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span style={{ fontWeight: 600, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.firstName} {user.lastName}
              </span>
              <span className={`badge ${
                user.role === 'ADMIN' ? 'badge-danger' : user.role === 'MANAGER' ? 'badge-warning' : 'badge-success'
              }`} style={{ width: 'fit-content', marginTop: '0.25rem', padding: '0.125rem 0.375rem', fontSize: '0.65rem' }}>
                {user.role}
              </span>
            </div>
          </div>

          <button onClick={logout} className="btn btn-secondary" style={{
            width: '100%',
            justifyContent: 'flex-start',
            gap: '0.75rem',
            padding: '0.625rem 1rem'
          }}>
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Inject styling rules for mobile adaptive layout */}
      <style dangerouslySetInnerHTML={{__html: `
        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          color: hsl(var(--text-muted));
          text-decoration: none;
          font-weight: 500;
          font-size: 0.9375rem;
          border-radius: var(--radius-sm);
          transition: var(--transition-fast);
        }
        
        .nav-link:hover {
          color: hsl(var(--text-main));
          background: hsl(var(--border-color) / 0.3);
        }
        
        .nav-link.active {
          color: #fff;
          background: hsl(var(--primary) / 0.15);
          border: 1px solid hsl(var(--primary) / 0.3);
          box-shadow: 0 4px 12px hsl(var(--primary) / 0.05);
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
            border-right: 1px solid hsl(var(--border-color)) !important;
            border-top: 1px solid hsl(var(--border-color)) !important;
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
