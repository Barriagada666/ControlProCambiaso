
import React from 'react';
import { AlertTriangleIcon } from './icons';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  type?: 'danger' | 'warning' | 'info';
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ isOpen, title, message, onConfirm, onCancel, type = 'danger' }) => {
  if (!isOpen) return null;

  const styles = {
      danger: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600', btn: 'bg-red-600 hover:bg-red-700' },
      warning: { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600', btn: 'bg-amber-500 hover:bg-amber-600' },
      info: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600', btn: 'bg-blue-600 hover:bg-blue-700' }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden transform scale-100 transition-all">
        <div className="p-6 text-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${styles[type].bg}`}>
            <AlertTriangleIcon className={`w-8 h-8 ${styles[type].text}`} />
          </div>
          <h3 className="text-xl font-black text-slate-800 dark:text-white mb-2">{title}</h3>
          <p className="text-sm text-slate-500 dark:text-gray-400 mb-6 leading-relaxed">{message}</p>
          <div className="flex gap-3">
            <button onClick={onCancel} className="flex-1 py-3 text-slate-600 dark:text-gray-300 font-bold hover:bg-slate-50 dark:hover:bg-gray-700 rounded-xl transition-colors">Cancelar</button>
            <button onClick={onConfirm} className={`flex-1 py-3 text-white font-bold rounded-xl shadow-md transition-transform active:scale-95 ${styles[type].btn}`}>Confirmar</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
