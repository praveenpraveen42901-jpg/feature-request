import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  LayoutDashboard,
  Plus,
  ListTodo,
  ShieldCheck,
  User,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Logo } from '@/components/common/Logo';
import { ThemeSelector, ThemeToggle } from '@/components/common/ThemeToggle';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';
import { toast } from 'sonner';

function getBreadcrumbs(pathname, isAdmin) {
  const root = isAdmin
    ? { label: 'Admin', to: '/admin' }
    : { label: 'Workspace', to: '/dashboard' };

  if (pathname === '/dashboard' || pathname === '/admin') {
    return [root, { label: 'Overview' }];
  }
  if (pathname === '/requests/new') {
    return [root, { label: 'My Requests', to: '/requests' }, { label: 'New Request' }];
  }
  if (pathname === '/requests') {
    return [root, { label: 'My Requests' }];
  }
  if (pathname.startsWith('/requests/')) {
    return [root, { label: 'My Requests', to: '/requests' }, { label: 'Details' }];
  }
  if (pathname === '/admin/requests') {
    return [root, { label: 'All Requests' }];
  }
  if (pathname.startsWith('/admin/requests/')) {
    return [root, { label: 'All Requests', to: '/admin/requests' }, { label: 'Details' }];
  }
  if (pathname === '/profile') {
    return [root, { label: 'Account' }];
  }
  return [root];
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role === 'ADMIN';
  const breadcrumbs = getBreadcrumbs(location.pathname, isAdmin);

  const navItems = isAdmin
    ? [
        { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
        { to: '/admin/requests', label: 'All Requests', icon: ShieldCheck },
        { to: '/profile', label: 'Account', icon: User },
      ]
    : [
        { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
        { to: '/requests', label: 'My Requests', icon: ListTodo, end: true },
        { to: '/requests/new', label: 'New Request', icon: Plus },
        { to: '/profile', label: 'Account', icon: User },
      ];

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/login');
  };

  const SidebarContent = ({ mobile = false }) => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-[60px] items-center justify-between px-4">
          <Logo
            to={isAdmin ? '/admin' : '/dashboard'}
            compact={!mobile && collapsed}
          />
          {mobile ? (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden h-7 w-7 lg:inline-flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>

        {(mobile || !collapsed) && (
          <div className="px-4 pb-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-subtle">
              {isAdmin ? 'Admin Console' : 'Product Feedback'}
            </span>
          </div>
        )}

        <nav className="space-y-1 px-2.5" aria-label="Sidebar navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => mobile && setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-md px-3 py-2 text-[14px] transition-colors duration-150',
                  isActive
                    ? 'bg-brand-subtle font-medium text-brand'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                  !mobile && collapsed && 'justify-center px-2'
                )
              }
              title={!mobile && collapsed ? item.label : undefined}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {(mobile || !collapsed) && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-border p-3">
        {(mobile || !collapsed) && (
          <ThemeSelector />
        )}

        {(mobile || !collapsed) && user && (
          <div className="rounded-md bg-secondary/70 px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-medium text-foreground">
                {user.name}
              </p>
              <span className="font-mono text-[10px] uppercase text-muted-foreground">
                {user.role}
              </span>
            </div>
            <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-[13px] text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground',
            !mobile && collapsed && 'justify-center px-2'
          )}
          title={!mobile && collapsed ? 'Sign out' : undefined}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(mobile || !collapsed) && <span>Sign out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar (240px) */}
      <aside
        className={cn(
          'hidden shrink-0 border-r border-border bg-surface transition-all duration-150 lg:block',
          collapsed ? 'w-[64px]' : 'w-[240px]'
        )}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <>
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[248px] border-r border-border bg-surface lg:hidden">
            <SidebarContent mobile />
          </aside>
        </>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur-sm lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="h-8 w-8 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </Button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs">
              {breadcrumbs.map((crumb, idx) => (
                <span key={idx} className="flex items-center gap-1.5">
                  {idx > 0 && (
                    <ChevronRight className="h-3.5 w-3.5 text-subtle" />
                  )}
                  {crumb.to ? (
                    <Link
                      to={crumb.to}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="font-medium text-foreground">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            {!isAdmin && location.pathname !== '/requests/new' && (
              <Button
                size="sm"
                onClick={() => navigate('/requests/new')}
                className="hidden sm:inline-flex"
              >
                <Plus className="h-3.5 w-3.5" />
                New Request
              </Button>
            )}
            <Link
              to="/profile"
              aria-label="Account profile"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-secondary text-xs font-medium text-foreground transition-colors hover:border-border-strong"
              title={user?.name}
            >
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
