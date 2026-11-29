import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Search, Ticket, User } from 'lucide-react';

const items = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/bookings', label: 'My Trips', icon: Ticket },
  { to: '/profile', label: 'Account', icon: User },
];

// Hidden inside the booking flow so it never covers the action buttons.
const FLOW = ['/seats/', '/passengers/', '/payment/', '/confirmation/'];

function BottomNav() {
  const { pathname } = useLocation();
  if (FLOW.some((p) => pathname.startsWith(p))) return null;
  return (
    <nav className="bottom-nav md:hidden no-print" aria-label="Primary">
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <Icon className="w-6 h-6" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default BottomNav;
