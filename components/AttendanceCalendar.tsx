
import React, { useState } from 'react';
import type { Worker, AttendanceRecord, AttendanceStatus } from '../types';
import { STATUS_DETAILS, STATUS_OPTIONS, formatDateKey } from '../constants';
import { ChevronLeftIcon, ChevronRightIcon, CalendarIcon, BuildingIcon, TrashIcon } from './icons';

interface AttendanceCalendarProps {
  worker: Worker;
  attendance: AttendanceRecord;
  onSetAttendance: (workerId: string, date: string, status: AttendanceStatus | null) => void;
}

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({ worker, attendance, onSetAttendance }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const changeMonth = (amount: number) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + amount);
      return newDate;
    });
  };

  const handleStatusChange = (dateKey: string, status: AttendanceStatus | null) => {
    onSetAttendance(worker.id, dateKey, status);
    setActiveDropdown(null);
  };

  const renderHeader = () => (
    <div className="flex justify-between items-center mb-8">
      <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-gray-700 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all border border-slate-200 dark:border-gray-600 shadow-sm text-slate-500 dark:text-gray-400">
        <ChevronLeftIcon />
      </button>
      <h3 className="text-2xl font-bold text-slate-800 dark:text-white capitalize tracking-tight">
        {currentDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' })}
      </h3>
      <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-gray-700 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all border border-slate-200 dark:border-gray-600 shadow-sm text-slate-500 dark:text-gray-400">
        <ChevronRightIcon />
      </button>
    </div>
  );

  const renderDaysOfWeek = () => {
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    return (
      <div className="grid grid-cols-7 gap-2 mb-2">
        {days.map(day => (
            <div key={day} className="text-center text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider py-2">
                {day}
            </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    // Get Today's key using the centralized utility to avoid timezone mismatches
    const todayKey = formatDateKey(new Date());

    const cells = [];
    
    // Empty cells for padding
    for (let i = 0; i < firstDayOfMonth; i++) {
      cells.push(<div key={`empty-start-${i}`} className="border-transparent h-24 hidden sm:block"></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(year, month, day);
      const dateKey = formatDateKey(cellDate);
      const status = attendance[dateKey];
      const statusDetail = status ? STATUS_DETAILS[status] : null;

      const isToday = dateKey === todayKey;
      const isWeekend = cellDate.getDay() === 0 || cellDate.getDay() === 6;
      
      cells.push(
        <div key={day} className="relative group">
          <button 
            onClick={() => setActiveDropdown(activeDropdown === dateKey ? null : dateKey)}
            className={`w-full h-24 sm:h-28 p-2 border rounded-xl flex flex-col justify-between text-left transition-all duration-200 relative overflow-hidden
              ${activeDropdown === dateKey ? 'ring-2 ring-indigo-500 z-10 shadow-lg dark:ring-offset-gray-800' : ''}
              ${statusDetail 
                ? `${statusDetail.color} ${statusDetail.borderColor}` 
                : isWeekend 
                    ? 'bg-slate-50 dark:bg-gray-800/50 border-slate-100 dark:border-gray-700' 
                    : 'bg-white dark:bg-gray-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/10 hover:border-indigo-200 dark:hover:border-indigo-800 border-slate-200 dark:border-gray-600 shadow-sm hover:shadow-md'}
            `}
          >
             {isToday && <div className="absolute top-2 right-2 w-2 h-2 bg-indigo-500 rounded-full shadow-glow"></div>}
            
            <span className={`text-lg font-bold 
                ${statusDetail ? statusDetail.textColor : 
                  isToday ? 'text-indigo-600 dark:text-indigo-400' : 
                  isWeekend ? 'text-slate-300 dark:text-gray-600' : 
                  'text-slate-700 dark:text-gray-300'}`}>
                {day}
            </span>
            
            {statusDetail ? (
              <span className={`text-[10px] leading-3 font-bold px-2 py-1 rounded-lg uppercase tracking-wide bg-white/50 dark:bg-black/10 backdrop-blur-sm border border-white/20 ${statusDetail.textColor}`}>
                {statusDetail.label}
              </span>
            ) : (
               !isWeekend && <span className="sm:opacity-0 sm:group-hover:opacity-100 text-[10px] text-center font-medium text-indigo-500 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded-full transition-opacity">Registrar</span>
            )}
          </button>

          {activeDropdown === dateKey && (
             <>
            <div className="fixed inset-0 z-10" onClick={() => setActiveDropdown(null)}></div>
            <div className="absolute z-20 top-full left-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-slate-200 dark:border-gray-700 overflow-hidden animate-fadeIn origin-top-left">
              <div className="p-2 bg-slate-50 dark:bg-gray-700/50 border-b border-slate-100 dark:border-gray-700 text-xs font-semibold text-slate-500 dark:text-gray-400">
                  Estado para el día {day}
              </div>
              <div className="max-h-64 overflow-y-auto py-1">
                {STATUS_OPTIONS.map(opt => (
                  <button
                    key={opt}
                    onClick={() => handleStatusChange(dateKey, opt as AttendanceStatus)}
                    className="w-full text-left px-4 py-2.5 text-sm text-slate-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-3 transition-colors"
                  >
                    <span className={`w-3 h-3 rounded-full shadow-sm ${STATUS_DETAILS[opt as AttendanceStatus].color} border ${STATUS_DETAILS[opt as AttendanceStatus].borderColor}`}></span>
                    {STATUS_DETAILS[opt as AttendanceStatus].label}
                  </button>
                ))}
                
                {/* Option to clear attendance */}
                {statusDetail && (
                    <div className="border-t border-slate-100 dark:border-gray-700 mt-1 pt-1">
                        <button 
                            onClick={() => handleStatusChange(dateKey, null)}
                            className="w-full text-left px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-3"
                        >
                            <TrashIcon className="w-4 h-4" />
                            Limpiar Asistencia
                        </button>
                    </div>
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
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700 h-full flex flex-col overflow-hidden transition-colors duration-300">
       <div className="p-6 border-b border-slate-100 dark:border-gray-700 bg-slate-50/50 dark:bg-gray-750">
            <div className="flex items-start gap-4">
                <div className="p-3 bg-white dark:bg-gray-700 shadow-sm border border-slate-200 dark:border-gray-600 rounded-xl text-indigo-600 dark:text-indigo-400">
                    <CalendarIcon className="w-8 h-8"/>
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white">Registro de Asistencia</h2>
                    <div className="flex items-center gap-2 mt-1 text-slate-500 dark:text-gray-400 text-sm">
                         <span className="font-medium bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-md">{worker.rut}</span>
                         <span className="flex items-center gap-1"><BuildingIcon className="w-3 h-3"/> {worker.section}</span>
                    </div>
                    <p className="text-2xl font-bold text-indigo-900 dark:text-indigo-100 mt-1">{worker.name}</p>
                </div>
            </div>
       </div>
       
      <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
        {renderHeader()}
        {renderDaysOfWeek()}
        <div className="grid grid-cols-7 gap-2">
            {renderCells()}
        </div>
      </div>
    </div>
  );
};

export default AttendanceCalendar;
