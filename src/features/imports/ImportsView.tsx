import React, { useState, useCallback } from 'react';
import * as XLSX from 'xlsx';
import { useApp } from '../../context/AppContext';
import { Button, Card, Icon, Badge, BaseModal, Toast } from '../../components/common/UiComponents';
import { cleanRut, formatRut, getRutError } from '../../utils/rutUtils';
import { Worker } from '../../types/domain';

interface ImportRow {
    index: number;
    rawName: string;
    rawRut: string;
    rawSection?: string;
    status: 'valid' | 'error';
    errors: string[];
    parsedWorker?: Omit<Worker, 'id'>;
}

export const ImportsView = () => {
    const { importWorkers, workers } = useApp();
    const [dragActive, setDragActive] = useState(false);
    const [fileData, setFileData] = useState<ImportRow[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [importStep, setImportStep] = useState<'upload' | 'preview' | 'result'>('upload');
    const [summary, setSummary] = useState({ valid: 0, error: 0, total: 0 });
    const [toast, setToast] = useState<{ msg: string, type: 'success' | 'error' } | null>(null);
    const [showResultModal, setShowResultModal] = useState(false);

    // --- Handlers ---
    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault(); e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
        else if (e.type === 'dragleave') setDragActive(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault(); e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files?.[0]) processFile(e.dataTransfer.files[0]);
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) processFile(e.target.files[0]);
    };

    // --- Parsing Logic ---
    const processFile = async (file: File) => {
        if (!file.name.match(/\.(xlsx|xls)$/)) {
            setToast({ msg: "Solo archivos Excel (.xlsx, .xls)", type: 'error' });
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setToast({ msg: "Archivo excede 5MB", type: 'error' });
            return;
        }

        setIsProcessing(true);
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: 'binary' });
                const sheet = workbook.Sheets[workbook.SheetNames[0]];
                const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

                if (jsonData.length < 2) throw new Error("Archivo vacío o sin datos.");

                // Fuzzy Column Detection
                const headers = jsonData[0].map(h => String(h).toLowerCase().trim());
                const nameIdx = headers.findIndex(h => h.includes('trabajador') || h.includes('nombre') || h.includes('empleado'));
                const rutIdx = headers.findIndex(h => h.includes('rut') || h.includes('id') || h.includes('cédula'));
                const sectionIdx = headers.findIndex(h => h.includes('sección') || h.includes('area'));

                if (nameIdx === -1 || rutIdx === -1) {
                    throw new Error("Columnas obligatorias no encontradas: 'Trabajador' y 'RUT'.");
                }

                // Row Processing
                const processedRows: ImportRow[] = [];
                const existingRuts = new Set(workers.map(w => cleanRut(w.rut)));
                const currentFileRuts = new Set<string>();

                for (let i = 1; i < jsonData.length; i++) {
                    const row = jsonData[i];
                    if (!row || row.length === 0) continue;

                    const rawName = row[nameIdx] ? String(row[nameIdx]).trim() : '';
                    const rawRut = row[rutIdx] ? String(row[rutIdx]).trim() : '';
                    const rawSection = sectionIdx !== -1 && row[sectionIdx] ? String(row[sectionIdx]).trim() : 'Sin Sección';
                    
                    const errors: string[] = [];
                    const clean = cleanRut(rawRut);

                    // Validaciones
                    if (!rawName) errors.push("Nombre vacío");
                    else if (rawName.length < 3) errors.push("Nombre muy corto");

                    if (!rawRut) errors.push("RUT vacío");
                    else if (getRutError(rawRut)) errors.push("RUT inválido (formato o dígito)");
                    else if (existingRuts.has(clean)) errors.push("RUT ya existe en BD");
                    else if (currentFileRuts.has(clean)) errors.push("RUT duplicado en archivo");
                    
                    if (clean && !errors.includes("RUT duplicado en archivo")) currentFileRuts.add(clean);

                    processedRows.push({
                        index: i + 1,
                        rawName, rawRut, rawSection,
                        status: errors.length === 0 ? 'valid' : 'error',
                        errors,
                        parsedWorker: errors.length === 0 ? {
                            name: rawName,
                            rut: formatRut(rawRut),
                            section: rawSection,
                            active: true,
                            jobTitle: 'Importado',
                            hireDate: new Date().toISOString().split('T')[0],
                            shift: 'Mañana'
                        } : undefined
                    });
                }

                setFileData(processedRows);
                setSummary({
                    total: processedRows.length,
                    valid: processedRows.filter(r => r.status === 'valid').length,
                    error: processedRows.filter(r => r.status === 'error').length
                });
                setImportStep('preview');

            } catch (error: any) {
                setToast({ msg: error.message, type: 'error' });
            } finally {
                setIsProcessing(false);
            }
        };
        reader.readAsBinaryString(file);
    };

    const confirmImport = () => {
        const validWorkers = fileData.filter(r => r.status === 'valid' && r.parsedWorker).map(r => r.parsedWorker!);
        if (validWorkers.length === 0) return;

        importWorkers(validWorkers);
        setShowResultModal(true);
    };

    const downloadLog = () => {
        const errors = fileData.filter(r => r.status === 'error');
        const csv = "Fila,Nombre,RUT,Errores\n" + errors.map(r => `${r.index},"${r.rawName}","${r.rawRut}","${r.errors.join('; ')}"`).join("\n");
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'errores_import.csv';
        a.click();
    };

    // --- UI Render ---
    if (importStep === 'upload') {
        return (
            <div className="p-6 max-w-4xl mx-auto animate-fadeIn">
                {toast && <div className="fixed top-24 right-6 z-50"><Toast message={toast.msg} type={toast.type} /></div>}
                <Card className={`p-10 text-center border-2 border-dashed transition-all ${dragActive ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 dark:border-gray-700'}`}>
                    <div onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop} className="py-12">
                        <Icon name="upload" className="w-16 h-16 mx-auto text-indigo-500 mb-4" />
                        <h3 className="text-2xl font-bold dark:text-white">Importación Masiva (XLSX)</h3>
                        <p className="text-slate-500 my-4">Columnas requeridas: <span className="font-bold">Trabajador</span>, <span className="font-bold">RUT</span></p>
                        <label className="cursor-pointer inline-block">
                            <input type="file" className="hidden" accept=".xlsx,.xls" onChange={handleFileChange} />
                            <span className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/30">
                                {isProcessing ? 'Analizando...' : 'Seleccionar Archivo'}
                            </span>
                        </label>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-6xl mx-auto animate-fadeIn h-[calc(100vh-100px)] flex flex-col">
            <BaseModal isOpen={showResultModal} onClose={() => { setShowResultModal(false); setImportStep('upload'); }} title="Importación Completada">
                <div className="text-center p-6">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4"><Icon name="check" className="w-8 h-8"/></div>
                    <h3 className="text-xl font-bold">¡Éxito!</h3>
                    <p className="text-slate-600 mb-6">Se importaron {summary.valid} trabajadores.</p>
                    {summary.error > 0 && <Button variant="ghost" onClick={downloadLog} className="text-red-600 underline">Descargar {summary.error} errores</Button>}
                    <Button onClick={() => { setShowResultModal(false); setImportStep('upload'); }} className="w-full mt-4">Finalizar</Button>
                </div>
            </BaseModal>

            <div className="flex justify-between items-center mb-6 bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700">
                <div>
                    <h2 className="text-xl font-black dark:text-white">Previsualización</h2>
                    <div className="flex gap-3 mt-2">
                        <Badge className="bg-emerald-100 text-emerald-700">Válidos: {summary.valid}</Badge>
                        <Badge className="bg-red-100 text-red-700">Errores: {summary.error}</Badge>
                    </div>
                </div>
                {summary.error > 0 && (
                    <Button variant="danger" size="sm" icon="download" onClick={downloadLog}>Descargar Log</Button>
                )}
            </div>

            <div className="flex-1 overflow-hidden border border-slate-200 dark:border-gray-700 rounded-2xl bg-white dark:bg-gray-800 shadow-sm flex flex-col">
                <div className="overflow-y-auto flex-1">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 dark:bg-gray-900 text-xs uppercase font-bold text-slate-500 sticky top-0 z-10">
                            <tr>
                                <th className="p-3 text-center">#</th>
                                <th className="p-3">Trabajador</th>
                                <th className="p-3">RUT</th>
                                <th className="p-3">Sección</th>
                                <th className="p-3 text-center">Estado</th>
                                <th className="p-3">Errores</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-gray-700">
                            {fileData.map(r => (
                                <tr key={r.index} className={r.status === 'error' ? 'bg-red-50/30 dark:bg-red-900/10' : ''}>
                                    <td className="p-3 text-center text-slate-400">{r.index}</td>
                                    <td className="p-3 font-bold dark:text-white">{r.rawName}</td>
                                    <td className="p-3 font-mono text-xs">{r.rawRut}</td>
                                    <td className="p-3 text-xs">{r.rawSection}</td>
                                    <td className="p-3 text-center">{r.status === 'valid' ? '✅' : '❌'}</td>
                                    <td className="p-3 text-xs text-red-600 font-bold">{r.errors.join(', ')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-4 flex justify-end gap-3">
                <Button variant="secondary" onClick={() => setImportStep('upload')}>Cancelar</Button>
                <Button onClick={confirmImport} disabled={summary.valid === 0} className="bg-indigo-600 text-white hover:bg-indigo-700">
                    Confirmar Importación ({summary.valid})
                </Button>
            </div>
        </div>
    );
};