import React from 'react';
import {OfflineIndicator} from '../common/PWAWidgets';
import {ToastContainer} from '../common/ToastContainer';
import {Footer} from './Footer';
import {Header} from './Header';
import {MobileBottomNav} from './MobileBottomNav';

export const Layout: React.FC<{children: React.ReactNode}> = ({children}) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F6] dark:bg-[#0A0A0A] text-[#111111] dark:text-white">
      <Header />
      <main className="flex-1 pb-20 md:pb-0">{children}</main>
      <Footer />
      <MobileBottomNav />
      <ToastContainer />
      <OfflineIndicator />
    </div>
  );
};
