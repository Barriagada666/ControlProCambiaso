
export enum AttendanceStatus {
  Presente = 'Presente',
  PresenteConPermiso = 'Presente con permiso',
  AusenteConAviso = 'Ausente con aviso',
  AusenteSinAviso = 'Ausente sin aviso',
  Licencia = 'Licencia',
  Vacaciones = 'Vacaciones',
  PermisoEspecial = 'Permiso especial',
}

export enum UserRole {
  ADMIN = 'ADMIN',
  SUPERVISOR = 'SUPERVISOR',
}

export interface Worker {
  id: string;
  rut: string;
  name: string;
  section: string;
  jobTitle?: string;
  hireDate?: string;
  photo?: string; // Base64 string
  active: boolean; // Soft delete
}

export interface AttendanceRecord {
  [date: string]: AttendanceStatus;
}

export interface ObservationRecord {
  [date: string]: string;
}

export interface AttendanceData {
  [workerId: string]: AttendanceRecord;
}

export interface ObservationData {
  [workerId: string]: ObservationRecord;
}

export interface SystemAlert {
  id: string;
  type: 'warning' | 'info' | 'danger' | 'success';
  title: string;
  message: string;
  date: string;
  workerId?: string;
  read?: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: number;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'RESTORE' | 'ATTENDANCE' | 'IMPORT';
  details: string;
  userRole: UserRole;
}

export type ViewState = 'dashboard' | 'workers' | 'attendance' | 'history';
