
import { isDateHoliday as isHolidayCheck } from './holidaysUtils';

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
  return isHolidayCheck(dateKey);
};

export const isWorkDay = (date: Date): boolean => {
    const key = formatDateKey(date);
    return !isWeekend(date) && !isHoliday(key);
};

export const validateYearRange = (date: Date): boolean => {
    const year = date.getFullYear();
    return year >= 1900 && year <= 2050;
};

export const getEffectiveWorkDaysInMonth = (year: number, month: number): number => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let workDays = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    if (isWorkDay(date)) workDays++;
  }
  return workDays;
};

export const getLast7Days = (): Date[] => {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
};
