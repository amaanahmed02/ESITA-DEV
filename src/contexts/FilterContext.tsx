

'use client';

import React, { createContext, useContext, useState, ReactNode, useMemo, useCallback } from 'react';
import { useAuth } from './AuthContext';

type SessionType = 'Odd' | 'Even' | '';

interface FilterContextType {
  academicYear: string;
  setAcademicYear: (year: string) => void;
  session: SessionType;
  setSession: (session: SessionType) => void;
  semester: string;
  setSemester: (semester: string) => void;
  institution: string; // For Admin use
  setInstitution: (institution: string) => void; // For Admin use
  filtersSet: boolean; // True only when all filters have a value
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider = ({ children }: { children: ReactNode }) => {
  const { role, user } = useAuth();
  const [academicYear, setAcademicYearState] = useState('');
  const [session, setSessionState] = useState<SessionType>('');
  const [semester, setSemesterState] = useState('');
  const [institution, setInstitution] = useState('');

  const setAcademicYear = useCallback((year: string) => {
    setAcademicYearState(year);
    // Reset dependent filters
    setSessionState('');
    setSemesterState('');
    if (role === 'Admin') setInstitution('');
  }, [role]);

  const setSession = useCallback((sessionValue: SessionType) => {
    setSessionState(sessionValue);
    // Reset dependent filter
    setSemesterState('');
  }, []);

  const setSemester = useCallback((semesterValue: string) => {
    setSemesterState(semesterValue);
  }, []);

  const filtersSet = useMemo(() => {
    if (role === 'Admin') {
      return !!academicYear && !!session && !!semester && !!institution;
    }
    // For Faculty, institution comes from their user profile
    return !!academicYear && !!session && !!semester && !!user?.institution;
  }, [academicYear, session, semester, institution, role, user?.institution]);

  const filterContextValue = useMemo(() => ({
    academicYear,
    setAcademicYear,
    session,
    setSession,
    semester,
    setSemester,
    institution,
    setInstitution,
    filtersSet,
  }), [academicYear, session, semester, institution, setAcademicYear, setSession, setSemester, filtersSet]);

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
