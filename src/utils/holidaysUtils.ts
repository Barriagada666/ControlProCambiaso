/**
 * Algoritmo para calcular feriados chilenos 1900-2050
 * Incluye cálculo de Semana Santa (Computus) y reglas civiles (Ley 19.973, etc.)
 */

/**
 * Calcula la fecha del Domingo de Resurrección (Pascua) 
 * usando el algoritmo de Meeus/Jones/Butcher
 */
const getEasterSunday = (year: number): Date => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
};

export const getChileanHolidays = (year: number): string[] => {
  if (year < 1900 || year > 2050) return [];

  const holidays: string[] = [];
  const addDate = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    holidays.push(`${y}-${m}-${d}`);
  };

  // --- Feriados Fijos ---
  addDate(new Date(year, 0, 1));   // Año Nuevo
  addDate(new Date(year, 4, 1));   // Día del Trabajo
  addDate(new Date(year, 4, 21));  // Glorias Navales
  addDate(new Date(year, 5, 29));  // San Pedro y San Pablo
  addDate(new Date(year, 6, 16));  // Virgen del Carmen
  addDate(new Date(year, 7, 15));  // Asunción de la Virgen
  addDate(new Date(year, 8, 18));  // Independencia Nacional
  addDate(new Date(year, 8, 19));  // Glorias del Ejército
  addDate(new Date(year, 9, 12));  // Encuentro de Dos Mundos
  addDate(new Date(year, 9, 31));  // Iglesias Evangélicas
  addDate(new Date(year, 10, 1));  // Todos los Santos
  addDate(new Date(year, 11, 8));  // Inmaculada Concepción
  addDate(new Date(year, 11, 25)); // Navidad

  // --- Feriados Religiosos Móviles (Pascua) ---
  const easter = getEasterSunday(year);
  
  // Viernes Santo (-2 días)
  const goodFriday = new Date(easter);
  goodFriday.setDate(easter.getDate() - 2);
  addDate(goodFriday);

  // Sábado Santo (-1 día)
  const holySaturday = new Date(easter);
  holySaturday.setDate(easter.getDate() - 1);
  addDate(holySaturday);

  // --- Fiestas Patrias (Aguinaldo XL / Sandwiches por Ley) ---
  const sep18 = new Date(year, 8, 18);
  const day18 = sep18.getDay(); // 0 dom, 1 lun, ...

  // Si 18 es Miércoles (3), Jueves 19 es feriado, Viernes 20 es feriado adicional
  if (day18 === 3) addDate(new Date(year, 8, 20));
  
  // Si 18 es Martes (2), Lunes 17 es feriado
  if (day18 === 2) addDate(new Date(year, 8, 17));

  return holidays;
};

export const isDateHoliday = (dateKey: string): boolean => {
  const [y] = dateKey.split('-');
  const year = parseInt(y);
  if (isNaN(year)) return false;
  const holidays = getChileanHolidays(year);
  return holidays.includes(dateKey);
};