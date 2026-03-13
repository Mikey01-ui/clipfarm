import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

const Logo = () => (
  <div className="flex items-center gap-2">
    <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center">
      <i className="fa-solid fa-crop-simple text-brand-background text-lg" />
    </div>
    <span className="text-xl font-bold tracking-tight">
      clipfarm<span className="text-brand-primary">.ai</span>
    </span>
  </div>
);

const Sidebar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { signOut, profile } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (profile?.role !== 'admin') return;
    const fetchPending = async () => {
      const { count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');
      setPendingCount(count || 0);
    };
    fetchPending();
    // Refresh every 60 seconds while the sidebar is mounted
    const interval = setInterval(fetchPending, 60000);
    return () => clearInterval(interval);
  }, [profile]);

  const handleLogout = async () => {
    await signOut();
    navigate("/login");
  };

  const handleNav = (href) => {
    if (href !== '#') {
      navigate(href);
      setMobileOpen(false);
    }
  };

  const isActive = (href) =>
    href === '/search'
      ? pathname.startsWith('/search')
      : pathname === href;

  const navItems = [
    { label: 'Dashboard',   href: '/dashboard', icon: 'fa-solid fa-house' },
    { label: 'Search',      href: '/search',    icon: 'fa-solid fa-magnifying-glass' },
    { label: 'Saved Clips', href: '/saved',     icon: 'fa-solid fa-bookmark' },
    { label: 'Collections', href: '#',          icon: 'fa-solid fa-layer-group', soon: true },
  ];

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="p-6 pb-5">
        <Logo />
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.href}
            onClick={() => handleNav(item.href)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium w-full ${
              isActive(item.href)
                ? 'bg-primary/10 text-primary border border-primary/20'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <i className={`${item.icon} text-sm`} />
            <span>{item.label}</span>
            {item.soon && (
              <span className="ml-auto bg-white/5 text-slate-500 text-[9px] font-bold px-2 py-0.5 rounded-full">
                Soon
              </span>
            )}
          </button>
        ))}

        {/* Admin — only visible to admins */}
        {profile?.role === 'admin' && (
          <>
            <div className="my-3 border-t border-white/5" />
            <button
              onClick={() => handleNav('/admin')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium w-full ${
                pathname === '/admin'
                  ? 'bg-violet-500/10 text-violet-400 border border-violet-500/20'
                  : 'text-slate-400 hover:text-violet-400 hover:bg-violet-500/5'
              }`}
            >
              <i className="fa-solid fa-shield-halved text-sm" />
              <span>Admin</span>
              {pendingCount > 0 && (
                <span className="ml-auto bg-yellow-400 text-black text-[9px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-tight">
                  {pendingCount}
                </span>
              )}
            </button>
          </>
        )}
      </nav>

      {/* User Profile + Logout */}
      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3 mb-3">
          <div className="relative w-10 h-10 flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center font-bold text-sm">
              {(profile?.name || "C")[0].toUpperCase()}
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-[#16161d]" />
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium truncate">{profile?.name || "Editor"}</p>
            <p className="text-xs text-slate-500">{profile?.role || "Editor"}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all"
        >
          <i className="fa-solid fa-right-from-bracket" />
          Logout
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile hamburger button — fixed, visible only on mobile */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 w-9 h-9 glass-panel rounded-lg flex items-center justify-center text-slate-300 hover:text-white transition-colors"
        aria-label="Open menu"
      >
        <i className="fa-solid fa-bars text-sm" />
      </button>

      {/* Mobile backdrop overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`
          lg:hidden fixed left-0 top-0 h-full w-[260px] z-50
          bg-[#16161d] flex flex-col border-r border-white/5
          transform transition-transform duration-300 ease-in-out
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Close button inside drawer */}
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          aria-label="Close menu"
        >
          <i className="fa-solid fa-xmark" />
        </button>
        {sidebarContent}
      </aside>

      {/* Desktop sidebar — always visible on lg+ */}
      <aside className="hidden lg:flex w-[260px] bg-[#16161d] flex-col border-r border-white/5 z-20 flex-shrink-0">
        {sidebarContent}
      </aside>
    </>
  );
};

export default Sidebar;
