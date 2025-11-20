
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Worker, AttendanceData, AttendanceStatus, UserRole } from './types';
import SupervisorPanel from './components/SupervisorPanel';
import AttendanceCalendar from './components/AttendanceCalendar';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import ImportWorkersModal from './components/ImportWorkersModal';
import { HeaderIcon, LogoutIcon, ChartIcon, CheckIcon, UsersIcon, FactoryIcon, SunIcon, MoonIcon } from './components/icons';
import { STATUS_DETAILS, AttendanceCategory, formatDateKey } from './constants';

type ViewState = 'dashboard' | 'workers' | 'attendance';

const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  
  // Sections State
  const [sections, setSections] = useState<string[]>(['Sellado', 'Extrusión', 'Alusa', 'Recuperado']);

  const [workers, setWorkers] = useState<Worker[]>([
    { id: '1', name: 'Juan Pérez', rut: '12.345.678-9', section: 'Extrusión', jobTitle: 'Operador Senior', hireDate: '2022-03-15' },
    { id: '2', name: 'Ana García', rut: '98.765.432-1', section: 'Sellado', jobTitle: 'Supervisora de Línea', hireDate: '2021-06-20' },
    { id: '3', name: 'Carlos Lopez', rut: '11.222.333-4', section: 'Alusa', jobTitle: 'Ayudante', hireDate: '2023-11-01' },
    { id: '4', name: 'Maria Rodriguez', rut: '22.333.444-5', section: 'Recuperado', jobTitle: 'Encargada de Reciclaje', hireDate: '2020-01-10' },
    { id: '5', name: 'Pedro Soto', rut: '15.555.666-7', section: 'Extrusión', jobTitle: 'Operador Maquinaria', hireDate: '2023-05-15' },
  ]);

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Generate consistent today key
  const todayKey = formatDateKey(new Date());
  
  const [attendance, setAttendance] = useState<AttendanceData>({
    '1': { [todayKey]: AttendanceStatus.Presente },
    '2': { [todayKey]: AttendanceStatus.Licencia },
    '5': { [todayKey]: AttendanceStatus.Presente },
  });
  
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);

  // Dark Mode Toggle Logic
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleAddWorker = useCallback((worker: Omit<Worker, 'id'>) => {
    setWorkers(prev => {
      const newWorker: Worker = { ...worker, id: new Date().getTime().toString() + Math.random().toString(36).substr(2, 9) };
      return [...prev, newWorker];
    });
  }, []);

  const handleImportWorkers = useCallback((newWorkersData: Omit<Worker, 'id'>[]) => {
      setWorkers(prev => {
          const imported = newWorkersData.map(w => ({
              ...w,
              id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
          }));
          return [...prev, ...imported];
      });
  }, []);

  const handleUpdateWorker = useCallback((updatedWorker: Worker) => {
    setWorkers(prev => prev.map(w => w.id === updatedWorker.id ? updatedWorker : w));
  }, []);

  const handleDeleteWorker = useCallback((workerId: string) => {
    const remainingWorkers = workers.filter(w => w.id !== workerId);
    setWorkers(remainingWorkers);
    setAttendance(prev => {
      const newAttendance = { ...prev };
      delete newAttendance[workerId];
      return newAttendance;
    });
    if (selectedWorkerId === workerId) {
      setSelectedWorkerId(null);
    }
  }, [selectedWorkerId, workers]);

  // Optimized attendance setter
  const handleSetAttendance = useCallback((workerId: string, date: string, status: AttendanceStatus | null) => {
    setAttendance(prev => {
        // Create shallow copy of worker's record or new object
        const workerRecord = { ...(prev[workerId] || {}) };
        
        if (status === null) {
            delete workerRecord[date]; // Remove if null (clearing attendance)
        } else {
            workerRecord[date] = status;
        }

        return {
            ...prev,
            [workerId]: workerRecord
        };
    });
  }, []);

  const handleAddSection = useCallback((newSection: string) => {
      if (!sections.includes(newSection)) {
          setSections(prev => [...prev, newSection]);
      }
  }, [sections]);
  
  const selectedWorker = useMemo(() => {
    return workers.find(w => w.id === selectedWorkerId) || null;
  }, [workers, selectedWorkerId]);

  // Statistics Calculation using Optimized Categories
  const stats = useMemo(() => {
      let present = 0;
      let absent = 0;
      let license = 0;
      
      workers.forEach(worker => {
          const status = attendance[worker.id]?.[todayKey];
          if (!status) return; // Unmarked

          const category = STATUS_DETAILS[status]?.category;
          
          if (category === AttendanceCategory.PRESENT) present++;
          else if (category === AttendanceCategory.JUSTIFIED) license++;
          else if (category === AttendanceCategory.ABSENT) absent++;
      });

      return { present, absent, license, total: workers.length, unmarked: workers.length - (present + absent + license) };
  }, [workers, attendance, todayKey]);

  const sectionStats = useMemo(() => {
      const result: Record<string, { total: number; present: number }> = {};
      
      sections.forEach(s => result[s] = { total: 0, present: 0 });

      workers.forEach(worker => {
          if (!result[worker.section]) result[worker.section] = { total: 0, present: 0 };
          
          result[worker.section].total++;
          const status = attendance[worker.id]?.[todayKey];
          if (status && STATUS_DETAILS[status]?.category === AttendanceCategory.PRESENT) {
              result[worker.section].present++;
          }
      });
      return result;
  }, [workers, attendance, todayKey, sections]);


  if (!currentUserRole) {
    return <LoginPage onLogin={setCurrentUserRole} />;
  }

  const isAdmin = currentUserRole === UserRole.ADMIN;

  const renderContent = () => {
      switch (currentView) {
          case 'dashboard':
              return <Dashboard stats={stats} sectionStats={sectionStats} />;
          
          case 'workers':
              return (
                  <div className="h-full p-4 sm:p-8 overflow-y-auto">
                      <SupervisorPanel
                        workers={workers}
                        onAddWorker={handleAddWorker}
                        onUpdateWorker={handleUpdateWorker}
                        onDeleteWorker={handleDeleteWorker}
                        isAdmin={isAdmin}
                        sections={sections}
                        onAddSection={handleAddSection}
                        viewMode="crud"
                        onOpenImport={() => setIsImportModalOpen(true)}
                      />
                  </div>
              );

          case 'attendance':
              return (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-100px)] min-h-[600px] p-4">
                    <div className="lg:col-span-4 h-full overflow-hidden flex flex-col">
                        <SupervisorPanel
                            workers={workers}
                            onAddWorker={handleAddWorker}
                            onUpdateWorker={handleUpdateWorker}
                            onDeleteWorker={handleDeleteWorker}
                            onSelectWorker={setSelectedWorkerId}
                            selectedWorkerId={selectedWorkerId}
                            isAdmin={isAdmin}
                            sections={sections}
                            onAddSection={handleAddSection}
                            viewMode="list"
                        />
                    </div>
                    <div className="lg:col-span-8 h-full flex flex-col">
                        {selectedWorker ? (
                            <AttendanceCalendar
                                key={selectedWorker.id}
                                worker={selectedWorker}
                                attendance={attendance[selectedWorker.id] || {}}
                                onSetAttendance={handleSetAttendance}
                            />
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-200 dark:border-gray-700 p-8 transition-colors duration-300">
                                <div className="text-center max-w-sm">
                                    <div className="bg-slate-100 dark:bg-gray-700 p-6 rounded-full inline-block mb-4">
                                        <UsersIcon className="w-12 h-12 text-slate-400 dark:text-gray-500" />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">Seleccione un trabajador</h3>
                                    <p className="text-slate-500 dark:text-gray-400 text-sm">Utilice la lista de la izquierda para seleccionar un trabajador y gestionar su asistencia mensual.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
              );
          default:
              return null;
      }
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 font-sans text-slate-800 dark:text-gray-100 overflow-hidden transition-colors duration-300">
      
      <ImportWorkersModal 
        isOpen={isImportModalOpen} 
        onClose={() => setIsImportModalOpen(false)} 
        onImport={handleImportWorkers}
        defaultSection={sections[0]}
      />

      {/* Sidebar */}
      <aside className="w-72 bg-white dark:bg-gray-850 border-r border-slate-200 dark:border-gray-700 flex flex-col hidden md:flex shadow-lg z-20 transition-colors duration-300">
        <div className="p-6 flex items-center gap-3 border-b border-slate-100 dark:border-gray-700">
            <div className="bg-indigo-600 p-2 rounded-lg shadow-indigo-500/30 shadow-lg">
                <HeaderIcon className="w-8 h-8 text-white"/>
            </div>
            <div>
                <h1 className="font-extrabold text-slate-800 dark:text-white leading-tight tracking-tight text-xl">Control Pro</h1>
                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold tracking-widest uppercase bg-indigo-50 dark:bg-indigo-900/30 px-1.5 py-0.5 rounded">{isAdmin ? 'Admin' : 'Supervisor'}</span>
            </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
            <button 
                onClick={() => setCurrentView('dashboard')}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-semibold transition-all duration-200 group ${currentView === 'dashboard' ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 shadow-sm ring-1 ring-indigo-200 dark:ring-indigo-900' : 'text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-gray-800 hover:text-indigo-600 dark:hover:text-indigo-300'}`}
            >
                <ChartIcon className={`w-5 h-5 transition-transform group-hover:scale-110 ${currentView === 'dashboard' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-gray-500'}`} />
                Dashboard
            </button>

            <button 
                onClick={() => setCurrentView('workers')}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-semibold transition-all duration-200 group ${currentView === 'workers' ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 shadow-sm ring-1 ring-indigo-200 dark:ring-indigo-900' : 'text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-gray-800 hover:text-indigo-600 dark:hover:text-indigo-300'}`}
            >
                <UsersIcon className={`w-5 h-5 transition-transform group-hover:scale-110 ${currentView === 'workers' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-gray-500'}`} />
                Gestión Personal
            </button>

            <button 
                 onClick={() => setCurrentView('attendance')}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-semibold transition-all duration-200 group ${currentView === 'attendance' ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 shadow-sm ring-1 ring-indigo-200 dark:ring-indigo-900' : 'text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-gray-800 hover:text-indigo-600 dark:hover:text-indigo-300'}`}
            >
                <CheckIcon className={`w-5 h-5 transition-transform group-hover:scale-110 ${currentView === 'attendance' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-gray-500'}`} />
                Control Asistencia
            </button>
        </nav>

        {/* Footer Section */}
        <div className="mt-auto p-4 space-y-4">
             <div className="bg-slate-50 dark:bg-gray-800 p-4 rounded-xl border border-slate-100 dark:border-gray-700">
                <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-bold text-slate-400 uppercase dark:text-gray-500">Secciones</p>
                    <FactoryIcon className="w-4 h-4 text-slate-300" />
                </div>
                <div className="flex flex-wrap gap-2">
                    {sections.slice(0, 5).map(s => (
                        <span key={s} className="text-[10px] bg-white dark:bg-gray-700 text-slate-600 dark:text-gray-300 px-2 py-1 rounded-md border border-slate-200 dark:border-gray-600 shadow-sm truncate max-w-[100px]">{s}</span>
                    ))}
                    {sections.length > 5 && <span className="text-[10px] text-slate-400">+{sections.length - 5}</span>}
                </div>
            </div>

            <div className="border-t border-slate-100 dark:border-gray-700 pt-4">
                <button onClick={() => setCurrentUserRole(null)} className="flex items-center gap-2 text-slate-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 px-4 py-2 transition-colors w-full text-sm font-medium">
                    <LogoutIcon className="w-5 h-5" />
                    <span>Cerrar Sesión</span>
                </button>
            </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
          {/* Top Bar */}
          <header className="bg-white dark:bg-gray-850 border-b border-slate-200 dark:border-gray-700 h-16 flex items-center justify-between px-6 sticky top-0 z-30 transition-colors duration-300">
             
             {/* Mobile Menu Button / Title */}
             <div className="md:hidden flex items-center gap-2">
                <div className="bg-indigo-600 p-1.5 rounded-lg">
                    <HeaderIcon className="w-6 h-6 text-white"/>
                </div>
                <span className="font-bold text-slate-800 dark:text-white text-lg">Control Pro</span>
             </div>
             
             <div className="hidden md:block">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white capitalize">{currentView === 'dashboard' ? 'Panel de Control' : currentView === 'workers' ? 'Administración de Personal' : 'Registro de Asistencia'}</h2>
             </div>

             <div className="flex items-center gap-3">
                <button 
                    onClick={() => setDarkMode(!darkMode)} 
                    className="p-2 rounded-full text-slate-500 dark:text-yellow-400 hover:bg-slate-100 dark:hover:bg-gray-700 transition-colors"
                    title={darkMode ? 'Modo Claro' : 'Modo Oscuro'}
                >
                    {darkMode ? <SunIcon className="w-6 h-6"/> : <MoonIcon className="w-6 h-6"/>}
                </button>
                
                <div className="h-8 w-px bg-slate-200 dark:bg-gray-700 mx-1"></div>

                <div className="flex items-center gap-3 ml-2">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold text-slate-800 dark:text-white leading-none">{isAdmin ? 'Administrador' : 'Supervisor'}</p>
                        <p className="text-xs text-slate-500 dark:text-gray-400">Activo ahora</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 flex items-center justify-center font-bold border-2 border-white dark:border-gray-800 shadow-sm text-lg">
                        {isAdmin ? 'A' : 'S'}
                    </div>
                </div>
             </div>
          </header>

          {/* Content Area */}
          <main className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-gray-600">
            {renderContent()}
          </main>
      </div>
      
      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-850 border-t border-slate-200 dark:border-gray-700 flex justify-around p-3 z-40">
         <button onClick={() => setCurrentView('dashboard')} className={`p-2 rounded-lg ${currentView === 'dashboard' ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20' : 'text-slate-400'}`}>
            <ChartIcon className="w-6 h-6"/>
         </button>
         <button onClick={() => setCurrentView('workers')} className={`p-2 rounded-lg ${currentView === 'workers' ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20' : 'text-slate-400'}`}>
            <UsersIcon className="w-6 h-6"/>
         </button>
         <button onClick={() => setCurrentView('attendance')} className={`p-2 rounded-lg ${currentView === 'attendance' ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20' : 'text-slate-400'}`}>
            <CheckIcon className="w-6 h-6"/>
         </button>
      </div>
    </div>
  );
};

export default App;
