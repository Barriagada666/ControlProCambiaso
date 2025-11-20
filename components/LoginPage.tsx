
import React, { useState } from 'react';
import { UserRole } from '../types';
import { AdminShieldIcon, UserIcon, ArrowRightIcon, FactoryIcon } from './icons';

interface LoginPageProps {
  onLogin: (role: UserRole) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [isLoading, setIsLoading] = useState<UserRole | null>(null);

  const handleLogin = (role: UserRole) => {
    setIsLoading(role);
    setTimeout(() => {
        onLogin(role);
        setIsLoading(null);
    }, 800); // Simulating network request
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-gray-900 flex items-center justify-center p-4 font-sans">
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-gray-700 animate-fadeIn">
        <div className="p-8 pb-6 text-center">
           <div className="flex justify-center mb-6">
               <div className="w-16 h-16 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-500/30 flex items-center justify-center transform rotate-3">
                  <FactoryIcon className="w-10 h-10 text-white" />
               </div>
           </div>
           <h2 className="text-3xl font-black text-slate-800 dark:text-white mb-2 tracking-tight">AsistenciaPro</h2>
           <p className="text-slate-500 dark:text-gray-400 text-sm font-medium">Gestión de Personal Corporativo</p>
        </div>

        <div className="p-8 pt-2 space-y-4">
            {/* Admin Button */}
            <button
                onClick={() => handleLogin(UserRole.ADMIN)}
                disabled={!!isLoading}
                className="w-full group relative p-4 bg-white dark:bg-gray-750 border-2 border-slate-100 dark:border-gray-600 rounded-2xl hover:border-indigo-500 dark:hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all text-left flex items-center disabled:opacity-50 active:scale-95"
            >
                <div className="p-3 bg-indigo-100 dark:bg-indigo-900/50 rounded-xl text-indigo-600 dark:text-indigo-300 group-hover:scale-110 transition-transform">
                    <AdminShieldIcon className="w-6 h-6" />
                </div>
                <div className="ml-4 flex-1">
                    <p className="font-bold text-slate-800 dark:text-white">Administrador</p>
                    <p className="text-xs text-slate-500 dark:text-gray-400">Gestión total y configuración</p>
                </div>
                <ArrowRightIcon className="w-5 h-5 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                {isLoading === UserRole.ADMIN && (
                    <div className="absolute inset-0 bg-white/50 dark:bg-black/50 flex items-center justify-center rounded-2xl">
                        <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                )}
            </button>

            {/* Supervisor Button */}
            <button
                onClick={() => handleLogin(UserRole.SUPERVISOR)}
                disabled={!!isLoading}
                className="w-full group relative p-4 bg-white dark:bg-gray-750 border-2 border-slate-100 dark:border-gray-600 rounded-2xl hover:border-emerald-500 dark:hover:border-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all text-left flex items-center disabled:opacity-50 active:scale-95"
            >
                <div className="p-3 bg-emerald-100 dark:bg-emerald-900/50 rounded-xl text-emerald-600 dark:text-emerald-300 group-hover:scale-110 transition-transform">
                    <UserIcon className="w-6 h-6" />
                </div>
                <div className="ml-4 flex-1">
                    <p className="font-bold text-slate-800 dark:text-white">Supervisor</p>
                    <p className="text-xs text-slate-500 dark:text-gray-400">Registro de asistencia y reportes</p>
                </div>
                <ArrowRightIcon className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                {isLoading === UserRole.SUPERVISOR && (
                    <div className="absolute inset-0 bg-white/50 dark:bg-black/50 flex items-center justify-center rounded-2xl">
                        <div className="w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                )}
            </button>
        </div>
        
        <div className="p-4 bg-slate-50 dark:bg-gray-900/50 text-center border-t border-slate-100 dark:border-gray-800">
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Acceso Seguro • Sistema v2.0</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
