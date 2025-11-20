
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
    const [pasteData, setPasteData] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [previewData, setPreviewData] = useState<Omit<Worker, 'id'>[]>([]);
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const processData = (rawData: any[]) => {
        try {
            const processed: Omit<Worker, 'id'>[] = [];
            
            rawData.forEach((row: any) => {
                // Normalizar claves a minusculas para buscar 'trabajadores' y 'rut'
                const keys = Object.keys(row);
                const nameKey = keys.find(k => k.toLowerCase().includes('trabajadores') || k.toLowerCase().includes('nombre'));
                const rutKey = keys.find(k => k.toLowerCase().includes('rut'));

                if (nameKey && row[nameKey]) {
                    processed.push({
                        name: String(row[nameKey]).trim(),
                        rut: rutKey && row[rutKey] ? String(row[rutKey]).trim() : 'S/R',
                        section: defaultSection
                    });
                }
            });

            if (processed.length === 0) {
                setError("No se encontraron columnas 'Trabajadores' o 'RUT' válidas.");
            } else {
                setPreviewData(processed);
                setError(null);
            }
        } catch (err) {
            setError("Error procesando datos.");
        }
    };

    const handlePasteAnalysis = () => {
        if (!pasteData.trim()) {
            setError("El campo de texto está vacío.");
            return;
        }

        // Asumimos formato Excel Copy/Paste (Tab separated)
        const rows = pasteData.split('\n').map(r => r.split('\t'));
        if (rows.length < 2) {
            setError("Formato inválido o datos insuficientes.");
            return;
        }

        // Convertir a array de objetos usando la primera fila como headers
        const headers = rows[0].map(h => h.trim());
        const data = rows.slice(1).map(row => {
            const obj: any = {};
            headers.forEach((h, i) => {
                obj[h] = row[i];
            });
            return obj;
        });

        processData(data);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setPreviewData([]);
            setError(null);
        }
    };

    const handleFileAnalysis = async () => {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = e.target?.result;
                // @ts-ignore - XLSX is loaded via CDN
                const workbook = window.XLSX.read(data, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                // @ts-ignore
                const json = window.XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
                processData(json);
            } catch (err) {
                console.error(err);
                setError("Error leyendo el archivo Excel. Asegúrate de que sea un .xlsx válido.");
            }
        };
        reader.readAsBinaryString(file);
    };

    const handleConfirmImport = () => {
        onImport(previewData);
        onClose();
        setPasteData('');
        setFile(null);
        setPreviewData([]);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/70 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                        <UploadIcon className="text-indigo-600 dark:text-indigo-400" />
                        Importar Trabajadores
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">✕</button>
                </div>

                <div className="p-6 flex-1 overflow-y-auto">
                    {!previewData.length ? (
                        <div className="space-y-6">
                            <div className="flex gap-4 justify-center mb-6">
                                <button 
                                    onClick={() => setMode('paste')}
                                    className={`px-4 py-2 rounded-lg font-medium transition-all ${mode === 'paste' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300' : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'}`}
                                >
                                    Pegar Datos
                                </button>
                                <button 
                                    onClick={() => setMode('file')}
                                    className={`px-4 py-2 rounded-lg font-medium transition-all ${mode === 'file' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300' : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'}`}
                                >
                                    Subir Excel (.xlsx)
                                </button>
                            </div>

                            {mode === 'paste' ? (
                                <div className="space-y-3">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Copia y pega desde Excel (incluyendo cabeceras 'Trabajadores' y 'Rut')
                                    </label>
                                    <textarea 
                                        value={pasteData}
                                        onChange={(e) => setPasteData(e.target.value)}
                                        className="w-full h-48 p-4 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-900 text-sm font-mono focus:ring-2 focus:ring-indigo-500 dark:text-gray-200"
                                        placeholder={`Trabajadores\tRut\nJuan Perez\t12.345.678-9\n...`}
                                    ></textarea>
                                    <button 
                                        onClick={handlePasteAnalysis}
                                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-colors"
                                    >
                                        Analizar Datos
                                    </button>
                                </div>
                            ) : (
                                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-10 text-center bg-gray-50 dark:bg-gray-900/50">
                                    <FileTextIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                    <p className="text-gray-500 dark:text-gray-400 mb-4">Arrastra tu archivo aquí o haz clic para buscar</p>
                                    <input 
                                        type="file" 
                                        accept=".xlsx, .xls" 
                                        onChange={handleFileChange}
                                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 dark:file:bg-indigo-900 dark:file:text-indigo-300"
                                    />
                                    {file && (
                                        <button 
                                            onClick={handleFileAnalysis}
                                            className="mt-4 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-colors"
                                        >
                                            Procesar Archivo
                                        </button>
                                    )}
                                </div>
                            )}

                            {error && (
                                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded-lg">
                                    {error}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-4">
                             <div className="flex justify-between items-center">
                                <h4 className="font-bold text-gray-700 dark:text-gray-200">Vista Previa ({previewData.length} registros)</h4>
                                <button onClick={() => setPreviewData([])} className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">Volver a intentar</button>
                             </div>
                             <div className="border rounded-lg overflow-hidden border-gray-200 dark:border-gray-700 max-h-60 overflow-y-auto">
                                 <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                     <thead className="bg-gray-50 dark:bg-gray-800">
                                         <tr>
                                             <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase dark:text-gray-400">Nombre</th>
                                             <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase dark:text-gray-400">RUT</th>
                                             <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase dark:text-gray-400">Sección</th>
                                         </tr>
                                     </thead>
                                     <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                                         {previewData.slice(0, 50).map((row, idx) => (
                                             <tr key={idx}>
                                                 <td className="px-4 py-2 text-sm text-gray-900 dark:text-gray-200">{row.name}</td>
                                                 <td className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">{row.rut}</td>
                                                 <td className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">{row.section}</td>
                                             </tr>
                                         ))}
                                     </tbody>
                                 </table>
                                 {previewData.length > 50 && (
                                     <div className="p-2 text-center text-xs text-gray-400 bg-gray-50 dark:bg-gray-800">
                                         ... y {previewData.length - 50} más
                                     </div>
                                 )}
                             </div>
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-gray-100 dark:border-gray-700 flex justify-end gap-3 bg-gray-50 dark:bg-gray-800">
                    <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-300 dark:hover:text-white font-medium">Cancelar</button>
                    <button 
                        disabled={previewData.length === 0}
                        onClick={handleConfirmImport} 
                        className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-bold shadow-md flex items-center gap-2"
                    >
                        <UsersIcon className="w-4 h-4" />
                        Importar {previewData.length > 0 ? previewData.length : ''} Trabajadores
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ImportWorkersModal;
