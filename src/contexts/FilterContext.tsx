
'use client';

import React, { createContext, useContext, useState, ReactNode, useMemo } from 'react';

type SessionType = 'Odd' | 'Even' | '';

interface FilterContextType {
  academicYear: string;
  setAcademicYear: (year: string) => void;
  session: SessionType;
  setSession: (session: SessionType) => void;
  semester: string;
  setSemester: (semester: string) => void;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider = ({ children }: { children: ReactNode }) => {
  const [academicYear, setAcademicYear] = useState('');
  const [session, setSession] = useState<SessionType>('');
  const [semester, setSemester] = useState('');

  const filterContextValue = useMemo(() => ({
    academicYear,
    setAcademicYear,
    session,
    setSession,
    semester,
    setSemester,
  }), [academicYear, session, semester]);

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
