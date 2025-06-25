
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation"; // Though router is handled by AuthContext
import React, { useState, FormEvent, useEffect } from "react";
import { Loader2, UserPlus } from "lucide-react";
import type { User, UserRole } from "@/types";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const academicYearFormatRegex = /^\d{4}-\d{4}$/;

// Matches the UserData type expected by AuthContext's signup
type SignupFormData = Omit<User, 'id' | 'email' | 'name'> & { name: string; email: string; password?: string; confirmPassword?: string };


export default function SignupPage() {
  const [formData, setFormData] = useState<SignupFormData>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "Student",
    institution: "",
    department: "",
    academicYear: "",
    rawSemesterType: "Odd",
    semester: "1",
  });
  const [semesterOptions, setSemesterOptions] = useState<string[]>(['1', '3', '5', '7', '9']);

  const { signup, isLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (formData.rawSemesterType === 'Odd') {
      setSemesterOptions(['1', '3', '5', '7', '9']);
      if (!['1', '3', '5', '7', '9'].includes(formData.semester ?? '')) setFormData(prev => ({...prev, semester: '1'}));
    } else {
      setSemesterOptions(['2', '4', '6', '8', '10']);
      if (!['2', '4', '6', '8', '10'].includes(formData.semester ?? '')) setFormData(prev => ({...prev, semester: '2'}));
    }
  }, [formData.rawSemesterType, formData.semester]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSelectChange = (name: keyof SignupFormData) => (value: string) => {
    setFormData({ ...formData, [name]: value });
  };
  
  const handleRadioChange = (name: keyof SignupFormData) => (value: string) => {
     setFormData({ ...formData, [name]: value as UserRole | 'Odd' | 'Even' });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast({ title: "Signup Error", description: "Passwords do not match.", variant: "destructive" });
      return;
    }
    if (formData.academicYear && !academicYearFormatRegex.test(formData.academicYear)) {
       toast({ title: "Signup Error", description: "Academic Year must be in YYYY-YYYY format.", variant: "destructive" });
      return;
    }
    if (!formData.password || formData.password.length < 6) {
      toast({ title: "Signup Error", description: "Password must be at least 6 characters.", variant: "destructive" });
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { confirmPassword, rawSemesterType, ...userDataToSend } = formData;
      // AuthContext signup now expects name, email, password, and other user fields directly
      await signup(userDataToSend);
      // router.push will be handled by AuthContext or successful signup above
    } catch (error) {
       toast({ title: "Signup Failed", description: (error as Error).message || "An unexpected error occurred.", variant: "destructive" });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className={cn(
          "w-full max-w-lg shadow-xl transition-all duration-500 ease-in-out",
          isLoading ? "scale-[1.02] opacity-80" : "scale-100 opacity-100"
        )}>
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-headline text-primary">Create Account</CardTitle>
          <CardDescription>Join AcademiaPro to manage your academic projects.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={formData.email} onChange={handleChange} required />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={formData.password || ''} onChange={handleChange} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input id="confirmPassword" type="password" value={formData.confirmPassword || ''} onChange={handleChange} required />
              </div>
            </div>
            
            <div className="space-y-1">
              <Label>Register as:</Label>
              <RadioGroup
                value={formData.role}
                onValueChange={handleRadioChange('role')}
                className="flex space-x-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Student" id="role-student" />
                  <Label htmlFor="role-student">Student</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Admin" id="role-admin" />
                  <Label htmlFor="role-admin">Admin/Faculty</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="institution">Institution</Label>
                <Input id="institution" value={formData.institution || ''} onChange={handleChange} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="department">Department</Label>
                <Input id="department" value={formData.department || ''} onChange={handleChange} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <Label htmlFor="academicYear">Academic Year (YYYY-YYYY)</Label>
                <Input id="academicYear" placeholder="2023-2024" value={formData.academicYear || ''} onChange={handleChange} />
              </div>
              <div className="space-y-1">
                <Label>Semester Type</Label>
                 <RadioGroup
                    value={formData.rawSemesterType}
                    onValueChange={handleRadioChange('rawSemesterType')}
                    className="flex space-x-4 pt-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Odd" id="semester-odd" />
                      <Label htmlFor="semester-odd">Odd</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Even" id="semester-even" />
                      <Label htmlFor="semester-even">Even</Label>
                    </div>
                  </RadioGroup>
              </div>
              <div className="space-y-1">
                <Label htmlFor="semester">Semester Number</Label>
                <Select value={formData.semester} onValueChange={handleSelectChange('semester')}>
                  <SelectTrigger id="semester">
                    <SelectValue placeholder="Select semester" />
                  </SelectTrigger>
                  <SelectContent>
                    {semesterOptions.map(opt => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
              Sign Up
            </Button>
          </form>
        </CardContent>
        <CardFooter className="text-center">
          <p className="text-sm">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Log in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
