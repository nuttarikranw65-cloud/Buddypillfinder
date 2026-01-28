
import React from 'react';
import { APP_NAME, TAGLINE } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-gradient-to-r from-emerald-500 to-sky-500 text-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.location.hash = '#'}>
            <div className="bg-white p-2 rounded-xl shadow-inner">
              <i className="fa-solid fa-rabbit text-emerald-500 text-xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold leading-none tracking-tight">{APP_NAME}</h1>
              <p className="text-[10px] text-white/90 font-medium uppercase tracking-widest">{TAGLINE}</p>
            </div>
          </div>
          <nav className="hidden md:flex space-x-6 text-sm font-semibold">
            <a href="#" className="hover:text-emerald-100 transition-colors">Dashboard</a>
            <a href="#identify" className="hover:text-emerald-100 transition-colors">New Identification</a>
            <a href="#chat" className="hover:text-emerald-100 transition-colors">Clinical Assistant</a>
          </nav>
          <div className="flex items-center space-x-4">
             <span className="bg-white/20 backdrop-blur-sm text-[10px] px-2 py-1 rounded-full border border-white/30 font-bold">PRO CLINICAL</span>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {children}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-slate-500">
          <p className="flex items-center justify-center gap-2">
            <i className="fa-solid fa-rabbit text-emerald-300"></i>
            &copy; {new Date().getFullYear()} {APP_NAME}. Clinical support protocol verified.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
