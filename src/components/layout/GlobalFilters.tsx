
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { Label } from '@/components/ui/label';

export default function GlobalFilters() {
  const { user } = useAuth();
  
  const [session, setSession] = useState(user?.academicYear || '');
  const [semesterType, setSemesterType] = useState(user?.semesterType || '');
  const [semesterNumber, setSemesterNumber] = useState(user?.semester || '');

  useEffect(() => {
    if (user) {
      setSession(user.academicYear || '');
      setSemesterType(user.semesterType || '');
      setSemesterNumber(user.semester || '');
    }
  }, [user]);

  const semesterNumberOptions = useMemo(() => {
    if (semesterType === 'Odd') {
      return ['1', '3', '5', '7', '9'];
    }
    if (semesterType === 'Even') {
      return ['2', '4', '6', '8', '10'];
    }
    return ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
  }, [semesterType]);

  const handleSemesterTypeChange = (value: 'Odd' | 'Even' | '') => {
    setSemesterType(value as 'Odd' | 'Even');
    // Reset semester number if it's not valid for the new type
    const validOptions = value === 'Odd' ? ['1','3','5','7','9'] : ['2','4','6','8','10'];
    if (!validOptions.includes(semesterNumber)) {
      setSemesterNumber('');
    }
  };


  if (!user) {
    return null;
  }
  
  return (
    <div className="flex flex-col sm:flex-row items-end gap-2 sm:gap-4 w-full sm:w-auto">
        <div className="grid w-full sm:w-auto items-center gap-1.5">
            <Label htmlFor="session-filter" className="text-xs">Session</Label>
            <Select value={session} onValueChange={setSession}>
                <SelectTrigger id="session-filter" className="w-full sm:w-auto min-w-[120px] bg-background border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="2024-2025">2024-2025</SelectItem>
                    <SelectItem value="2025-2026">2025-2026</SelectItem>
                </SelectContent>
            </Select>
        </div>
        <div className="grid w-full sm:w-auto items-center gap-1.5">
            <Label htmlFor="semester-type-filter" className="text-xs">Semester</Label>
            <Select value={semesterType} onValueChange={(value: 'Odd' | 'Even' | '') => handleSemesterTypeChange(value)}>
                <SelectTrigger id="semester-type-filter" className="w-full sm:w-auto min-w-[120px] bg-background border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="Odd">Odd</SelectItem>
                    <SelectItem value="Even">Even</SelectItem>
                </SelectContent>
            </Select>
        </div>
        <div className="grid w-full sm:w-auto items-center gap-1.5">
            <Label htmlFor="semester-number-filter" className="text-xs">Semester number</Label>
            <Select value={semesterNumber} onValueChange={setSemesterNumber} >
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
