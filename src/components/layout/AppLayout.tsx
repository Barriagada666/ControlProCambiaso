import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { APP_ROUTES } from '../../config/appConfig';
import { Sidebar } from './Sidebar';
import { TopBar, BreadcrumbItem } from './TopBar';
import { Icon } from '../common/UiComponents';
import { UserRole } from '../../types/domain';

interface AppLayoutProps {
    currentView: string;
    setView: (v: string) => void;
}

export const AppLayout: React.FC<React.PropsWithChildren<AppLayoutProps>> = ({ children, currentView, setView }) => {
  const { user, logout, theme, toggleTheme } = useApp();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const currentRouteLabel = APP_ROUTES.find(r => r.path === currentView)?.label || 'Sistema';

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'Inicio', onClick: () => setView('dashboard') },
    ...(currentView !== 'dashboard' ? [{ label: currentRouteLabel, active: true }] : [{ label: 'Dashboard', active: true }])
  ];

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-gray-900 text-slate-800 dark:text-gray-100 font-sans overflow-hidden transition-colors duration-300">
      
      {/* Sidebar - Desktop */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
        currentView={currentView} 
        setView={setView} 
        userRole={user?.role ?? UserRole.VIEWER} 
        onLogout={logout} 
      />

      <div className="flex-1 flex flex-col h-screen overflow-hidden relative w-full">
        <TopBar 
          breadcrumbs={breadcrumbs}
          user={user} 
          toggleTheme={toggleTheme} 
          isDark={theme === 'dark'} 
          onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
          onLogout={logout}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-thin relative transition-all duration-300">
          <div className="max-w-7xl mx-auto">
             {children}
          </div>
        </main>

        {/* Mobile Bottom Navbar (Only Visible on Mobile) */}
        <div className="md:hidden bg-white dark:bg-gray-850 border-t border-slate-200 dark:border-gray-800 flex justify-around p-2 pb-safe shrink-0 z-40 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
           {APP_ROUTES.filter(r => user && r.roles.includes(user.role)).slice(0, 4).map(r => (
             <button key={r.path} onClick={() => setView(r.path)} className={`p-3 rounded-xl transition-colors flex flex-col items-center gap-1 ${currentView === r.path ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20' : 'text-slate-400'}`}>
               <Icon name={r.icon} className="w-6 h-6" />
             </button>
           ))}
           <button onClick={logout} className="p-3 rounded-xl text-slate-400 hover:text-red-500 flex flex-col items-center gap-1">
              <Icon name="logout" className="w-6 h-6" />
           </button>
        </div>
      </div>
    </div>
  );
};