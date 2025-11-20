
import React, { useState, useEffect, useMemo } from 'react';
import type { Worker } from '../types';
import { PlusIcon, UserIcon, EditIcon, CheckIcon, FactoryIcon, SearchIcon, CameraIcon, CalendarIcon, BriefcaseIcon, ArchiveIcon, RefreshIcon, UploadIcon } from './icons';

interface WorkerFormProps {
  onSave: (worker: Omit<Worker, 'id'> | Worker) => void;
  onCancel: () => void;
  initialData?: Worker | null;
  sections: string[];
  onAddSection: (newSection: string) => void;
}

const WorkerForm: React.FC<WorkerFormProps> = ({ onSave, onCancel, initialData, sections, onAddSection }) => {
  const [formData, setFormData] = useState({
      name: '', rut: '', section: '', jobTitle: '', hireDate: '', photo: ''
  });
  const [isAddingSection, setIsAddingSection] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData({
          name: initialData.name,
          rut: initialData.rut,
          section: initialData.section,
          jobTitle: initialData.jobTitle || '',
          hireDate: initialData.hireDate || '',
          photo: initialData.photo || ''
      });
    } else {
        setFormData(prev => ({ ...prev, section: sections[0] || '' }));
    }
  }, [initialData, sections]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.rut) return;
    const payload = { ...formData, active: initialData ? initialData.active : true };
    if (initialData) onSave({ ...initialData, ...payload });
    else onSave(payload);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => setFormData(prev => ({ ...prev, photo: reader.result as string }));
          reader.readAsDataURL(file);
      }
  };

  const handleAddNewSection = () => {
      if (newSectionName.trim()) {
          onAddSection(newSectionName.trim());
          setFormData(prev => ({ ...prev, section: newSectionName.trim() }));
          setIsAddingSection(false);
      }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-3xl p-6 sm:p-8 shadow-xl mb-8 animate-fadeIn">
      <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-3">
        <div className={`p-2 rounded-lg ${initialData ? 'bg-indigo-100 text-indigo-600' : 'bg-emerald-100 text-emerald-600'}`}>
            {initialData ? <EditIcon className="w-6 h-6"/> : <PlusIcon className="w-6 h-6"/>}
        </div>
        {initialData ? 'Editar Ficha' : 'Nuevo Ingreso'}
      </h3>

      <div className="flex flex-col md:flex-row gap-8">
          {/* Photo Section */}
          <div className="flex flex-col items-center space-y-3">
              <div className="relative group">
                <div className="w-32 h-32 rounded-full bg-slate-100 dark:bg-gray-700 border-4 border-white dark:border-gray-600 shadow-md overflow-hidden flex items-center justify-center">
                    {formData.photo ? <img src={formData.photo} alt="Profile" className="w-full h-full object-cover" /> : <UserIcon className="w-16 h-16 text-slate-300" />}
                </div>
                <label className="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full cursor-pointer hover:bg-indigo-700 shadow-lg border-2 border-white dark:border-gray-800 transition-transform hover:scale-110">
                    <CameraIcon className="w-4 h-4" />
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase">Foto de Perfil</span>
          </div>

          {/* Fields */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-5">
             <div className="col-span-1 sm:col-span-2">
                <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-1">Nombre Completo</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium" placeholder="Ej: Juan Pérez" />
             </div>
             <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-1">RUT</label>
                <input required type="text" value={formData.rut} onChange={e => setFormData({...formData, rut: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium" placeholder="12.345.678-9" />
             </div>
             <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-1">Sección</label>
                {!isAddingSection ? (
                    <div className="flex gap-2">
                        <select value={formData.section} onChange={e => setFormData({...formData, section: e.target.value})} className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium cursor-pointer">
                            {sections.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <button type="button" onClick={() => setIsAddingSection(true)} className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100 hover:bg-indigo-100"><PlusIcon className="w-5 h-5"/></button>
                    </div>
                ) : (
                    <div className="flex gap-2">
                        <input autoFocus type="text" value={newSectionName} onChange={e => setNewSectionName(e.target.value)} className="flex-1 px-4 py-3 rounded-xl border border-indigo-300 focus:ring-2 focus:ring-indigo-500" placeholder="Nueva Sección" />
                        <button type="button" onClick={handleAddNewSection} className="px-3 bg-indigo-600 text-white rounded-xl"><CheckIcon className="w-5 h-5"/></button>
                        <button type="button" onClick={() => setIsAddingSection(false)} className="px-3 bg-slate-200 text-slate-600 rounded-xl">✕</button>
                    </div>
                )}
             </div>
             <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-1">Cargo / Función</label>
                <div className="relative">
                    <BriefcaseIcon className="absolute left-3 top-3.5 w-5 h-5 text-slate-400"/>
                    <input type="text" value={formData.jobTitle} onChange={e => setFormData({...formData, jobTitle: e.target.value})} className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium" />
                </div>
             </div>
             <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-1">Fecha Ingreso</label>
                <div className="relative">
                    <CalendarIcon className="absolute left-3 top-3.5 w-5 h-5 text-slate-400"/>
                    <input type="date" value={formData.hireDate} onChange={e => setFormData({...formData, hireDate: e.target.value})} className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium" />
                </div>
             </div>
          </div>
      </div>

      <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-slate-100 dark:border-gray-700">
        <button type="button" onClick={onCancel} className="px-5 py-2.5 text-slate-600 font-bold hover:bg-slate-50 rounded-xl transition-colors dark:text-gray-400 dark:hover:bg-gray-700">Cancelar</button>
        <button type="submit" className="px-8 py-2.5 bg-indigo-600 text-white font-bold rounded-xl shadow-md hover:bg-indigo-700 transition-all flex items-center gap-2">
            <CheckIcon className="w-5 h-5" /> Guardar
        </button>
      </div>
    </form>
  );
};

interface SupervisorPanelProps {
  workers: Worker[];
  onAddWorker: (worker: Omit<Worker, 'id'>) => void;
  onUpdateWorker: (worker: Worker) => void;
  onDeleteWorker: (workerId: string, newStatus: boolean) => void;
  onSelectWorker?: (workerId: string) => void;
  selectedWorkerId?: string | null;
  isAdmin: boolean;
  sections: string[];
  onAddSection: (section: string) => void;
  viewMode?: 'crud' | 'list'; 
  onOpenImport?: () => void;
}

const SupervisorPanel: React.FC<SupervisorPanelProps> = ({ 
    workers, onAddWorker, onUpdateWorker, onDeleteWorker, onSelectWorker, 
    selectedWorkerId, isAdmin, sections, onAddSection, viewMode = 'list', onOpenImport
}) => {
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInactive, setShowInactive] = useState(false);

  const filteredWorkers = useMemo(() => {
    return workers
        .filter(w => showInactive ? !w.active : w.active) 
        .filter(w => 
            w.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
            w.rut.toLowerCase().includes(searchTerm.toLowerCase()) ||
            w.section.toLowerCase().includes(searchTerm.toLowerCase())
        );
  }, [workers, searchTerm, showInactive]);

  const handleEdit = (w: Worker) => { setEditingWorker(w); setIsFormVisible(true); };
  const handleSave = (data: any) => {
      if ('id' in data) onUpdateWorker(data);
      else onAddWorker(data);
      setIsFormVisible(false);
      setEditingWorker(null);
  };

  return (
    <div className={`flex flex-col h-full ${viewMode === 'crud' ? 'bg-transparent' : 'bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 shadow-sm'}`}>
      
      {/* Toolbar */}
      <div className="flex flex-col gap-4 mb-6 sticky top-0 z-10 bg-slate-50 dark:bg-gray-900 pt-2 pb-4">
         {viewMode === 'crud' && (
             <div className="flex flex-wrap justify-between items-center gap-4">
                 <div>
                     <h2 className="text-2xl font-black text-slate-800 dark:text-white">Personal</h2>
                     <p className="text-xs font-bold text-slate-400 uppercase">{showInactive ? 'Archivo' : 'Activos'} • {filteredWorkers.length} Registros</p>
                 </div>
                 {isAdmin && (
                     <div className="flex gap-2">
                        {onOpenImport && (
                            <button onClick={onOpenImport} className="px-4 py-2 bg-white dark:bg-gray-800 border-2 border-emerald-100 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-emerald-50 dark:hover:bg-emerald-900/20">
                                <UploadIcon className="w-5 h-5"/> <span className="hidden sm:inline">Importar</span>
                            </button>
                        )}
                        <button onClick={() => { setEditingWorker(null); setIsFormVisible(true); }} className="px-5 py-2 bg-indigo-600 text-white rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-indigo-700 shadow-lg shadow-indigo-500/30">
                            <PlusIcon className="w-5 h-5"/> <span className="hidden sm:inline">Nuevo</span>
                        </button>
                     </div>
                 )}
             </div>
         )}
         
         <div className="flex gap-2">
            <div className="relative flex-1">
                <SearchIcon className="absolute left-3 top-3.5 w-5 h-5 text-slate-400"/>
                <input 
                    type="text" 
                    value={searchTerm} 
                    onChange={e => setSearchTerm(e.target.value)} 
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800 dark:text-white font-medium shadow-sm" 
                    placeholder="Buscar por nombre, RUT o sección..." 
                />
            </div>
            {viewMode === 'crud' && isAdmin && (
                <button onClick={() => setShowInactive(!showInactive)} className={`px-4 rounded-xl border-2 font-bold transition-all ${showInactive ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-500 border-slate-200'}`}>
                    {showInactive ? <RefreshIcon className="w-5 h-5"/> : <ArchiveIcon className="w-5 h-5"/>}
                </button>
            )}
         </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin pr-1">
        {isFormVisible && (
            <WorkerForm onSave={handleSave} onCancel={() => setIsFormVisible(false)} initialData={editingWorker} sections={sections} onAddSection={onAddSection} />
        )}

        {filteredWorkers.length === 0 ? (
            <div className="text-center py-12 opacity-50">
                <UserIcon className="w-12 h-12 mx-auto mb-2 text-slate-300"/>
                <p className="font-bold text-slate-500">No hay trabajadores</p>
            </div>
        ) : (
            <div className={`grid gap-3 ${viewMode === 'crud' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}>
                {filteredWorkers.map(w => (
                    <div 
                        key={w.id} 
                        onClick={() => onSelectWorker && onSelectWorker(w.id)}
                        className={`group relative p-4 rounded-2xl bg-white dark:bg-gray-800 border transition-all cursor-pointer
                            ${selectedWorkerId === w.id 
                                ? 'border-indigo-500 ring-1 ring-indigo-500 shadow-md z-10' 
                                : 'border-slate-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md'
                            }
                        `}
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-gray-700 overflow-hidden flex-shrink-0 border border-slate-100 dark:border-gray-600">
                                {w.photo ? <img src={w.photo} alt="" className="w-full h-full object-cover" /> : <UserIcon className="w-full h-full p-3 text-slate-300" />}
                            </div>
                            <div className="min-w-0 flex-1">
                                <h4 className="font-bold text-slate-800 dark:text-white truncate">{w.name}</h4>
                                <p className="text-xs text-slate-500 dark:text-gray-400 truncate font-mono">{w.rut}</p>
                                <span className="inline-block mt-1 px-2 py-0.5 bg-slate-100 dark:bg-gray-700 text-slate-600 dark:text-gray-300 text-[10px] rounded font-bold uppercase tracking-wide truncate max-w-[120px]">
                                    {w.section}
                                </span>
                            </div>
                        </div>

                        {/* Actions for CRUD mode */}
                        {viewMode === 'crud' && isAdmin && (
                            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-gray-700 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={(e) => { e.stopPropagation(); handleEdit(w); }} className="flex-1 py-1.5 text-xs font-bold bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100">Editar</button>
                                <button onClick={(e) => { e.stopPropagation(); onDeleteWorker(w.id, !w.active); }} className={`flex-1 py-1.5 text-xs font-bold rounded-lg ${w.active ? 'bg-orange-50 text-orange-600 hover:bg-orange-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}>
                                    {w.active ? 'Archivar' : 'Restaurar'}
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default SupervisorPanel;
