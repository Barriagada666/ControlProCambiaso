
export enum AttendanceStatus {
  Presente = 'Presente',
  PresenteConPermiso = 'Presente con permiso',
  AusenteConAviso = 'Ausente con aviso',
  AusenteSinAviso = 'Ausente sin aviso',
  Licencia = 'Licencia',
  Vacaciones = 'Vacaciones',
  PermisoEspecial = 'Permiso especial',
}

export interface Worker {
  id: string;
  rut: string;
  name: string;
  section: string;
  // Nuevos campos
  jobTitle?: string;
  hireDate?: string;
  photo?: string; // Base64 string
}

export interface AttendanceRecord {
  [date: string]: AttendanceStatus;
}

export interface AttendanceData {
  [workerId: string]: AttendanceRecord;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  SUPERVISOR = 'SUPERVISOR',
}
