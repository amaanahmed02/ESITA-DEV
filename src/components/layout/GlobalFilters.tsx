
'use client';

import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';

export default function GlobalFilters() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }
  
  return (
    <div className="flex items-center gap-4">
        <Select defaultValue={user.academicYear}>
            <SelectTrigger className="w-auto min-w-[120px] bg-background border-border"><SelectValue /></SelectTrigger>
            <SelectContent>
                <SelectItem value="2024-2025">2024-2025</SelectItem>
                <SelectItem value="2025-2026">2025-2026</SelectItem>
            </SelectContent>
        </Select>
        <Select defaultValue={user.semesterType}>
            <SelectTrigger className="w-auto min-w-[120px] bg-background border-border"><SelectValue /></SelectTrigger>
            <SelectContent>
                <SelectItem value="Odd">Odd Sem</SelectItem>
                <SelectItem value="Even">Even Sem</SelectItem>
            </SelectContent>
        </Select>
        <Select defaultValue={user.semester}>
            <SelectTrigger className="w-auto min-w-[120px] bg-background border-border"><SelectValue /></SelectTrigger>
            <SelectContent>
                <SelectItem value="5">Semester 5</SelectItem>
                <SelectItem value="6">Semester 6</SelectItem>
            </SelectContent>
        </Select>
    </div>
  );
}
