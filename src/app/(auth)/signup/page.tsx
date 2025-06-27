
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import React, { useState, FormEvent } from "react";
import { Loader2, UserPlus } from "lucide-react";
import type { User, UserRole } from "@/types";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
    semester: "",
    semesterType: "Odd",
  });

  const { signup, isLoading } = useAuth();
  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };
  
  const handleRoleChange = (value: string) => {
     setFormData({ ...formData, role: value as UserRole });
  };
  
  const handleSelectChange = (id: keyof SignupFormData) => (value: string) => {
     setFormData({ ...formData, [id]: value });
  };


  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast({ title: "Signup Error", description: "Passwords do not match.", variant: "destructive" });
      return;
    }
    
    if (!formData.password || formData.password.length < 6) {
      toast({ title: "Signup Error", description: "Password must be at least 6 characters.", variant: "destructive" });
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { confirmPassword, ...userDataToSend } = formData;
      await signup(userDataToSend);
    } catch (error) {
       toast({ title: "Signup Failed", description: (error as Error).message || "An unexpected error occurred.", variant: "destructive" });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className={cn(
          "w-full max-w-2xl shadow-xl transition-all duration-300 ease-in-out",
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
            
            <div className="space-y-2">
              <Label>Register as:</Label>
              <RadioGroup
                value={formData.role}
                onValueChange={handleRoleChange}
                className="flex flex-wrap gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Student" id="role-student" />
                  <Label htmlFor="role-student">Student</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Admin" id="role-admin" />
                  <Label htmlFor="role-admin">Admin</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Faculty" id="role-faculty" />
                  <Label htmlFor="role-faculty">Faculty</Label>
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
                    <Label htmlFor="academicYear">Academic Year</Label>
                    <Input id="academicYear" value={formData.academicYear || ''} onChange={handleChange} placeholder="e.g., 2025-2026"/>
                </div>
                <div className="space-y-1">
                    <Label htmlFor="semesterType">Semester Type</Label>
                    <Select value={formData.semesterType} onValueChange={handleSelectChange('semesterType')}>
                        <SelectTrigger id="semesterType"><SelectValue/></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Odd">Odd</SelectItem>
                            <SelectItem value="Even">Even</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-1">
                    <Label htmlFor="semester">Semester Number</Label>
                    <Input id="semester" type="number" value={formData.semester || ''} onChange={handleChange} placeholder="e.g., 5"/>
                </div>
            </div>

            <Button type="submit" className="w-full !mt-6" disabled={isLoading}>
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
