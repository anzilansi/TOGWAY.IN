import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingBag,
  Boxes,
  Tag,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  User,
} from 'lucide-react';
import { TogwayEmblem } from '../common/TogwayEmblem';
import { TogwayLogo } from '../common/TogwayLogo';

export const AdminLayout = ({ children }) => {
  const { admin, isAuthenticated, logout } = useAuth();
  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  const menuItems = [
    { label: 'Dashboard', path: '/admindashboard', icon: LayoutDashboard },
    { label: 'Products', path: '/admin/products', icon: Package },
    { label: 'Categories', path: '/admin/categories', icon: Layers },
    { label: 'Orders', path: '/admin/orders', icon: ShoppingBag },
    { label: 'Inventory', path: '/admin/inventory', icon: Boxes },
    { label: 'Discounts', path: '/admin/discounts', icon: Tag },
    { label: 'Store Settings', path: '/admin/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-dark-indigo)', maxWidth: '100%', overflowX: 'hidden' }}>
      {/* Mobile Drawer Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setMobileSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(10, 12, 24, 0.72)',
            backdropFilter: 'blur(3px)',
            zIndex: 99,
          }}
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          width: '260px',
          backgroundColor: 'var(--color-midnight-indigo)',
          borderRight: '1px solid var(--border-light)',
          display: 'flex',
          flexDirection: 'column',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 100,
        }}
        className={`admin-sidebar ${mobileSidebarOpen ? 'mobile-open' : ''}`}
      >
        {/* Brand Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid var(--border-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <Link to="/admindashboard" style={{ textDecoration: 'none', display: 'block', marginBottom: '0.4rem' }}>
              <TogwayLogo height={42} color="var(--color-vanilla-cream)" />
            </Link>
            <div style={{ fontSize: '0.7rem', color: 'var(--color-accent-gold)', fontWeight: '700', letterSpacing: '0.08em' }}>
              ADMIN CONSOLE
            </div>
          </div>
          <button
            onClick={() => setMobileSidebarOpen(false)}
            style={{ display: 'none', color: 'var(--color-muted-lavender)' }}
            className="mobile-close-btn"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Items */}
        <nav style={{ flex: 1, padding: '1.25rem 0.85rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileSidebarOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.85rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.92rem',
                  fontWeight: active ? '700' : '500',
                  color: active ? 'var(--color-dark-indigo)' : 'var(--color-muted-lavender)',
                  backgroundColor: active ? 'var(--color-vanilla-cream)' : 'transparent',
                  transition: 'all 0.2s ease',
                }}
              >
                <Icon size={19} color={active ? 'var(--color-dark-indigo)' : 'var(--color-muted-lavender)'} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Info & Footer */}
        <div style={{
          padding: '1.25rem 1rem',
          borderTop: '1px solid var(--border-light)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-soft-indigo)',
              border: '1px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-vanilla-cream)',
            }}>
              <User size={16} />
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '0.88rem', fontWeight: '700', color: 'var(--color-vanilla-cream)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {admin?.fullName || admin?.username || 'Administrator'}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-muted-lavender)' }}>
                {admin?.role || 'ROLE_ADMIN'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link
              to="/"
              target="_blank"
              style={{
                flex: 1,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                fontSize: '0.78rem',
                color: 'var(--color-vanilla-cream)',
                backgroundColor: 'var(--color-dark-indigo)',
                padding: '0.5rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <ExternalLink size={13} />
              <span>Live Store</span>
            </Link>

            <button
              onClick={handleLogout}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-danger)',
                backgroundColor: 'var(--color-dark-indigo)',
                padding: '0.5rem 0.8rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)',
              }}
              title="Log out"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Mobile Header Bar */}
        <div style={{
          height: '60px',
          borderBottom: '1px solid var(--border-light)',
          backgroundColor: 'var(--color-midnight-indigo)',
          display: 'none',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 1.25rem',
        }} className="admin-mobile-header">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            style={{ color: 'var(--color-vanilla-cream)' }}
          >
            <Menu size={24} />
          </button>
          <span style={{ fontWeight: '700', color: 'var(--color-vanilla-cream)' }}>
            TOGWAY ADMIN
          </span>
          <Link to="/" target="_blank" style={{ color: 'var(--color-muted-lavender)' }}>
            <ExternalLink size={18} />
          </Link>
        </div>

        <main style={{ flex: 1, padding: '2.5rem', overflowY: 'auto' }} className="admin-main">
          {children}
        </main>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .admin-sidebar {
            position: fixed !important;
            left: -260px;
            transition: left 0.3s ease;
          }
          .admin-sidebar.mobile-open {
            left: 0 !important;
          }
          .admin-mobile-header {
            display: flex !important;
          }
          .mobile-close-btn {
            display: block !important;
          }
          .admin-main {
            padding: 1.5rem !important;
          }
        }
      `}</style>
    </div>
  );
};
