
import React, { useState } from 'react';
import { UploadIcon, FileTextIcon, CheckIcon, UsersIcon } from './icons';
import { Worker } from '../types';

interface ImportWorkersModalProps {
    isOpen: boolean;
    onClose: () => void;
    onImport: (newWorkers: Omit<Worker, 'id'>[]) => void;
    defaultSection: string;
}

const ImportWorkersModal: React.FC<ImportWorkersModalProps> = ({ isOpen, onClose, onImport, defaultSection }) => {
    const [mode, setMode] = useState<'paste' | 'file'>('paste');
    const [textData, setTextData] = useState('');
    const [preview, setPreview] = useState<Omit<Worker, 'id'>[]>([]);
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const parseData = () => {
        setError(null);
        if (!textData.trim()) { setError("Sin datos para procesar"); return; }
        
        const rows = textData.trim().split('\n').map(r => r.split('\t'));
        if (rows.length < 2) { setError("Formato inválido. Se requiere cabecera y datos."); return; }

        const headers = rows[0].map(h => h.toLowerCase().trim());
        const nameIdx = headers.findIndex(h => h.includes('nombre') || h.includes('trabajador'));
        const rutIdx = headers.findIndex(h => h.includes('rut') || h.includes('id'));

        if (nameIdx === -1 || rutIdx === -1) {
            setError("No se encontraron columnas 'Nombre' o 'RUT'.");
            return;
        }

        const parsed: Omit<Worker, 'id'>[] = [];
        rows.slice(1).forEach(row => {
            if (row[nameIdx] && row[rutIdx]) {
                parsed.push({
                    name: row[nameIdx].trim(),
                    rut: row[rutIdx].trim(),
                    section: defaultSection,
                    active: true,
                    jobTitle: 'Importado',
                    hireDate: new Date().toISOString().split('T')[0]
                });
            }
        });
        setPreview(parsed);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                <div className="p-6 border-b border-slate-100 dark:border-gray-700 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2"><UploadIcon className="text-indigo-500"/> Importación Masiva</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">✕</button>
                </div>
                
                <div className="p-6 flex-1 overflow-y-auto">
                    {preview.length === 0 ? (
                        <div className="space-y-4">
                            <div className="flex gap-4 justify-center mb-4">
                                <button onClick={() => setMode('paste')} className={`px-4 py-2 rounded-xl font-bold text-sm ${mode === 'paste' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500'}`}>Pegar Excel</button>
                            </div>
                            <textarea 
                                value={textData} onChange={e => setTextData(e.target.value)}
                                className="w-full h-48 p-4 border border-slate-200 dark:border-gray-600 rounded-xl bg-slate-50 dark:bg-gray-900 font-mono text-xs text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="Copie y pegue las celdas desde Excel aquí (incluyendo cabeceras Nombre y RUT)..."
                            />
                            {error && <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm font-bold">{error}</div>}
                            <button onClick={parseData} className="w-full py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-700 transition-colors">Analizar Datos</button>
                        </div>
                    ) : (
                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="font-bold text-slate-700 dark:text-white">Vista Previa ({preview.length})</h4>
                                <button onClick={() => { setPreview([]); setTextData(''); }} className="text-sm text-indigo-500 font-bold hover:underline">Reiniciar</button>
                            </div>
                            <div className="border border-slate-200 dark:border-gray-700 rounded-xl overflow-hidden max-h-64 overflow-y-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 dark:bg-gray-900 text-slate-500 text-xs uppercase font-bold">
                                        <tr><th className="p-3">Nombre</th><th className="p-3">RUT</th><th className="p-3">Sección</th></tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-gray-700">
                                        {preview.map((w, i) => (
                                            <tr key={i} className="bg-white dark:bg-gray-800">
                                                <td className="p-3 font-medium text-slate-800 dark:text-white">{w.name}</td>
                                                <td className="p-3 text-slate-500 dark:text-gray-400 font-mono text-xs">{w.rut}</td>
                                                <td className="p-3 text-slate-500 dark:text-gray-400 text-xs">{w.section}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-slate-100 dark:border-gray-700 bg-slate-50 dark:bg-gray-900 flex justify-end gap-3">
                    <button onClick={onClose} className="px-5 py-2.5 text-slate-600 font-bold hover:bg-slate-200 rounded-xl">Cancelar</button>
                    <button disabled={preview.length === 0} onClick={() => { onImport(preview); onClose(); setPreview([]); setTextData(''); }} className="px-6 py-2.5 bg-emerald-600 text-white font-bold rounded-xl shadow-md hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                        <CheckIcon className="w-5 h-5"/> Confirmar Importación
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ImportWorkersModal;
