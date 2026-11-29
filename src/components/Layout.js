import React from 'react';
import { Outlet } from 'react-router-dom';
import Stepper from './Stepper';

function Layout() {
  return (
    <div className="flex-1 flex flex-col">
      <Stepper />
      <Outlet />
    </div>
  );
}

export default Layout;
