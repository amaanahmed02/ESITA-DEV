
'use client';

import React, { useMemo } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useFilters } from '@/contexts/FilterContext';

export default function GlobalFilters() {
  const {
    academicYear,
    setAcademicYear,
    session,
    setSession,
    semester,
    setSemester,
  } = useFilters();

  const semesterNumberOptions = useMemo(() => {
    if (session === 'Odd') {
      return ['1', '3', '5', '7', '9'];
    }
    if (session === 'Even') {
      return ['2', '4', '6', '8', '10'];
    }
    return ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
  }, [session]);

  const handleSessionChange = (value: 'Odd' | 'Even' | '') => {
    setSession(value);
    // Reset semester number if it's not valid for the new type
    const validOptions = value === 'Odd' ? ['1','3','5','7','9'] : (value === 'Even' ? ['2','4','6','8','10'] : []);
    if (value !== '' && !validOptions.includes(semester)) {
      setSemester('');
    }
  };
  
  return (
    <div className="flex flex-col sm:flex-row items-end gap-2 sm:gap-4 w-full sm:w-auto">
        <div className="w-full sm:w-auto space-y-1.5">
            <Label htmlFor="session-filter" className="text-xs px-1">Academic Year</Label>
            <Select value={academicYear} onValueChange={setAcademicYear}>
                <SelectTrigger id="session-filter" className="w-full sm:w-auto min-w-[120px] bg-background border-border"><SelectValue placeholder="Select..."/></SelectTrigger>
                <SelectContent>
                    <SelectItem value="2024-2025">2024-2025</SelectItem>
                    <SelectItem value="2025-2026">2025-2026</SelectItem>
                </SelectContent>
            </Select>
        </div>
        <div className="w-full sm:w-auto space-y-1.5">
            <Label htmlFor="semester-type-filter" className="text-xs px-1">Session</Label>
            <Select value={session} onValueChange={handleSessionChange}>
                <SelectTrigger id="semester-type-filter" className="w-full sm:w-auto min-w-[120px] bg-background border-border"><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="Odd">Odd</SelectItem>
                    <SelectItem value="Even">Even</SelectItem>
                </SelectContent>
            </Select>
        </div>
        <div className="w-full sm:w-auto space-y-1.5">
            <Label htmlFor="semester-number-filter" className="text-xs px-1">Semester</Label>
            <Select value={semester} onValueChange={setSemester} >
                <SelectTrigger id="semester-number-filter" className="w-full sm:w-auto min-w-[120px] bg-background border-border">
                    <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                    {semesterNumberOptions.map(option => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    </div>
  );
}
