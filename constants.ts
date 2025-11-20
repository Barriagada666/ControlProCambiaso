
import { AttendanceStatus } from './types';

// Categorías para lógica de negocio y estadísticas
export enum AttendanceCategory {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  JUSTIFIED = 'JUSTIFIED',
}

export const STATUS_DETAILS: { 
  [key in AttendanceStatus]: { 
    label: string; 
    color: string; 
    textColor: string; 
    borderColor: string;
    category: AttendanceCategory;
  } 
} = {
  [AttendanceStatus.Presente]: { 
    label: 'Presente', 
    color: 'bg-emerald-100 dark:bg-emerald-900/30', 
    textColor: 'text-emerald-800 dark:text-emerald-300', 
    borderColor: 'border-emerald-200 dark:border-emerald-800',
    category: AttendanceCategory.PRESENT
  },
  [AttendanceStatus.PresenteConPermiso]: { 
    label: 'Presente con permiso', 
    color: 'bg-sky-100 dark:bg-sky-900/30', 
    textColor: 'text-sky-800 dark:text-sky-300', 
    borderColor: 'border-sky-200 dark:border-sky-800',
    category: AttendanceCategory.PRESENT
  },
  [AttendanceStatus.AusenteConAviso]: { 
    label: 'Ausente con aviso', 
    color: 'bg-amber-100 dark:bg-amber-900/30', 
    textColor: 'text-amber-800 dark:text-amber-300', 
    borderColor: 'border-amber-200 dark:border-amber-800',
    category: AttendanceCategory.ABSENT
  },
  [AttendanceStatus.AusenteSinAviso]: { 
    label: 'Ausente sin aviso', 
    color: 'bg-red-100 dark:bg-red-900/30', 
    textColor: 'text-red-900 dark:text-red-300', 
    borderColor: 'border-red-200 dark:border-red-800',
    category: AttendanceCategory.ABSENT
  },
  [AttendanceStatus.Licencia]: { 
    label: 'Licencia', 
    color: 'bg-purple-100 dark:bg-purple-900/30', 
    textColor: 'text-purple-800 dark:text-purple-300', 
    borderColor: 'border-purple-200 dark:border-purple-800',
    category: AttendanceCategory.JUSTIFIED
  },
  [AttendanceStatus.Vacaciones]: { 
    label: 'Vacaciones', 
    color: 'bg-blue-100 dark:bg-blue-900/30', 
    textColor: 'text-blue-800 dark:text-blue-300', 
    borderColor: 'border-blue-200 dark:border-blue-800',
    category: AttendanceCategory.JUSTIFIED
  },
  [AttendanceStatus.PermisoEspecial]: { 
    label: 'Permiso especial', 
    color: 'bg-pink-100 dark:bg-pink-900/30', 
    textColor: 'text-pink-800 dark:text-pink-300', 
    borderColor: 'border-pink-200 dark:border-pink-800',
    category: AttendanceCategory.JUSTIFIED
  },
};

export const STATUS_OPTIONS = Object.keys(AttendanceStatus) as AttendanceStatus[];

// Utility para formatear fechas consistentemente YYYY-MM-DD sin problemas de zona horaria
export const formatDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper para obtener la categoría de un estado
export const getStatusCategory = (status: AttendanceStatus): AttendanceCategory | null => {
  return STATUS_DETAILS[status]?.category || null;
};
