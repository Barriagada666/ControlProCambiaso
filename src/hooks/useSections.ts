
import { useState, useEffect, useCallback } from 'react';
import { APP_CONFIG } from '../config/appConfig';

const STORAGE_KEY = 'asistenciapro_sections';

export const useSections = () => {
  // Inicializar estado desde LocalStorage o usar defaults
  const [sections, setSections] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : APP_CONFIG.defaultSections;
    } catch (error) {
      console.error("Error loading sections from storage", error);
      return APP_CONFIG.defaultSections;
    }
  });

  // Persistir cambios
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sections));
    } catch (error) {
      console.error("Error saving sections to storage", error);
    }
  }, [sections]);

  const addSection = useCallback((newSection: string) => {
    const trimmed = newSection.trim();
    if (trimmed && !sections.includes(trimmed)) {
      setSections(prev => [...prev, trimmed]);
      return true;
    }
    return false;
  }, [sections]);

  const removeSection = useCallback((sectionToRemove: string) => {
    setSections(prev => prev.filter(s => s !== sectionToRemove));
  }, []);

  const resetSections = useCallback(() => {
    setSections(APP_CONFIG.defaultSections);
  }, []);

  return {
    sections,
    addSection,
    removeSection,
    resetSections
  };
};
