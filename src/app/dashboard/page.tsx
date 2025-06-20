
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Briefcase, Building, CalendarCheck, GraduationCap, Mail, User as UserIcon } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return null; // Or a loading state, though layout handles redirect
  }

  const getInitials = (name: string) => {
    if (!name) return "";
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-headline text-primary">
        Welcome back, {user.name}!
      </h1>
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-2xl font-headline">
            <UserIcon className="mr-3 h-7 w-7 text-primary" />
            Your Profile
          </CardTitle>
          <CardDescription>
            Overview of your account details and current academic session.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center space-x-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={`https://placehold.co/100x100.png`} alt={user.name} data-ai-hint="profile person" />
              <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-semibold">{user.name}</h2>
              <p className="text-muted-foreground">{user.role}</p>
            </div>
          </div>

          <div className="space-y-3 rounded-md border p-4 bg-card">
            <InfoItem icon={Mail} label="Email" value={user.email} />
            <InfoItem icon={Building} label="Institution" value={user.institution} />
            <InfoItem icon={Briefcase} label="Department" value={user.department} />
            <InfoItem icon={CalendarCheck} label="Academic Year" value={user.academicYear} />
            <InfoItem icon={GraduationCap} label="Semester" value={user.semester} />
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
            <CardTitle className="text-xl font-headline">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-muted-foreground">
                Use the sidebar navigation to access different sections of AcademiaPro.
            </p>
            {/* Placeholder for quick action buttons or stats if needed later */}
        </CardContent>
      </Card>

    </div>
  );
}

interface InfoItemProps {
  icon: React.ElementType;
  label: string;
  value: string;
}

const InfoItem: React.FC<InfoItemProps> = ({ icon: Icon, label, value }) => (
  <div className="flex items-center text-sm">
    <Icon className="mr-2 h-4 w-4 text-primary" />
    <span className="font-medium w-32">{label}:</span>
    <span className="text-muted-foreground">{value}</span>
  </div>
);

