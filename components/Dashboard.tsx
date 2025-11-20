
import React, { useMemo } from 'react';
import { Worker, AttendanceData, AttendanceStatus } from '../types';
import { formatDateKey, STATUS_DETAILS, AttendanceCategory } from '../constants';
import { UsersIcon, CheckIcon, AlertTriangleIcon, FactoryIcon, ChartBarIcon } from './icons';

interface DashboardProps {
    workers: Worker[];
    attendance: AttendanceData;
    onNavigate: (view: any) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ workers, attendance, onNavigate }) => {
    const todayKey = formatDateKey(new Date());

    const stats = useMemo(() => {
        const activeWorkers = workers.filter(w => w.active);
        const total = activeWorkers.length;
        
        let present = 0;
        let absent = 0;
        let justified = 0;
        const sectionStats: Record<string, { total: number; present: number }> = {};

        activeWorkers.forEach(w => {
            // Init section
            if (!sectionStats[w.section]) sectionStats[w.section] = { total: 0, present: 0 };
            sectionStats[w.section].total++;

            const status = attendance[w.id]?.[todayKey];
            if (status) {
                const detail = STATUS_DETAILS[status];
                if (detail.category === AttendanceCategory.PRESENT) {
                    present++;
                    sectionStats[w.section].present++;
                } else if (detail.category === AttendanceCategory.ABSENT) {
                    absent++;
                } else {
                    justified++;
                }
            }
        });

        return {
            total,
            present,
            absent,
            justified,
            attendanceRate: total > 0 ? Math.round((present / total) * 100) : 0,
            sections: Object.entries(sectionStats).map(([name, data]) => ({
                name,
                rate: data.total > 0 ? Math.round((data.present / data.total) * 100) : 0,
                ...data
            })).sort((a, b) => b.rate - a.rate)
        };
    }, [workers, attendance, todayKey]);

    return (
        <div className="p-6 sm:p-8 max-w-7xl mx-auto animate-fadeIn">
            <div className="mb-8">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white">Panel General</h2>
                <p className="text-sm text-slate-500 dark:text-gray-400 font-medium">Resumen de operaciones del {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                <div onClick={() => onNavigate('workers')} className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-slate-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all cursor-pointer group relative overflow-hidden">
                    <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><UsersIcon className="w-24 h-24 text-indigo-600" /></div>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl text-indigo-600 dark:text-indigo-400">
                            <UsersIcon className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Dotación</span>
                    </div>
                    <div className="text-4xl font-black text-slate-800 dark:text-white">{stats.total}</div>
                    <div className="text-xs font-medium text-slate-500 mt-1">Trabajadores activos</div>
                </div>

                <div onClick={() => onNavigate('attendance')} className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-slate-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all cursor-pointer group relative overflow-hidden">
                    <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><CheckIcon className="w-24 h-24 text-emerald-600" /></div>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 rounded-2xl text-emerald-600 dark:text-emerald-400">
                            <CheckIcon className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Asistencia</span>
                    </div>
                    <div className="text-4xl font-black text-slate-800 dark:text-white">{stats.attendanceRate}%</div>
                    <div className="text-xs font-bold text-emerald-600 mt-1 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> {stats.present} Presentes
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-slate-100 dark:border-gray-700 shadow-sm relative overflow-hidden">
                    <div className="absolute right-0 top-0 p-4 opacity-5"><AlertTriangleIcon className="w-24 h-24 text-red-600" /></div>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-3 bg-red-50 dark:bg-red-900/30 rounded-2xl text-red-600 dark:text-red-400">
                            <AlertTriangleIcon className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ausencias</span>
                    </div>
                    <div className="text-4xl font-black text-slate-800 dark:text-white">{stats.absent}</div>
                    <div className="text-xs font-medium text-red-500 mt-1 font-bold">Sin justificar</div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-slate-100 dark:border-gray-700 shadow-sm relative overflow-hidden">
                    <div className="absolute right-0 top-0 p-4 opacity-5"><ChartBarIcon className="w-24 h-24 text-blue-600" /></div>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-2xl text-blue-600 dark:text-blue-400">
                            <ChartBarIcon className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Licencias</span>
                    </div>
                    <div className="text-4xl font-black text-slate-800 dark:text-white">{stats.justified}</div>
                    <div className="text-xs font-medium text-slate-500 mt-1">Justificados / Vacaciones</div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Section Breakdown */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-gray-700 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <FactoryIcon className="w-5 h-5 text-slate-400"/> Asistencia por Sección
                    </h3>
                    <div className="space-y-5">
                        {stats.sections.map((s) => (
                            <div key={s.name} className="group">
                                <div className="flex justify-between items-end mb-2">
                                    <span className="font-bold text-sm text-slate-700 dark:text-gray-300">{s.name}</span>
                                    <span className="text-xs font-mono text-slate-500 font-medium">{s.present}/{s.total} ({s.rate}%)</span>
                                </div>
                                <div className="h-3 w-full bg-slate-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full rounded-full transition-all duration-1000 ease-out ${
                                            s.rate >= 90 ? 'bg-emerald-500' : 
                                            s.rate >= 75 ? 'bg-amber-500' : 'bg-red-500'
                                        }`} 
                                        style={{ width: `${s.rate}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Actions / Summary */}
                <div className="bg-indigo-600 dark:bg-indigo-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl shadow-indigo-500/20 flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
                    <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-black/10 rounded-full blur-2xl"></div>
                    
                    <div className="relative z-10">
                        <h3 className="text-2xl font-black mb-2">Hola!</h3>
                        <p className="text-indigo-100 text-sm leading-relaxed opacity-90">
                            Recuerda revisar las alertas de ausentismo crítico. Mantener la asistencia al día es vital para la producción.
                        </p>
                    </div>

                    <div className="relative z-10 mt-8 pt-8 border-t border-white/20">
                        <div className="flex items-center gap-4">
                            <div className="text-4xl font-black">{stats.attendanceRate}%</div>
                            <div className="text-xs font-medium text-indigo-100 uppercase tracking-wide">
                                Promedio<br/>Global
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
