import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Route, Ticket, User } from 'lucide-react';
import { useT } from '../i18n';

const items = [
  { to: '/', key: 'home', icon: Home, end: true },
  { to: '/routes', key: 'routes', icon: Route },
  { to: '/bookings', key: 'myTrips', icon: Ticket },
  { to: '/profile', key: 'account', icon: User },
];

// Hidden inside the booking flow so it never covers the action buttons.
const FLOW = ['/seats/', '/passengers/', '/payment/', '/confirmation/'];

function BottomNav() {
  const { pathname } = useLocation();
  const { t } = useT();
  if (FLOW.some((p) => pathname.startsWith(p))) return null;
  return (
    <nav className="bottom-nav md:hidden no-print" aria-label="Primary">
      {items.map(({ to, key, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <Icon className="w-6 h-6" />
          <span>{t(key)}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default BottomNav;
