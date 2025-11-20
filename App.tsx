
import React, { useState, useCallback, useEffect } from 'react';
import { Worker, AttendanceData, AttendanceStatus, UserRole, ObservationData, SystemAlert, ViewState, AuditLogEntry } from './types';
import SupervisorPanel from './components/SupervisorPanel';
import AttendanceCalendar from './components/AttendanceCalendar';
import Dashboard from './components/Dashboard';
import LoginPage from './components/LoginPage';
import ImportWorkersModal from './components/ImportWorkersModal';
import ConfirmationModal from './components/ConfirmationModal';
import { LogoutIcon, CheckIcon, UsersIcon, FactoryIcon, SunIcon, MoonIcon, BellIcon, HistoryIcon, ChartBarIcon } from './components/icons';
import { INITIAL_SECTIONS, formatDateKey } from './constants';

const App: React.FC = () => {
  // --- State ---
  const [darkMode, setDarkMode] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  
  // Global Feedback
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type?: 'danger' | 'warning' | 'info';
  }>({ isOpen: false, title: '', message: '', onConfirm: () => {} });

  // Data State
  const [sections, setSections] = useState<string[]>(INITIAL_SECTIONS);
  const [workers, setWorkers] = useState<Worker[]>([
    { id: '1', name: 'Juan Pérez', rut: '12.345.678-9', section: 'Extrusión', jobTitle: 'Operador Senior', hireDate: '2022-03-15', active: true },
    { id: '2', name: 'Ana García', rut: '98.765.432-1', section: 'Sellado', jobTitle: 'Supervisora de Línea', hireDate: '2021-06-20', active: true },
    { id: '3', name: 'Carlos Lopez', rut: '11.222.333-4', section: 'Alusa', jobTitle: 'Ayudante', hireDate: '2023-11-01', active: true },
    { id: '4', name: 'Maria Rodriguez', rut: '22.333.444-5', section: 'Recuperado', jobTitle: 'Encargada', hireDate: '2020-01-10', active: true },
    { id: '5', name: 'Pedro Soto', rut: '15.555.666-7', section: 'Extrusión', jobTitle: 'Operador Maquinaria', hireDate: '2023-05-15', active: true },
  ]);

  const todayKey = formatDateKey(new Date());
  const [attendance, setAttendance] = useState<AttendanceData>({
    '1': { [todayKey]: AttendanceStatus.Presente },
    '2': { [todayKey]: AttendanceStatus.Licencia },
    '5': { [todayKey]: AttendanceStatus.Presente },
  });
  const [observations, setObservations] = useState<ObservationData>({});
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([]);

  // UI Control State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);
  const [showAlertPanel, setShowAlertPanel] = useState(false);

  // --- Effects & Logic ---

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  // Alert Generation Logic
  useEffect(() => {
    const newAlerts: SystemAlert[] = [];
    const activeWorkers = workers.filter(w => w.active);
    
    activeWorkers.forEach(worker => {
        const workerAtt = attendance[worker.id] || {};
        let consecutiveAbsence = 0;
        
        // Check absences
        for (let i = 0; i < 5; i++) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const status = workerAtt[formatDateKey(d)];
            if (status === AttendanceStatus.AusenteSinAviso || status === AttendanceStatus.AusenteConAviso) {
                consecutiveAbsence++;
            } else {
                consecutiveAbsence = 0;
            }
        }
        if (consecutiveAbsence >= 3) {
            newAlerts.push({
                id: `abs-${worker.id}`,
                type: 'danger',
                title: 'Ausentismo Crítico',
                message: `${worker.name} lleva 3+ días de ausencia.`,
                date: todayKey,
                workerId: worker.id
            });
        }
    });
    setAlerts(newAlerts);
  }, [attendance, workers, todayKey]);

  // --- Helper Functions ---

  const addLog = (action: AuditLogEntry['action'], details: string) => {
      setAuditLog(prev => [{
          id: Date.now().toString(),
          timestamp: Date.now(),
          action,
          details,
          userRole: currentUserRole || UserRole.SUPERVISOR
      }, ...prev]);
  };

  const openConfirm = (title: string, message: string, onConfirm: () => void, type: 'danger' | 'warning' | 'info' = 'danger') => {
      setConfirmModal({ isOpen: true, title, message, onConfirm, type });
  };

  const closeConfirm = () => setConfirmModal(prev => ({ ...prev, isOpen: false }));

  // --- Event Handlers ---

  const handleLogout = () => {
      openConfirm("Cerrar Sesión", "¿Salir del sistema?", () => {
          setCurrentUserRole(null);
          closeConfirm();
      }, 'warning');
  };

  const handleAddWorker = useCallback((worker: Omit<Worker, 'id'>) => {
    setWorkers(prev => {
      const newWorker = { ...worker, id: Date.now().toString() + Math.random().toString(36).substr(2, 9), active: true };
      addLog('CREATE', `Creado trabajador: ${newWorker.name}`);
      return [...prev, newWorker];
    });
  }, [currentUserRole]);

  const handleUpdateWorker = useCallback((updatedWorker: Worker) => {
    setWorkers(prev => prev.map(w => w.id === updatedWorker.id ? updatedWorker : w));
    addLog('UPDATE', `Actualizado trabajador: ${updatedWorker.name}`);
  }, []);

  const handleToggleWorkerStatus = useCallback((workerId: string, newStatus: boolean) => {
      const worker = workers.find(w => w.id === workerId);
      if (!worker) return;
      
      const action = newStatus ? "restaurar" : "archivar";
      openConfirm(
          `${newStatus ? 'Restaurar' : 'Archivar'} Trabajador`,
          `¿Estás seguro que deseas ${action} a ${worker.name}?`,
          () => {
            setWorkers(prev => prev.map(w => w.id === workerId ? { ...w, active: newStatus } : w));
            if (!newStatus && selectedWorkerId === workerId) setSelectedWorkerId(null);
            addLog(newStatus ? 'RESTORE' : 'DELETE', `${action} trabajador: ${worker.name}`);
            closeConfirm();
          },
          newStatus ? 'info' : 'danger'
      );
  }, [workers, selectedWorkerId]);

  const handleSetAttendance = useCallback((workerId: string, date: string, status: AttendanceStatus | null) => {
    setAttendance(prev => {
        const workerRecord = { ...(prev[workerId] || {}) };
        if (status === null) delete workerRecord[date];
        else workerRecord[date] = status;
        return { ...prev, [workerId]: workerRecord };
    });
    // Only log if it's today or yesterday to avoid spam
    if (date === todayKey) {
        addLog('ATTENDANCE', `Asistencia modificada para ID: ${workerId}`);
    }
  }, []);

  const handleSetObservation = useCallback((workerId: string, date: string, note: string) => {
    setObservations(prev => {
        const workerObs = { ...(prev[workerId] || {}) };
        if (!note.trim()) delete workerObs[date];
        else workerObs[date] = note;
        return { ...prev, [workerId]: workerObs };
    });
  }, []);

  const handleImportWorkers = useCallback((newWorkersData: Omit<Worker, 'id'>[]) => {
      setWorkers(prev => {
          const imported = newWorkersData.map(w => ({
              ...w,
              id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
              active: true
          }));
          addLog('IMPORT', `Importados ${imported.length} trabajadores`);
          return [...prev, ...imported];
      });
  }, []);

  const handleAddSection = useCallback((newSection: string) => {
      if (!sections.includes(newSection)) setSections(prev => [...prev, newSection]);
  }, [sections]);

  // --- Render ---

  if (!currentUserRole) return <LoginPage onLogin={setCurrentUserRole} />;
  const isAdmin = currentUserRole === UserRole.ADMIN;
  const selectedWorker = workers.find(w => w.id === selectedWorkerId) || null;

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-gray-900 text-slate-800 dark:text-gray-100 font-sans overflow-hidden">
      <ConfirmationModal {...confirmModal} onCancel={closeConfirm} />
      <ImportWorkersModal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} onImport={handleImportWorkers} defaultSection={sections[0]} />

      {/* Sidebar */}
      <aside className="w-72 bg-white dark:bg-gray-850 border-r border-slate-200 dark:border-gray-800 hidden md:flex flex-col z-20 shadow-sm">
        <div className="p-6 flex flex-col items-center justify-center border-b border-slate-100 dark:border-gray-800 min-h-[100px]">
            <div className="flex items-center gap-3 px-2 mb-2">
                <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/30">
                    <FactoryIcon className="w-6 h-6 text-white" />
                </div>
                <div className="flex flex-col">
                    <span className="text-lg font-black text-slate-800 dark:text-white tracking-tight leading-none">Asistencia<span className="text-indigo-600 dark:text-indigo-400">Pro</span></span>
                </div>
            </div>
            <span className="px-3 py-0.5 rounded-full bg-slate-100 dark:bg-gray-800 text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-gray-700">
                {isAdmin ? 'Administrador' : 'Supervisor'}
            </span>
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {[
                { id: 'dashboard', label: 'Dashboard', icon: ChartBarIcon },
                { id: 'workers', label: 'Personal', icon: UsersIcon },
                { id: 'attendance', label: 'Asistencia', icon: CheckIcon },
                ...(isAdmin ? [{ id: 'history', label: 'Auditoría', icon: HistoryIcon }] : [])
            ].map((item) => (
                <button key={item.id} onClick={() => setCurrentView(item.id as ViewState)}
                    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl font-bold transition-all ${currentView === item.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-gray-800 hover:text-indigo-600 dark:text-gray-400'}`}>
                    <item.icon className="w-6 h-6" />
                    {item.label}
                </button>
            ))}
        </nav>
        <div className="p-4 border-t border-slate-100 dark:border-gray-800 bg-slate-50 dark:bg-gray-900/50">
             <div className="mb-4 p-3 bg-white dark:bg-gray-800 rounded-xl border border-slate-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-extrabold uppercase text-slate-400">Secciones</span>
                    <FactoryIcon className="w-4 h-4 text-slate-300" />
                </div>
                <div className="flex flex-wrap gap-1">
                    {sections.slice(0, 4).map(s => <span key={s} className="px-2 py-1 bg-slate-100 dark:bg-gray-700 text-[10px] rounded font-medium text-slate-600 dark:text-gray-300">{s}</span>)}
                    {sections.length > 4 && <span className="text-[10px] text-indigo-500 font-bold">+{sections.length - 4}</span>}
                </div>
            </div>
            <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border border-slate-200 dark:border-gray-700 hover:bg-red-50 hover:border-red-200 hover:text-red-600 dark:hover:bg-red-900/20 transition-colors font-bold text-sm text-slate-600 dark:text-gray-400">
                <LogoutIcon className="w-5 h-5" /> Cerrar Sesión
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
          <header className="h-20 bg-white/90 dark:bg-gray-850/90 backdrop-blur-sm border-b border-slate-200 dark:border-gray-700 flex items-center justify-between px-6 sticky top-0 z-30">
             {/* Mobile Header Title */}
             <div className="md:hidden flex items-center gap-2">
                <FactoryIcon className="w-6 h-6 text-indigo-600" />
                <span className="font-black text-lg">AsistenciaPro</span>
             </div>
             <div className="hidden md:block">
                <h1 className="text-2xl font-bold capitalize text-slate-800 dark:text-white">
                    {currentView === 'dashboard' ? 'Dashboard General' : currentView === 'workers' ? 'Gestión de Personal' : currentView === 'attendance' ? 'Control de Asistencia' : 'Historial'}
                </h1>
                <p className="text-xs text-slate-500 font-medium">{new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
             </div>
             <div className="flex items-center gap-3">
                <div className="relative">
                    <button onClick={() => setShowAlertPanel(!showAlertPanel)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-gray-700 relative text-slate-500 dark:text-gray-400">
                        <BellIcon className="w-6 h-6" />
                        {alerts.length > 0 && <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-gray-800"></span>}
                    </button>
                    {showAlertPanel && (
                        <>
                        <div className="fixed inset-0 z-10" onClick={() => setShowAlertPanel(false)}></div>
                        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-slate-100 dark:border-gray-700 z-20 overflow-hidden animate-fadeIn">
                            <div className="p-3 border-b border-slate-100 dark:border-gray-700 font-bold text-sm">Notificaciones</div>
                            <div className="max-h-64 overflow-y-auto p-2 space-y-2">
                                {alerts.length === 0 ? <div className="text-center text-xs text-slate-400 py-4">Sin novedades</div> : alerts.map(a => (
                                    <div key={a.id} className={`p-3 rounded-xl text-xs border ${a.type === 'danger' ? 'bg-red-50 border-red-100 text-red-800' : 'bg-blue-50 border-blue-100 text-blue-800'}`}>
                                        <strong className="block mb-1">{a.title}</strong>{a.message}
                                    </div>
                                ))}
                            </div>
                        </div>
                        </>
                    )}
                </div>
                <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-gray-700 text-slate-500 dark:text-yellow-400">
                    {darkMode ? <SunIcon className="w-6 h-6" /> : <MoonIcon className="w-6 h-6" />}
                </button>
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md ml-2">
                    {isAdmin ? 'A' : 'S'}
                </div>
             </div>
          </header>

          <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-gray-900 scrollbar-thin">
             {currentView === 'dashboard' && (
                 <Dashboard workers={workers} attendance={attendance} onNavigate={setCurrentView} />
             )}
             {currentView === 'workers' && (
                <div className="p-4 sm:p-8 h-full">
                    <SupervisorPanel workers={workers} onAddWorker={handleAddWorker} onUpdateWorker={handleUpdateWorker} onDeleteWorker={handleToggleWorkerStatus} isAdmin={isAdmin} sections={sections} onAddSection={handleAddSection} viewMode="crud" onOpenImport={() => setIsImportModalOpen(true)} />
                </div>
             )}
             {currentView === 'attendance' && (
                 <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-80px)] p-4 sm:p-6">
                    <div className="lg:col-span-4 h-full overflow-hidden flex flex-col">
                        <SupervisorPanel workers={workers.filter(w => w.active)} onAddWorker={handleAddWorker} onUpdateWorker={handleUpdateWorker} onDeleteWorker={handleToggleWorkerStatus} onSelectWorker={setSelectedWorkerId} selectedWorkerId={selectedWorkerId} isAdmin={isAdmin} sections={sections} onAddSection={handleAddSection} viewMode="list" />
                    </div>
                    <div className="lg:col-span-8 h-full flex flex-col">
                        {selectedWorker ? (
                            <AttendanceCalendar key={selectedWorker.id} worker={selectedWorker} attendance={attendance[selectedWorker.id] || {}} observations={observations[selectedWorker.id] || {}} onSetAttendance={handleSetAttendance} onSetObservation={handleSetObservation} />
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 text-center p-8">
                                <div className="p-6 bg-indigo-50 dark:bg-indigo-900/20 rounded-full mb-4"><CheckIcon className="w-12 h-12 text-indigo-500" /></div>
                                <h3 className="text-xl font-bold text-slate-800 dark:text-white">Seleccione un trabajador</h3>
                                <p className="text-slate-500 dark:text-gray-400 mt-2 max-w-xs">Haga clic en la lista de la izquierda para gestionar su asistencia.</p>
                            </div>
                        )}
                    </div>
                </div>
             )}
             {currentView === 'history' && isAdmin && (
                 <div className="p-8 max-w-5xl mx-auto">
                     <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-slate-200 dark:border-gray-700 overflow-hidden">
                         <div className="p-6 border-b border-slate-100 dark:border-gray-700"><h2 className="text-xl font-bold flex items-center gap-2"><HistoryIcon /> Auditoría del Sistema</h2></div>
                         <div className="overflow-x-auto">
                             <table className="w-full text-sm text-left">
                                 <thead className="bg-slate-50 dark:bg-gray-900 text-slate-500 uppercase font-bold text-xs">
                                     <tr><th className="p-4">Fecha</th><th className="p-4">Acción</th><th className="p-4">Detalle</th><th className="p-4">Rol</th></tr>
                                 </thead>
                                 <tbody className="divide-y divide-slate-100 dark:divide-gray-700">
                                     {auditLog.length === 0 ? <tr><td colSpan={4} className="p-8 text-center text-slate-400">Sin registros</td></tr> : auditLog.map(log => (
                                         <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-gray-700/50">
                                             <td className="p-4 font-mono text-xs">{new Date(log.timestamp).toLocaleString()}</td>
                                             <td className="p-4"><span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-[10px] font-bold">{log.action}</span></td>
                                             <td className="p-4 text-slate-700 dark:text-gray-300 font-medium">{log.details}</td>
                                             <td className="p-4 text-xs text-slate-500">{log.userRole}</td>
                                         </tr>
                                     ))}
                                 </tbody>
                             </table>
                         </div>
                     </div>
                 </div>
             )}
          </main>

          {/* Mobile Nav */}
          <div className="md:hidden bg-white dark:bg-gray-850 border-t border-slate-200 dark:border-gray-800 flex justify-around p-2 z-40 pb-safe">
            <button onClick={() => setCurrentView('dashboard')} className={`p-3 rounded-xl ${currentView === 'dashboard' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400'}`}><ChartBarIcon/></button>
            <button onClick={() => setCurrentView('workers')} className={`p-3 rounded-xl ${currentView === 'workers' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400'}`}><UsersIcon/></button>
            <button onClick={() => setCurrentView('attendance')} className={`p-3 rounded-xl ${currentView === 'attendance' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400'}`}><CheckIcon/></button>
          </div>
      </div>
    </div>
  );
};

export default App;
