
"use client";

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlusCircle, Search, Upload, Trash2, ExternalLink, Edit3, Users } from 'lucide-react';
import Link from 'next/link';
import { getMockStudents, removeMockStudent, addMockStudents, addMockStudent } from '@/data/mock';
import type { Student } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const AddStudentForm = React.memo(({ onAddStudent, open, setOpen }: { onAddStudent: (student: Omit<Student, 'id' | 'facultyId'>) => void, open: boolean, setOpen: (open: boolean) => void }) => {
  const [name, setName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !rollNo) {
      toast({ title: "Error", description: "Name and Roll No. are required.", variant: "destructive" });
      return;
    }
    onAddStudent({ name, rollNo });
    setName('');
    setRollNo('');
    setOpen(false);
    toast({ title: "Success", description: "Student added successfully." });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Student</DialogTitle>
          <DialogDescription>Enter the details for the new student.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div>
            <Label htmlFor="rollNo">Roll Number</Label>
            <Input id="rollNo" value={rollNo} onChange={(e) => setRollNo(e.target.value)} placeholder="e.g., CS101" />
          </div>
          <div>
            <Label htmlFor="name">Student Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., John Doe" />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit">Add Student</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
});
AddStudentForm.displayName = 'AddStudentForm';


const EditStudentForm = React.memo(({ student, onEditStudent, open, setOpen }: { student: Student, onEditStudent: (studentId: string, updatedData: Omit<Student, 'id' | 'facultyId'>) => void, open: boolean, setOpen: (open: boolean) => void }) => {
  const [name, setName] = useState(student.name);
  const [rollNo, setRollNo] = useState(student.rollNo);
  const { toast } = useToast();

  useEffect(() => {
    setName(student.name);
    setRollNo(student.rollNo);
  }, [student]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !rollNo) {
      toast({ title: "Error", description: "Name and Roll No. are required.", variant: "destructive" });
      return;
    }
    onEditStudent(student.id, { name, rollNo });
    setOpen(false);
    toast({ title: "Success", description: "Student updated successfully." });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Student</DialogTitle>
          <DialogDescription>Update the details for the selected student.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div>
            <Label htmlFor="editRollNo">Roll Number</Label>
            <Input id="editRollNo" value={rollNo} onChange={(e) => setRollNo(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="editName">Student Name</Label>
            <Input id="editName" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
});
EditStudentForm.displayName = 'EditStudentForm';


export default function StudentListPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddStudentDialogOpen, setIsAddStudentDialogOpen] = useState(false);
  const [studentToRemove, setStudentToRemove] = useState<Student | null>(null);
  const [studentToEdit, setStudentToEdit] = useState<Student | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { user, role } = useAuth();
  const router = useRouter();
  
  useEffect(() => {
    if (role && role !== 'Admin' && role !== 'Faculty') {
      router.replace('/dashboard');
    }
  }, [role, router]);

  useEffect(() => {
    if (user) {
        setStudents(getMockStudents(user.id));
    }
  }, [user]);

  if (role !== 'Admin' && role !== 'Faculty') {
    return <div className="p-4">Access Denied. You must be an Admin or Faculty to view this page.</div>;
  }
  if (!user) return null;

  const handleAddStudent = (newStudentData: Omit<Student, 'id' | 'facultyId'>) => {
    addMockStudent(newStudentData, user.id);
    setStudents(getMockStudents(user.id));
  };
  
  const handleEditStudent = (studentId: string, updatedData: Omit<Student, 'id' | 'facultyId'>) => {
    const student = getMockStudents(user.id).find(s => s.id === studentId);
    if(student){
        Object.assign(student, updatedData);
    }
    setStudents(getMockStudents(user.id));
    setStudentToEdit(null);
  };

  const handleRemoveStudent = (studentId: string) => {
    removeMockStudent(studentId, user.id);
    setStudents(getMockStudents(user.id));
    setStudentToRemove(null); // Close confirmation dialog
    toast({ title: "Success", description: "Student removed successfully." });
  };

  const filteredStudents = useMemo(() => {
    return students.filter(student =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.rollNo.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [students, searchTerm]);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      toast({ title: "No file selected", variant: "destructive" });
      return;
    }

    if (!file.name.endsWith('.csv') && !file.name.endsWith('.xlsx')) {
        toast({ title: "Invalid File Type", description: "Please upload a .csv or .xlsx file.", variant: "destructive" });
        return;
    }
    
    const processData = (data: any[]) => {
        if (!data || data.length === 0) {
            toast({ title: "Empty File", description: "The selected file is empty or could not be read.", variant: "destructive" });
            return;
        }

        const headers = Object.keys(data[0]);

        const nameHeader = headers.find(h => h.toLowerCase().trim() === 'name');
        const rollNoHeader = headers.find(h => h.toLowerCase().trim().replace(/\s+/g, '') === 'rollno');

        if (!nameHeader || !rollNoHeader) {
          const missing = [];
          if (!nameHeader) missing.push("'name'");
          if (!rollNoHeader) missing.push("'rollNo' or 'Roll No'");
          toast({
            title: "Invalid File Format",
            description: `Missing required columns: ${missing.join(' and ')}. Please check your file headers.`,
            variant: "destructive",
          });
          return;
        }

        const newStudents: Omit<Student, 'id' | 'facultyId'>[] = data.map((row: any) => ({
          name: row[nameHeader]?.toString().trim() || '',
          rollNo: row[rollNoHeader]?.toString().trim() || '',
        })).filter(student => student.name && student.rollNo);

        if (newStudents.length === 0) {
            toast({ title: "No Valid Data", description: "No valid student data found in the file.", variant: "destructive" });
            return;
        }

        const addedCount = addMockStudents(newStudents, user.id);
        
        if (addedCount === 0) {
            toast({ title: "No New Students Added", description: "All students from the file already exist in your list." });
            return;
        }
        
        setStudents(getMockStudents(user.id)); 
        toast({
          title: "Import Successful",
          description: `${addedCount} new student(s) have been added to your list.`,
        });
    };

    if (file.name.endsWith('.csv')) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          processData(results.data as any[]);
        },
        error: (error) => {
          toast({
            title: "CSV Parsing Error",
            description: error.message,
            variant: "destructive",
          });
        },
      });
    } else { // .xlsx
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          if (!sheetName) {
            throw new Error("No sheets found in the workbook.");
          }
          const worksheet = workbook.Sheets[sheetName];
          const json = XLSX.utils.sheet_to_json(worksheet);
          processData(json);
        } catch (error) {
           toast({
            title: "XLSX Parsing Error",
            description: (error as Error).message || "Could not read the XLSX file.",
            variant: "destructive",
          });
        }
      };
      reader.onerror = () => {
         toast({
          title: "File Read Error",
          description: "Could not read the selected file.",
          variant: "destructive",
        });
      };
      reader.readAsArrayBuffer(file);
    }
    
    if (event.target) {
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
        <div className="flex justify-end items-center gap-2">
            <Select defaultValue={user.academicYear}>
                <SelectTrigger className="w-auto min-w-[120px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="2024-2025">2024-2025</SelectItem>
                    <SelectItem value="2025-2026">2025-2026</SelectItem>
                </SelectContent>
            </Select>
            <Select defaultValue={user.semesterType}>
                <SelectTrigger className="w-auto min-w-[120px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="Odd">Odd Sem</SelectItem>
                    <SelectItem value="Even">Even Sem</SelectItem>
                </SelectContent>
            </Select>
            <Select defaultValue={user.semester}>
                <SelectTrigger className="w-auto min-w-[120px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="5">Semester 5</SelectItem>
                    <SelectItem value="6">Semester 6</SelectItem>
                </SelectContent>
            </Select>
        </div>

      <Card className="shadow-xl bg-accent/50">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className='flex-1'>
                <h2 className="text-2xl font-bold text-accent-foreground">Student List Management</h2>
                <p className="text-accent-foreground/80">Manage your student records, import data, and view profiles.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto mt-4 md:mt-0">
                <Button onClick={handleImportClick} variant="outline" className="w-full sm:w-auto bg-card">
                  <Upload className="mr-2 h-4 w-4" /> Import
                </Button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept=".csv,.xlsx"
                  className="hidden"
                />
                <Button onClick={() => setIsAddStudentDialogOpen(true)} className="w-full sm:w-auto">
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Student
                </Button>
              </div>
          </div>
          <div className="relative w-full max-w-md mt-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search by Roll No. or Name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-card"
              />
            </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-0">
            <div className="overflow-x-auto rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px] text-center">Sl. No.</TableHead>
                    <TableHead>Roll No.</TableHead>
                    <TableHead>Student Name</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((student, index) => (
                      <TableRow key={student.id}>
                        <TableCell className="text-center">{index + 1}</TableCell>
                        <TableCell>{student.rollNo}</TableCell>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell className="text-right space-x-1 sm:space-x-2">
                          <Button variant="ghost" size="icon" asChild title="View Profile">
                             <Link href={`/dashboard/students/${student.id}`}>
                              <ExternalLink className="h-4 w-4" />
                            </Link>
                          </Button>
                           <Button variant="ghost" size="icon" title="Edit Student" onClick={() => setStudentToEdit(student)}>
                              <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setStudentToRemove(student)} title="Remove Student">
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center h-24">
                        No students found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
        </CardContent>
      </Card>

      <AddStudentForm open={isAddStudentDialogOpen} setOpen={setIsAddStudentDialogOpen} onAddStudent={handleAddStudent} />

      {studentToEdit && (
        <EditStudentForm
            student={studentToEdit}
            onEditStudent={handleEditStudent}
            open={!!studentToEdit}
            setOpen={() => setStudentToEdit(null)}
        />
      )}
      
      {studentToRemove && (
        <Dialog open={!!studentToRemove} onOpenChange={() => setStudentToRemove(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Removal</DialogTitle>
              <DialogDescription>
                Are you sure you want to remove {studentToRemove.name} (Roll No: {studentToRemove.rollNo})? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setStudentToRemove(null)}>Cancel</Button>
              <Button variant="destructive" onClick={() => handleRemoveStudent(studentToRemove.id)}>Remove</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );

    