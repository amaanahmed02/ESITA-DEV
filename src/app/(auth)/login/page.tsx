
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState, FormEvent } from "react";
import { Loader2, LogIn, Terminal } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { UserRole } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// This check is crucial. It verifies that the Firebase API key is present in the environment variables.
// Without this key, Firebase authentication will not work.
const isFirebaseConfigMissing = !process.env.NEXT_PUBLIC_FIREBASE_API_KEY;


export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("Student");
  const { login, isLoading } = useAuth();
  const router = useRouter(); // router is already imported and used by AuthContext
  const { toast } = useToast();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (isFirebaseConfigMissing) {
      toast({
        title: "Configuration Error",
        description: "Cannot log in. Please add your Firebase configuration to the .env file and restart the server.",
        variant: "destructive",
      });
      return;
    }

    if (!email || !password) {
      toast({
        title: "Login Error",
        description: "Please enter both email and password.",
        variant: "destructive",
      });
      return;
    }
    try {
      // Pass password to the login function
      await login(email, password, role); 
      // router.push will be handled by AuthContext or successful login above
    } catch (error) {
      toast({
        title: "Login Failed",
        description: (error as Error).message || "An unexpected error occurred. Please check your credentials or ensure the server is running.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-headline text-primary">AcademiaPro Login</CardTitle>
          <CardDescription>Access your academic project management dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          {isFirebaseConfigMissing && (
            <Alert variant="destructive" className="mb-6">
              <Terminal className="h-4 w-4" />
              <AlertTitle>Configuration Error</AlertTitle>
              <AlertDescription>
                Your Firebase API key is missing. Please add your Firebase project configuration to the <strong>.env</strong> file and restart the server to fix this.
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email (Username)</Label>
              <Input
                id="email"
                type="email"
                placeholder="user@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-required="true"
                disabled={isFirebaseConfigMissing}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                aria-required="true"
                disabled={isFirebaseConfigMissing}
              />
            </div>
            <div className="space-y-2">
              <Label>Login as:</Label>
              <RadioGroup
                defaultValue="Student"
                onValueChange={(value) => setRole(value as UserRole)}
                className="flex space-x-4"
                aria-label="Select role"
                disabled={isFirebaseConfigMissing}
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
            <Button type="submit" className="w-full" disabled={isLoading || isFirebaseConfigMissing}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
              Login
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col items-center space-y-2">
          <Link href="/forgot-password" className="text-sm text-primary hover:underline">
            Forgot password?
          </Link>
          <p className="text-sm">
            Not a user yet?{" "}
            <Link href="/signup" className="font-semibold text-primary hover:underline">
              Sign up
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
