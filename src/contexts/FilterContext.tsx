
'use client';

import React, { createContext, useContext, useState, ReactNode, useMemo, useCallback } from 'react';

type SessionType = 'Odd' | 'Even' | '';

interface FilterContextType {
  academicYear: string;
  setAcademicYear: (year: string) => void;
  session: SessionType;
  setSession: (session: SessionType) => void;
  semester: string;
  setSemester: (semester: string) => void;
  filtersSet: boolean; // True only when all filters have a value
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider = ({ children }: { children: ReactNode }) => {
  const [academicYear, setAcademicYearState] = useState('');
  const [session, setSessionState] = useState<SessionType>('');
  const [semester, setSemesterState] = useState('');

  const setAcademicYear = useCallback((year: string) => {
    setAcademicYearState(year);
    // Reset dependent filters
    setSessionState('');
    setSemesterState('');
  }, []);

  const setSession = useCallback((session: SessionType) => {
    setSessionState(session);
    // Reset dependent filter
    setSemesterState('');
  }, []);

  const setSemester = useCallback((semester: string) => {
    setSemesterState(semester);
  }, []);

  const filtersSet = useMemo(() => {
    return !!academicYear && !!session && !!semester;
  }, [academicYear, session, semester]);

  const filterContextValue = useMemo(() => ({
    academicYear,
    setAcademicYear,
    session,
    setSession,
    semester,
    setSemester,
    filtersSet,
  }), [academicYear, session, semester, setAcademicYear, setSession, setSemester, filtersSet]);

  return (
    <FilterContext.Provider value={filterContextValue}>
      {children}
    </FilterContext.Provider>
  );
};

export const useFilters = () => {
  const context = useContext(FilterContext);
  if (context === undefined) {
    throw new Error('useFilters must be used within a FilterProvider');
  }
  return context;
};
