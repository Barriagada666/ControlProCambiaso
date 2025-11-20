
import React, { useState } from 'react';
import type { Worker, AttendanceRecord, AttendanceStatus, ObservationRecord } from '../types';
import { STATUS_DETAILS, STATUS_OPTIONS, formatDateKey } from '../constants';
import { ChevronLeftIcon, ChevronRightIcon, CalendarIcon, BuildingIcon, FileTextIcon, CheckIcon } from './icons';

interface AttendanceCalendarProps {
  worker: Worker;
  attendance: AttendanceRecord;
  observations: ObservationRecord;
  onSetAttendance: (workerId: string, date: string, status: AttendanceStatus | null) => void;
  onSetObservation: (workerId: string, date: string, note: string) => void;
}

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({ worker, attendance, observations, onSetAttendance, onSetObservation }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [tempNote, setTempNote] = useState('');

  const changeMonth = (delta: number) => {
      const d = new Date(currentDate);
      d.setMonth(d.getMonth() + delta);
      setCurrentDate(d);
  };

  const handleOpen = (dateKey: string) => {
      setActiveDropdown(dateKey);
      setTempNote(observations[dateKey] || '');
  };

  const handleSaveStatus = (dateKey: string, status: AttendanceStatus | null) => {
      onSetAttendance(worker.id, dateKey, status);
      if (tempNote !== (observations[dateKey] || '')) onSetObservation(worker.id, dateKey, tempNote);
      setActiveDropdown(null);
  };

  const renderCalendar = () => {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const firstDay = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const cells = [];
      const todayKey = formatDateKey(new Date());

      // Empty slots
      for(let i=0; i<firstDay; i++) cells.push(<div key={`empty-${i}`} className="hidden sm:block"></div>);

      for(let d=1; d<=daysInMonth; d++) {
          const dateKey = formatDateKey(new Date(year, month, d));
          const status = attendance[dateKey];
          const detail = status ? STATUS_DETAILS[status] : null;
          const hasObs = !!observations[dateKey];
          const isToday = dateKey === todayKey;
          const isWeekend = new Date(year, month, d).getDay() === 0 || new Date(year, month, d).getDay() === 6;

          cells.push(
              <div key={d} className="relative">
                  <button 
                    onClick={() => handleOpen(dateKey)}
                    className={`w-full h-24 rounded-xl border flex flex-col p-2 text-left transition-all hover:shadow-md relative overflow-hidden
                        ${activeDropdown === dateKey ? 'ring-2 ring-indigo-500 z-20 shadow-xl' : ''}
                        ${detail ? `${detail.color} ${detail.borderColor}` : isWeekend ? 'bg-slate-50 dark:bg-gray-800/50 border-transparent' : 'bg-white dark:bg-gray-800 border-slate-200 dark:border-gray-700 hover:border-indigo-300'}
                    `}
                  >
                      <span className={`text-lg font-black ${detail ? detail.textColor : isToday ? 'text-indigo-600' : 'text-slate-700 dark:text-gray-300'}`}>{d}</span>
                      
                      {detail ? (
                          <div className={`mt-auto text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-white/50 dark:bg-black/20 backdrop-blur-sm ${detail.textColor} truncate`}>
                              {detail.label}
                          </div>
                      ) : (
                          !isWeekend && <div className="mt-auto text-[10px] font-bold text-slate-300 dark:text-gray-600 uppercase">Registrar</div>
                      )}
                      
                      {hasObs && <div className="absolute top-2 right-2 text-slate-400"><FileTextIcon className="w-3 h-3"/></div>}
                      {isToday && <div className="absolute top-2 right-2 w-2 h-2 bg-indigo-500 rounded-full shadow-sm animate-pulse"></div>}
                  </button>

                  {/* Dropdown Overlay */}
                  {activeDropdown === dateKey && (
                      <>
                      <div className="fixed inset-0 z-30" onClick={() => setActiveDropdown(null)}></div>
                      <div className="absolute z-40 top-full left-1/2 -translate-x-1/2 mt-2 w-72 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-slate-100 dark:border-gray-600 overflow-hidden flex flex-col animate-fadeIn">
                          <div className="p-3 bg-slate-50 dark:bg-gray-900 border-b border-slate-100 dark:border-gray-700 text-center font-bold text-xs text-slate-500 uppercase">
                              {d} de {currentDate.toLocaleDateString('es-ES', { month: 'long' })}
                          </div>
                          <div className="p-3 border-b border-slate-100 dark:border-gray-700">
                              <textarea 
                                value={tempNote} onChange={e => setTempNote(e.target.value)}
                                placeholder="Agregar observación..."
                                className="w-full text-sm p-2 rounded-lg border border-slate-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none resize-none h-16"
                              />
                          </div>
                          <div className="max-h-60 overflow-y-auto p-1">
                              {STATUS_OPTIONS.map(opt => (
                                  <button key={opt} onClick={() => handleSaveStatus(dateKey, opt as AttendanceStatus)} className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-700 rounded-lg flex items-center gap-3">
                                      <div className={`w-3 h-3 rounded-full ${STATUS_DETAILS[opt].color} border ${STATUS_DETAILS[opt].borderColor}`}></div>
                                      {STATUS_DETAILS[opt].label}
                                  </button>
                              ))}
                              {status && (
                                  <button onClick={() => handleSaveStatus(dateKey, null)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg mt-1 border-t border-slate-100 dark:border-gray-700">
                                      Limpiar Registro
                                  </button>
                              )}
                          </div>
                      </div>
                      </>
                  )}
              </div>
          );
      }
      return cells;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-slate-200 dark:border-gray-700 h-full flex flex-col">
        <div className="p-6 border-b border-slate-100 dark:border-gray-700 bg-slate-50 dark:bg-gray-900/30 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-slate-100 dark:border-gray-600 overflow-hidden">
                {worker.photo ? <img src={worker.photo} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center font-bold text-xl text-slate-300">{worker.name[0]}</div>}
            </div>
            <div>
                <h2 className="text-xl font-black text-slate-800 dark:text-white">{worker.name}</h2>
                <div className="flex gap-3 text-xs font-medium text-slate-500 dark:text-gray-400">
                    <span className="flex items-center gap-1"><BuildingIcon className="w-3 h-3"/> {worker.section}</span>
                    <span className="font-mono bg-white dark:bg-gray-800 px-1.5 rounded border border-slate-200 dark:border-gray-600">{worker.rut}</span>
                </div>
            </div>
        </div>

        <div className="p-6 flex-1 overflow-y-auto scrollbar-thin">
            <div className="flex justify-between items-center mb-6">
                <button onClick={() => changeMonth(-1)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-gray-700 text-slate-500"><ChevronLeftIcon/></button>
                <h3 className="text-xl font-bold capitalize text-slate-800 dark:text-white">{currentDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</h3>
                <button onClick={() => changeMonth(1)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-gray-700 text-slate-500"><ChevronRightIcon/></button>
            </div>
            <div className="grid grid-cols-7 gap-2 mb-2 text-center">
                {['Do','Lu','Ma','Mi','Ju','Vi','Sa'].map(d => <div key={d} className="text-xs font-bold text-slate-400 uppercase">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-2">
                {renderCalendar()}
            </div>
        </div>
    </div>
  );
};

export default AttendanceCalendar;
