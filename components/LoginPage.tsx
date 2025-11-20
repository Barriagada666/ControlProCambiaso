
import React from 'react';
import { UserRole } from '../types';
import { HeaderIcon, AdminShieldIcon, UserIcon } from './icons';

interface LoginPageProps {
  onLogin: (role: UserRole) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-4 bg-indigo-50 rounded-full mb-4">
            <HeaderIcon className="h-12 w-12 text-indigo-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Bienvenido</h1>
          <p className="text-slate-500 mt-2">Seleccione su perfil de acceso para continuar</p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => onLogin(UserRole.ADMIN)}
            className="w-full group relative flex items-center p-4 bg-white border-2 border-slate-100 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all duration-200"
          >
            <div className="p-3 bg-indigo-100 rounded-lg group-hover:bg-indigo-200 transition-colors">
              <AdminShieldIcon className="h-6 w-6 text-indigo-700" />
            </div>
            <div className="ml-4 text-left">
              <p className="font-bold text-slate-800">Administrador</p>
              <p className="text-sm text-slate-500">Acceso total al sistema y gestión de personal</p>
            </div>
          </button>

          <button
            onClick={() => onLogin(UserRole.SUPERVISOR)}
            className="w-full group relative flex items-center p-4 bg-white border-2 border-slate-100 rounded-xl hover:border-emerald-500 hover:bg-emerald-50 transition-all duration-200"
          >
            <div className="p-3 bg-emerald-100 rounded-lg group-hover:bg-emerald-200 transition-colors">
              <UserIcon className="h-6 w-6 text-emerald-700" />
            </div>
            <div className="ml-4 text-left">
              <p className="font-bold text-slate-800">Supervisor</p>
              <p className="text-sm text-slate-500">Gestión de asistencia y visualización</p>
            </div>
          </button>
        </div>

        <div className="mt-8 text-center text-xs text-slate-400">
          Sistema de Control de Asistencia v2.0
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
