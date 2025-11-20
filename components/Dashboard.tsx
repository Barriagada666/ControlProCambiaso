
import React from 'react';
import { UserIcon, CheckIcon, CalendarIcon, FactoryIcon, ChartIcon } from './icons';

interface DashboardProps {
    stats: {
        present: number;
        absent: number;
        license: number;
        total: number;
        unmarked: number;
    };
    sectionStats: Record<string, { total: number; present: number }>;
}

const Dashboard: React.FC<DashboardProps> = ({ stats, sectionStats }) => {
    const attendanceRate = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8 animate-fadeIn transition-colors duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Resumen Operativo</h1>
                    <p className="text-slate-500 dark:text-gray-400">Métricas de asistencia en tiempo real</p>
                </div>
                <div className="flex items-center gap-2 bg-white dark:bg-gray-800 px-4 py-2 rounded-full shadow-sm border border-slate-200 dark:border-gray-700 self-start md:self-auto">
                    <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></span>
                    <span className="text-sm font-bold text-slate-600 dark:text-gray-300">Sistema Activo</span>
                </div>
            </div>

            {/* Main Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700 hover:shadow-md transition-all relative overflow-hidden group">
                    <div className="absolute right-0 top-0 p-6 opacity-5 dark:opacity-10 group-hover:opacity-20 transition-opacity">
                        <UserIcon className="w-24 h-24 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <span className="text-xs font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest">Total Personal</span>
                    <div className="flex items-end justify-between mt-4 relative z-10">
                        <span className="text-4xl font-extrabold text-slate-800 dark:text-white">{stats.total}</span>
                        <div className="p-2.5 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl text-indigo-600 dark:text-indigo-400"><UserIcon className="w-6 h-6" /></div>
                    </div>
                    <div className="mt-3 text-xs font-medium text-slate-400 dark:text-gray-500">Plantilla activa</div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700 hover:shadow-md transition-all relative overflow-hidden group">
                    <div className="absolute right-0 top-0 p-6 opacity-5 dark:opacity-10 group-hover:opacity-20 transition-opacity">
                        <CheckIcon className="w-24 h-24 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Asistencia Global</span>
                    <div className="flex items-end justify-between mt-4 relative z-10">
                        <span className="text-4xl font-extrabold text-slate-800 dark:text-white">{attendanceRate}%</span>
                        <div className="p-2.5 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl text-emerald-600 dark:text-emerald-400"><CheckIcon className="w-6 h-6" /></div>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-gray-700 h-1.5 rounded-full mt-4 overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full transition-all duration-1000" style={{ width: `${attendanceRate}%` }}></div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700 hover:shadow-md transition-all relative overflow-hidden group">
                    <div className="absolute right-0 top-0 p-6 opacity-5 dark:opacity-10 group-hover:opacity-20 transition-opacity">
                        <CalendarIcon className="w-24 h-24 text-amber-600 dark:text-amber-400" />
                    </div>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">Licencias / Vac.</span>
                    <div className="flex items-end justify-between mt-4 relative z-10">
                        <span className="text-4xl font-extrabold text-slate-800 dark:text-white">{stats.license}</span>
                        <div className="p-2.5 bg-amber-50 dark:bg-amber-900/30 rounded-xl text-amber-600 dark:text-amber-400"><CalendarIcon className="w-6 h-6" /></div>
                    </div>
                    <div className="mt-3 text-xs font-medium text-slate-400 dark:text-gray-500">Ausencias justificadas</div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700 hover:shadow-md transition-all relative overflow-hidden group">
                    <div className="absolute right-0 top-0 p-6 opacity-5 dark:opacity-10 group-hover:opacity-20 transition-opacity">
                        <ChartIcon className="w-24 h-24 text-red-600 dark:text-red-400" />
                    </div>
                    <span className="text-xs font-bold text-red-500 dark:text-red-400 uppercase tracking-widest">Ausentes / Pendiente</span>
                    <div className="flex items-end justify-between mt-4 relative z-10">
                        <span className="text-4xl font-extrabold text-slate-800 dark:text-white">{stats.absent + stats.unmarked}</span>
                        <div className="p-2.5 bg-red-50 dark:bg-red-900/30 rounded-xl text-red-600 dark:text-red-400"><div className="w-6 h-6 flex items-center justify-center font-bold text-xl">!</div></div>
                    </div>
                     <div className="mt-3 text-xs font-medium text-slate-400 dark:text-gray-500">Requiere revisión</div>
                </div>
            </div>

            {/* Section Breakdown */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-slate-100 dark:border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <FactoryIcon className="text-slate-400 dark:text-gray-500"/>
                        Desglose por Sección
                    </h3>
                </div>
                <div className="p-0 overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-gray-750 text-xs uppercase text-slate-500 dark:text-gray-400 font-bold border-b border-slate-100 dark:border-gray-700">
                                <th className="px-6 py-4">Sección</th>
                                <th className="px-6 py-4 text-center">Total Personal</th>
                                <th className="px-6 py-4 text-center">Presentes</th>
                                <th className="px-6 py-4">KPI Asistencia</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-gray-700">
                            {Object.entries(sectionStats).map(([section, data], index) => {
                                const percentage = data.total > 0 ? Math.round((data.present / data.total) * 100) : 0;
                                return (
                                    <tr key={section} className="hover:bg-slate-50/50 dark:hover:bg-gray-700/30 transition-colors">
                                        <td className="px-6 py-4 font-bold text-slate-700 dark:text-gray-200">{section}</td>
                                        <td className="px-6 py-4 text-center text-slate-600 dark:text-gray-400">{data.total}</td>
                                        <td className="px-6 py-4 text-center text-slate-600 dark:text-gray-400 font-medium">{data.present}</td>
                                        <td className="px-6 py-4 w-1/3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex-1 bg-slate-100 dark:bg-gray-700 h-2.5 rounded-full overflow-hidden">
                                                    <div 
                                                        className={`h-full rounded-full ${percentage >= 90 ? 'bg-emerald-500' : percentage >= 70 ? 'bg-indigo-500' : 'bg-amber-500'}`} 
                                                        style={{ width: `${percentage}%` }}
                                                    ></div>
                                                </div>
                                                <span className="text-xs font-bold text-slate-600 dark:text-gray-400 w-9 text-right">{percentage}%</span>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {Object.keys(sectionStats).length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-8 text-center text-slate-400 dark:text-gray-500">
                                        No hay datos de secciones disponibles.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
