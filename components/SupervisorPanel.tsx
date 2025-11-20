
import React, { useState, useEffect, useMemo } from 'react';
import type { Worker } from '../types';
import { PlusIcon, UserIcon, EditIcon, TrashIcon, CheckIcon, FactoryIcon, SearchIcon, UploadIcon, CameraIcon, CalendarIcon, BriefcaseIcon } from './icons';

interface WorkerFormProps {
  onSave: (worker: Omit<Worker, 'id'> | Worker) => void;
  onCancel: () => void;
  initialData?: Worker | null;
  sections: string[];
  onAddSection: (newSection: string) => void;
}

const WorkerForm: React.FC<WorkerFormProps> = ({ onSave, onCancel, initialData, sections, onAddSection }) => {
  const [name, setName] = useState('');
  const [rut, setRut] = useState('');
  const [section, setSection] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [hireDate, setHireDate] = useState('');
  const [photo, setPhoto] = useState<string>('');
  
  const [isAddingSection, setIsAddingSection] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setRut(initialData.rut);
      setSection(initialData.section);
      setJobTitle(initialData.jobTitle || '');
      setHireDate(initialData.hireDate || '');
      setPhoto(initialData.photo || '');
    } else {
        if (sections.length > 0) setSection(sections[0]);
        setJobTitle('');
        setHireDate('');
        setPhoto('');
    }
  }, [initialData, sections]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && rut && section) {
      onSave({ ...(initialData || {}), name, rut, section, jobTitle, hireDate, photo });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              setPhoto(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const handleAddNewSection = () => {
      if (newSectionName.trim()) {
          onAddSection(newSectionName.trim());
          setSection(newSectionName.trim());
          setNewSectionName('');
          setIsAddingSection(false);
      }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 bg-white dark:bg-gray-800 border border-indigo-100 dark:border-gray-700 rounded-xl shadow-lg space-y-5 mb-6 animate-fadeIn relative overflow-hidden transition-colors duration-300">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
      <div className="flex justify-between items-center border-b border-slate-100 dark:border-gray-700 pb-2">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
            {initialData ? <EditIcon className="text-indigo-600 dark:text-indigo-400 w-5 h-5"/> : <PlusIcon className="text-indigo-600 dark:text-indigo-400 w-5 h-5"/>}
            {initialData ? 'Editar Trabajador' : 'Nuevo Trabajador'}
        </h3>
      </div>
      
      <div className="flex flex-col md:flex-row gap-6">
          {/* Left Column: Photo */}
          <div className="flex flex-col items-center space-y-3 min-w-[120px]">
              <div className="relative group">
                <div className="w-32 h-32 rounded-full bg-slate-100 dark:bg-gray-700 border-4 border-white dark:border-gray-600 shadow-md overflow-hidden flex items-center justify-center">
                    {photo ? (
                        <img src={photo} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                        <UserIcon className="w-16 h-16 text-slate-300 dark:text-gray-500" />
                    )}
                </div>
                <label className="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full shadow-lg cursor-pointer hover:bg-indigo-700 transition-colors">
                    <CameraIcon className="w-4 h-4" />
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
              <p className="text-xs text-slate-400 dark:text-gray-500">Foto de Perfil</p>
          </div>

          {/* Right Column: Inputs */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="col-span-1 md:col-span-2">
                <label htmlFor="name" className="block text-sm font-semibold text-slate-600 dark:text-gray-400 mb-1">Nombre Completo</label>
                <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-2 border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-slate-800 dark:text-white rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" placeholder="Ej: Juan Pérez" required />
            </div>
            
            <div>
                <label htmlFor="rut" className="block text-sm font-semibold text-slate-600 dark:text-gray-400 mb-1">RUT</label>
                <input type="text" id="rut" value={rut} onChange={e => setRut(e.target.value)} className="w-full px-4 py-2 border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-slate-800 dark:text-white rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" placeholder="Ej: 12.345.678-9" required />
            </div>

            <div>
                <label htmlFor="section" className="block text-sm font-semibold text-slate-600 dark:text-gray-400 mb-1">Sección</label>
                {!isAddingSection ? (
                    <div className="flex gap-2">
                        <select 
                            id="section" 
                            value={section} 
                            onChange={e => setSection(e.target.value)} 
                            className="flex-1 px-4 py-2 border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-slate-800 dark:text-white rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                            required
                        >
                            {sections.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <button 
                            type="button" 
                            onClick={() => setIsAddingSection(true)}
                            className="px-3 py-2 bg-slate-100 dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-50 dark:hover:bg-gray-600 border border-slate-200 dark:border-gray-600 transition-colors"
                            title="Agregar nueva sección"
                        >
                            <PlusIcon className="w-5 h-5" />
                        </button>
                    </div>
                ) : (
                    <div className="flex gap-2 animate-fadeIn">
                        <input 
                            type="text" 
                            value={newSectionName} 
                            onChange={e => setNewSectionName(e.target.value)} 
                            className="flex-1 px-4 py-2 border border-indigo-300 dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500" 
                            placeholder="Nombre nueva sección..." 
                            autoFocus
                        />
                        <button type="button" onClick={handleAddNewSection} className="px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"><CheckIcon className="w-5 h-5" /></button>
                        <button type="button" onClick={() => setIsAddingSection(false)} className="px-3 py-2 bg-slate-100 dark:bg-gray-700 text-slate-500 dark:text-gray-300 rounded-lg hover:bg-slate-200">X</button>
                    </div>
                )}
            </div>

            <div>
                <label htmlFor="jobTitle" className="block text-sm font-semibold text-slate-600 dark:text-gray-400 mb-1">Cargo / Función</label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <BriefcaseIcon className="text-slate-400 w-4 h-4" />
                    </div>
                    <input type="text" id="jobTitle" value={jobTitle} onChange={e => setJobTitle(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-slate-800 dark:text-white rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" placeholder="Ej: Operador de Máquina" />
                </div>
            </div>

            <div>
                <label htmlFor="hireDate" className="block text-sm font-semibold text-slate-600 dark:text-gray-400 mb-1">Fecha Contratación</label>
                <div className="relative">
                     <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <CalendarIcon className="text-slate-400 w-4 h-4" />
                    </div>
                    <input type="date" id="hireDate" value={hireDate} onChange={e => setHireDate(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-slate-800 dark:text-white rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" />
                </div>
            </div>
          </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-gray-700">
        <button type="button" onClick={onCancel} className="px-4 py-2 bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-600 rounded-lg text-sm font-medium text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors">
          Cancelar
        </button>
        <button type="submit" className="px-6 py-2 bg-indigo-600 rounded-lg text-sm font-bold text-white hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all flex items-center gap-2">
          <CheckIcon className="w-5 h-5"/>
          Guardar
        </button>
      </div>
    </form>
  );
};


interface SupervisorPanelProps {
  workers: Worker[];
  onAddWorker: (worker: Omit<Worker, 'id'>) => void;
  onUpdateWorker: (worker: Worker) => void;
  onDeleteWorker: (workerId: string) => void;
  onSelectWorker?: (workerId: string) => void;
  selectedWorkerId?: string | null;
  isAdmin: boolean;
  sections: string[];
  onAddSection: (section: string) => void;
  viewMode?: 'crud' | 'list'; 
  onOpenImport?: () => void;
}

const SupervisorPanel: React.FC<SupervisorPanelProps> = ({ 
    workers, 
    onAddWorker, 
    onUpdateWorker, 
    onDeleteWorker, 
    onSelectWorker, 
    selectedWorkerId, 
    isAdmin,
    sections,
    onAddSection,
    viewMode = 'list',
    onOpenImport
}) => {
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleAddNew = () => {
    setEditingWorker(null);
    setIsFormVisible(true);
  };

  const handleEdit = (worker: Worker) => {
    setEditingWorker(worker);
    setIsFormVisible(true);
  };

  const handleSave = (workerData: Omit<Worker, 'id'> | Worker) => {
    if ('id' in workerData) {
      onUpdateWorker(workerData as Worker);
    } else {
      onAddWorker(workerData);
    }
    setIsFormVisible(false);
    setEditingWorker(null);
  };

  const filteredWorkers = useMemo(() => {
    return workers.filter(w => 
        w.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        w.rut.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.section.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (w.jobTitle && w.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [workers, searchTerm]);

  const isCrudMode = viewMode === 'crud';

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700 flex flex-col h-full overflow-hidden transition-colors duration-300 ${isCrudMode ? 'max-w-6xl mx-auto w-full' : ''}`}>
      <div className="p-6 border-b border-slate-100 dark:border-gray-700 bg-white dark:bg-gray-800 sticky top-0 z-10">
        <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center flex-wrap gap-3">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <span className="bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400 p-1.5 rounded-lg"><UserIcon className="w-5 h-5"/></span>
                    {isCrudMode ? 'Gestión de Personal' : 'Lista de Personal'}
                    <span className="text-sm font-normal text-slate-400 dark:text-gray-500 ml-2">({workers.length})</span>
                </h2>
                {isAdmin && isCrudMode && (
                    <div className="flex gap-2">
                        {onOpenImport && (
                             <button onClick={onOpenImport} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 shadow-md hover:shadow-lg transition-all">
                                <UploadIcon className="w-4 h-4" />
                                <span className="hidden sm:inline">Importar Excel</span>
                             </button>
                        )}
                        <button onClick={handleAddNew} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all">
                            <PlusIcon className="w-4 h-4" />
                            <span className="hidden sm:inline">Nuevo</span>
                        </button>
                    </div>
                )}
            </div>
            
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchIcon className="h-5 w-5 text-slate-400 dark:text-gray-500" />
                </div>
                <input 
                    type="text" 
                    placeholder="Buscar por nombre, RUT, sección o cargo..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-gray-600 rounded-lg leading-5 bg-slate-50 dark:bg-gray-900 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all"
                />
            </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-gray-700">
          {isFormVisible && (
            <div className={isCrudMode ? "mb-6" : ""}>
                <WorkerForm 
                    onSave={handleSave} 
                    onCancel={() => setIsFormVisible(false)} 
                    initialData={editingWorker}
                    sections={sections}
                    onAddSection={onAddSection}
                />
            </div>
          )}

            {filteredWorkers.length > 0 ? (
                <div className={isCrudMode ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-3"}>
                {filteredWorkers.map(worker => (
                    <div 
                    key={worker.id} 
                    onClick={() => onSelectWorker && onSelectWorker(worker.id)}
                    className={`group relative p-4 rounded-xl cursor-pointer border transition-all duration-200 flex flex-col justify-between
                        ${selectedWorkerId === worker.id && !isCrudMode
                            ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800 shadow-md ring-1 ring-indigo-200 dark:ring-indigo-800' 
                            : 'bg-white dark:bg-gray-750 dark:hover:bg-gray-700 border-slate-100 dark:border-gray-700 hover:border-indigo-100 hover:shadow-md'}`}
                    >
                        <div className="flex justify-between items-start w-full">
                            <div className="flex items-start gap-3 w-full">
                                <div className={`flex-shrink-0 h-12 w-12 rounded-full overflow-hidden border-2 border-white dark:border-gray-600 shadow-sm 
                                    ${selectedWorkerId === worker.id && !isCrudMode ? 'ring-2 ring-indigo-300' : ''}
                                    ${!worker.photo ? 'bg-gradient-to-br from-slate-100 to-slate-200 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center' : ''}`}>
                                    {worker.photo ? (
                                        <img src={worker.photo} alt={worker.name} className="h-full w-full object-cover" />
                                    ) : (
                                        <span className="text-lg font-bold text-slate-500 dark:text-gray-300">{worker.name.charAt(0)}</span>
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className={`font-bold text-base truncate ${selectedWorkerId === worker.id && !isCrudMode ? 'text-indigo-900 dark:text-indigo-300' : 'text-slate-700 dark:text-gray-200'}`}>{worker.name}</p>
                                    
                                    {worker.jobTitle && (
                                        <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-0.5 truncate">{worker.jobTitle}</p>
                                    )}

                                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                                         <span className="text-[10px] font-medium text-slate-500 dark:text-gray-400 bg-slate-100 dark:bg-gray-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-gray-600">{worker.rut}</span>
                                         <span className="text-[10px] text-slate-500 dark:text-gray-400 flex items-center gap-1 bg-slate-50 dark:bg-gray-800 px-1.5 py-0.5 rounded border border-slate-100 dark:border-gray-700">
                                            <FactoryIcon className="w-3 h-3"/> {worker.section}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {isAdmin && (
                            <div className={`flex justify-end gap-2 mt-3 pt-3 border-t border-slate-50 dark:border-gray-700 ${isCrudMode ? '' : 'opacity-0 group-hover:opacity-100 transition-opacity'}`}>
                                <button onClick={(e) => { e.stopPropagation(); handleEdit(worker); }} className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 rounded-md transition-colors">
                                    <EditIcon className="w-3 h-3" /> Editar
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); onDeleteWorker(worker.id); }} className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-md transition-colors">
                                    <TrashIcon className="w-3 h-3" /> Eliminar
                                </button>
                            </div>
                        )}
                        
                        {selectedWorkerId === worker.id && !isCrudMode && (
                            <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-12 bg-indigo-500 rounded-l-full"></div>
                        )}
                    </div>
                ))}
                </div>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400 dark:text-gray-500">
                    <div className="p-4 bg-slate-50 dark:bg-gray-800/50 rounded-full mb-3">
                        <UserIcon className="w-8 h-8 text-slate-300 dark:text-gray-600"/>
                    </div>
                    <p className="font-medium">No se encontraron trabajadores.</p>
                    {isAdmin && <p className="text-sm mt-1">Intente una búsqueda distinta o añada uno nuevo.</p>}
                </div>
            )}
      </div>
    </div>
  );
};

export default SupervisorPanel;
