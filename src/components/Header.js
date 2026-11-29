import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useT } from '../i18n';
import { Bus, User, LifeBuoy, LogOut, Ticket, Settings, Star, ChevronLeft, LayoutDashboard } from 'lucide-react';


function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t, lang, setLang } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  const isRoot = pathname === '/';
  const titleKeys = { '/search': 'stTrips', '/bookings': 'myTrips', '/profile': 'account', '/reviews': 'reviews', '/dashboard': 'dashboard', '/login': 'signIn', '/routes': 'routes', '/support': 'support', '/contact': 'support' };
  const flowKeys = [['/seats', 'stSeats'], ['/passengers', 'passengerDetails'], ['/payment', 'payment'], ['/confirmation', 'stTicket']];
  const tk = titleKeys[pathname] || (flowKeys.find(([p]) => pathname.startsWith(p)) || [])[1];
  const title = tk ? t(tk) : (pathname.startsWith('/bookings/') ? t('myTrips') : '');

  const links = [
    { to: '/', label: t('home'), end: true },
    { to: '/routes', label: t('routes') },
    { to: '/support', label: t('support') },
    ...(isAuthenticated ? [{ to: '/bookings', label: t('myTrips') }] : []),
  ];

  return (
    <header className="app-bar no-print">
      <div className="mx-auto w-full max-w-6xl flex items-center gap-3 h-14 px-3 sm:px-5">
        {!isRoot && (
          <button onClick={() => navigate(-1)} className="md:hidden -ml-1 p-2 rounded-full hover:bg-gray-100" aria-label="Back">
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}
        <Link to="/" className={`items-center gap-2 font-extrabold text-lg ${isRoot ? 'flex' : 'hidden md:flex'}`}>
          <span className="w-8 h-8 rounded-xl flex items-center justify-center text-white" style={{ backgroundImage: 'var(--gradient-primary)' }}><Bus className="w-[18px] h-[18px]" /></span>
          Safari<span className="text-primary">Tiketi</span>
        </Link>
        {!isRoot && <h1 className="md:hidden text-base font-bold truncate">{title}</h1>}

        <nav className="hidden md:flex items-center gap-1 ml-6" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `px-3.5 py-2 rounded-full text-sm font-semibold transition ${isActive ? 'bg-primary-50 text-primary' : 'text-gray-600 hover:bg-gray-100'}`}>{l.label}</NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5" ref={ref}>
          <div className="flex rounded-full bg-gray-100 p-0.5 text-[11px] font-bold" role="group" aria-label={t('language')}>
            {['en', 'sw'].map((l) => <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={`px-2.5 py-1 rounded-full uppercase transition ${lang === l ? 'bg-white text-primary shadow-soft' : 'text-gray-500'}`}>{l}</button>)}
          </div>
          {isAuthenticated ? (
            <div className="dropdown">
              <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-full p-1 pr-1 md:pr-3 hover:bg-gray-100" aria-expanded={open} aria-haspopup="true">
                <span className="w-9 h-9 rounded-full text-white flex items-center justify-center font-bold text-sm" style={{ backgroundImage: 'var(--gradient-primary)' }}>{(user?.full_name || 'U').charAt(0).toUpperCase()}</span>
                <span className="hidden md:block text-sm font-semibold">{user?.full_name?.split(' ')[0] || 'Account'}</span>
              </button>
              {open && (
                <div className="dropdown-menu animate-slideDown">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="font-semibold truncate">{user?.full_name}</p>
                    <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                  </div>
                  <Link to="/dashboard" className="dropdown-item"><LayoutDashboard className="w-4 h-4" /> {t('dashboard')}</Link>
                  <Link to="/bookings" className="dropdown-item"><Ticket className="w-4 h-4" /> {t('myTrips')}</Link>
                  <Link to="/profile" className="dropdown-item"><Settings className="w-4 h-4" /> {t('account')}</Link>
                  <Link to="/reviews" className="dropdown-item"><Star className="w-4 h-4" /> {t('reviews')}</Link>
                  <Link to="/support" className="dropdown-item"><LifeBuoy className="w-4 h-4" /> {t('support')}</Link>
                  <div className="dropdown-divider" />
                  <button onClick={() => { logout(); navigate('/'); }} className="dropdown-item error"><LogOut className="w-4 h-4" /> {t('signOut')}</button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn btn-ghost btn-sm">{t('signIn')}</Link>
              <Link to="/register" className="btn btn-primary btn-sm hidden sm:inline-flex"><User className="w-4 h-4" /> {t('join')}</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
