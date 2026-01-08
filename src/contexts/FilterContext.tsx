

'use client';

import React, { createContext, useContext, useState, ReactNode, useMemo, useCallback, useEffect } from 'react';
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
  const [institution, setInstitutionState] = useState('');

  useEffect(() => {
    // When user logs in, initialize filters from their profile
    if (user) {
      setAcademicYearState(user.academicYear || '');
      setSessionState(user.session || '');
      setSemesterState(user.semester || '');
      if (user.role === 'Faculty' || user.role === 'Student') {
        setInstitutionState(user.institution || '');
      } else {
        // Admin might not have an institution, or we can clear it
        setInstitutionState('');
      }
    }
  }, [user]);


  const setAcademicYear = useCallback((year: string) => {
    setAcademicYearState(year);
    // Reset dependent filters
    setSessionState('');
    setSemesterState('');
    if (role === 'Admin') setInstitutionState('');
  }, [role]);

  const setSession = useCallback((sessionValue: SessionType) => {
    setSessionState(sessionValue);
    // Reset dependent filter
    setSemesterState('');
  }, []);

  const setSemester = useCallback((semesterValue: string) => {
    setSemesterState(semesterValue);
  }, []);
  
  const setInstitution = useCallback((inst: string) => {
    if (role === 'Admin') {
      setInstitutionState(inst);
    }
  }, [role]);


  const filtersSet = useMemo(() => {
    if (role === 'Admin') {
      return !!academicYear && !!session && !!semester && !!institution;
    }
    // For Faculty/Student, institution comes from their user profile and is set in context state
    return !!academicYear && !!session && !!semester && !!institution;
  }, [academicYear, session, semester, institution, role]);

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
  }), [academicYear, session, semester, institution, setAcademicYear, setSession, setSemester, setInstitution, filtersSet]);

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
