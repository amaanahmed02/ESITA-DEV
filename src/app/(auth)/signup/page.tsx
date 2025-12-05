
'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import React, { useState, FormEvent, useMemo } from 'react';
import { Loader2, UserPlus, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [institution, setInstitution] = useState('');
  const [department, setDepartment] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [semesterType, setSemesterType] = useState<'Odd' | 'Even' | ''>('');
  const [semester, setSemester] = useState('');
  
  const { signup, isLoading } = useAuth();
  const { toast } = useToast();

  const semesterOptions = useMemo(() => {
    if (semesterType === 'Odd') {
      return ['1', '3', '5', '7', '9'];
    }
    if (semesterType === 'Even') {
      return ['2', '4', '6', '8', '10'];
    }
    return [];
  }, [semesterType]);

  const handleSemesterTypeChange = (value: 'Odd' | 'Even' | '') => {
    setSemesterType(value as 'Odd' | 'Even');
    setSemester(''); // Reset semester when type changes
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!name || !email || !password || !confirmPassword || !institution || !department || !academicYear || !semesterType || !semester) {
      toast({
        title: 'Signup Error',
        description: 'Please fill out all fields.',
        variant: 'destructive',
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: 'Signup Error',
        description: 'Passwords do not match.',
        variant: 'destructive',
      });
      return;
    }

    try {
      await signup({ 
          name, 
          email, 
          institution, 
          department,
          password,
          academicYear,
          semesterType,
          semester,
      });
    } catch (error) {
      toast({
        title: 'Signup Failed',
        description:
          (error as Error).message ||
          'An unexpected error occurred. Please try again.',
        variant: 'destructive',
      });
    }
  };
  
  const togglePasswordVisibility = () => setShowPassword(!showPassword);
  const toggleConfirmPasswordVisibility = () => setShowConfirmPassword(!showConfirmPassword);


  return (
      <Card
        className={cn(
          'w-full max-w-2xl shadow-xl transition-all duration-300 ease-in-out',
          isLoading ? 'scale-[1.02] opacity-80' : 'scale-100 opacity-100'
        )}
      >
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-headline text-primary">
            Create Account
          </CardTitle>
          <CardDescription>Join AcademiaPro</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
             <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pr-10"
                />
                 <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute inset-y-0 right-0 h-full px-3 text-muted-foreground hover:bg-transparent"
                    onClick={togglePasswordVisibility}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                    {showPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="pr-10"
                />
                 <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute inset-y-0 right-0 h-full px-3 text-muted-foreground hover:bg-transparent"
                    onClick={toggleConfirmPasswordVisibility}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                    {showConfirmPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="institution">Institution</Label>
              <Input
                id="institution"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
              />
            </div>
             <div className="space-y-2">
              <Label htmlFor="academicYear">Academic Year</Label>
              <Input
                id="academicYear"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                placeholder="e.g., 2024-2025"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="session">Session</Label>
              <Select onValueChange={(value: 'Odd' | 'Even') => handleSemesterTypeChange(value)} value={semesterType} required>
                <SelectTrigger id="session"><SelectValue placeholder="Select session type..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Odd">Odd</SelectItem>
                  <SelectItem value="Even">Even</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="semester">Semester</Label>
                 <Select onValueChange={setSemester} value={semester} disabled={!semesterType} required>
                    <SelectTrigger id="semester">
                        <SelectValue placeholder={semesterType ? "Select semester..." : "Select session first..."} />
                    </SelectTrigger>
                    <SelectContent>
                        {semesterOptions.map(option => (
                            <SelectItem key={option} value={option}>{option}</SelectItem>
                        ))}
                    </SelectContent>
                 </Select>
              </div>
            </div>
            <Button
              type="submit"
              className="w-full !mt-6 md:col-span-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="mr-2 h-4 w-4" />
              )}
              Sign Up
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col items-center justify-center text-sm">
          <p>Already have an account?</p>
          <Button variant="link" asChild>
            <Link href="/login">Log in</Link>
          </Button>
        </CardFooter>
      </Card>
  );
}
