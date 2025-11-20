
import { AttendanceStatus, AttendanceData, Worker } from '../types/domain';
import { STATUS_CONFIG } from '../config/appConfig';

// --- RUT UTILS (Chilean ID Validation) ---

/**
 * Valida un RUT Chileno.
 * @param rut Formato string (con o sin puntos/guión)
 * @returns boolean
 */
export const validateRut = (rut: string): boolean => {
  if (!/^[0-9]+-[0-9kK]{1}$/.test(rut)) return false;
  const [num, dv] = rut.split('-');
  return calculateDv(num) === dv.toLowerCase();
};

const calculateDv = (T: string): string => {
  let M = 0, S = 1;
  let numT = parseInt(T);
  for (; numT; numT = Math.floor(numT / 10)) S = (S + numT % 10 * (9 - M++ % 6)) % 11;
  return S ? (S - 1).toString() : 'k';
};

/**
 * Formatea un RUT a XX.XXX.XXX-X
 */
export const formatRut = (rut: string): string => {
  const clean = rut.replace(/[^0-9kK]/g, '');
  if (clean.length < 2) return clean;
  const body = clean.slice(0, -1);
  const dv = clean.slice(-1);
  return `${body.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}-${dv}`;
};

// --- DATE UTILS ---

// Feriados Chile 2024 (Hardcoded for example purposes)
const CHILEAN_HOLIDAYS_2024 = [
  '2024-01-01', '2024-03-29', '2024-03-30', '2024-05-01', '2024-05-21',
  '2024-06-20', '2024-07-16', '2024-08-15', '2024-09-18', '2024-09-19',
  '2024-10-31', '2024-11-01', '2024-12-08', '2024-12-25'
];

export const formatDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const isWeekend = (date: Date): boolean => {
  const day = date.getDay();
  return day === 0 || day === 6;
};

export const isHoliday = (dateKey: string): boolean => {
  return CHILEAN_HOLIDAYS_2024.includes(dateKey);
};

// --- STATS UTILS ---

/**
 * Calcula KPIs de asistencia para un conjunto de trabajadores y una fecha específica.
 * Memoizado en el uso para rendimiento.
 */
export const calculateStats = (workers: Worker[], attendance: AttendanceData, dateKey: string, sectionFilter: string | null) => {
  const activeWorkers = workers.filter(w => w.active && (!sectionFilter || w.section === sectionFilter));
  
  const stats = {
    total: activeWorkers.length,
    present: 0,
    absent: 0,
    justified: 0,
    unmarked: 0,
    bySection: {} as Record<string, { present: number; total: number }>
  };

  activeWorkers.forEach(w => {
    // Init section bucket
    if (!stats.bySection[w.section]) stats.bySection[w.section] = { present: 0, total: 0 };
    stats.bySection[w.section].total++;

    const record = attendance[w.id]?.[dateKey];
    if (!record) {
      stats.unmarked++;
    } else {
      const category = STATUS_CONFIG[record.status].category;
      if (category === 'PRESENT') {
        stats.present++;
        stats.bySection[w.section].present++;
      } else if (category === 'ABSENT') stats.absent++;
      else if (category === 'JUSTIFIED') stats.justified++;
    }
  });

  return stats;
};
