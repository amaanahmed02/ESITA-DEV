
'use client';

import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { Label } from '@/components/ui/label';

export default function GlobalFilters() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }
  
  return (
    <div className="flex flex-col sm:flex-row items-end gap-2 sm:gap-4 w-full sm:w-auto">
        <div className="grid w-full sm:w-auto items-center gap-1.5">
            <Label htmlFor="session-filter" className="text-xs">Session</Label>
            <Select defaultValue={user.academicYear}>
                <SelectTrigger id="session-filter" className="w-full sm:w-auto min-w-[120px] bg-background border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="2024-2025">2024-2025</SelectItem>
                    <SelectItem value="2025-2026">2025-2026</SelectItem>
                </SelectContent>
            </Select>
        </div>
        <div className="grid w-full sm:w-auto items-center gap-1.5">
            <Label htmlFor="semester-type-filter" className="text-xs">Semester</Label>
            <Select defaultValue={user.semesterType}>
                <SelectTrigger id="semester-type-filter" className="w-full sm:w-auto min-w-[120px] bg-background border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="Odd">Odd Sem</SelectItem>
                    <SelectItem value="Even">Even Sem</SelectItem>
                </SelectContent>
            </Select>
        </div>
        <div className="grid w-full sm:w-auto items-center gap-1.5">
            <Label htmlFor="semester-number-filter" className="text-xs">Semester number</Label>
            <Select defaultValue={user.semester}>
                <SelectTrigger id="semester-number-filter" className="w-full sm:w-auto min-w-[120px] bg-background border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="5">Semester 5</SelectItem>
                    <SelectItem value="6">Semester 6</SelectItem>
                </SelectContent>
            </Select>
        </div>
    </div>
  );
}
