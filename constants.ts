
import { AttendanceStatus } from './types';

// Business Logic Categories
export enum AttendanceCategory {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  JUSTIFIED = 'JUSTIFIED',
}

// Standard Sections
export const INITIAL_SECTIONS = ['Sellado', 'Extrusión', 'Alusa', 'Recuperado', 'Mantenimiento', 'Bodega'];

export const STATUS_DETAILS: { 
  [key in AttendanceStatus]: { 
    label: string; 
    color: string; 
    textColor: string; 
    borderColor: string;
    iconColor: string;
    category: AttendanceCategory;
  } 
} = {
  [AttendanceStatus.Presente]: { 
    label: 'Presente', 
    color: 'bg-emerald-100 dark:bg-emerald-900/30', 
    textColor: 'text-emerald-800 dark:text-emerald-300', 
    borderColor: 'border-emerald-200 dark:border-emerald-800',
    iconColor: 'text-emerald-600',
    category: AttendanceCategory.PRESENT
  },
  [AttendanceStatus.PresenteConPermiso]: { 
    label: 'Presente (Permiso)', 
    color: 'bg-sky-100 dark:bg-sky-900/30', 
    textColor: 'text-sky-800 dark:text-sky-300', 
    borderColor: 'border-sky-200 dark:border-sky-800',
    iconColor: 'text-sky-600',
    category: AttendanceCategory.PRESENT
  },
  [AttendanceStatus.AusenteConAviso]: { 
    label: 'Ausente (Aviso)', 
    color: 'bg-amber-100 dark:bg-amber-900/30', 
    textColor: 'text-amber-800 dark:text-amber-300', 
    borderColor: 'border-amber-200 dark:border-amber-800',
    iconColor: 'text-amber-600',
    category: AttendanceCategory.ABSENT
  },
  [AttendanceStatus.AusenteSinAviso]: { 
    label: 'Ausente (Sin Aviso)', 
    color: 'bg-red-100 dark:bg-red-900/30', 
    textColor: 'text-red-900 dark:text-red-300', 
    borderColor: 'border-red-200 dark:border-red-800',
    iconColor: 'text-red-600',
    category: AttendanceCategory.ABSENT
  },
  [AttendanceStatus.Licencia]: { 
    label: 'Licencia Médica', 
    color: 'bg-purple-100 dark:bg-purple-900/30', 
    textColor: 'text-purple-800 dark:text-purple-300', 
    borderColor: 'border-purple-200 dark:border-purple-800',
    iconColor: 'text-purple-600',
    category: AttendanceCategory.JUSTIFIED
  },
  [AttendanceStatus.Vacaciones]: { 
    label: 'Vacaciones', 
    color: 'bg-blue-100 dark:bg-blue-900/30', 
    textColor: 'text-blue-800 dark:text-blue-300', 
    borderColor: 'border-blue-200 dark:border-blue-800',
    iconColor: 'text-blue-600',
    category: AttendanceCategory.JUSTIFIED
  },
  [AttendanceStatus.PermisoEspecial]: { 
    label: 'Permiso Especial', 
    color: 'bg-pink-100 dark:bg-pink-900/30', 
    textColor: 'text-pink-800 dark:text-pink-300', 
    borderColor: 'border-pink-200 dark:border-pink-800',
    iconColor: 'text-pink-600',
    category: AttendanceCategory.JUSTIFIED
  },
};

export const STATUS_OPTIONS = Object.keys(AttendanceStatus) as AttendanceStatus[];

// Date Utility: Returns YYYY-MM-DD to avoid timezone issues
export const formatDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getStatusCategory = (status: AttendanceStatus): AttendanceCategory | null => {
  return STATUS_DETAILS[status]?.category || null;
};
