
"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Image from 'next/image';
import { Clock, CheckCircle, Activity as ActivityIcon } from 'lucide-react';
import { mockProjects } from '@/data/mock';

interface ActivityCardProps {
  icon: React.ElementType;
  title: string;
  status: 'Upcoming' | 'In Progress' | 'Completed' | 'Pending';
}

const statusMap = {
    "Upcoming": { icon: Clock, color: "text-yellow-500", bg: "bg-yellow-500/10" },
    "In Progress": { icon: ActivityIcon, color: "text-blue-500", bg: "bg-blue-500/10" },
    "Pending": { icon: Clock, color: "text-yellow-500", bg: "bg-yellow-500/10" },
    "Completed": { icon: CheckCircle, color: "text-green-500", bg: "bg-green-500/10" },
}

const ActivityCard: React.FC<ActivityCardProps> = ({ icon: Icon, title, status }) => {
    const statusInfo = statusMap[status] || statusMap['Pending'];
    return (
        <Card className="hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-6">
                <div className="flex flex-col items-center text-center gap-4">
                    <div className={`p-3 rounded-full ${statusInfo.bg}`}>
                        <Icon className={`h-8 w-8 ${statusInfo.color}`} />
                    </div>
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <p className="text-sm text-muted-foreground">{status}</p>
                </div>
            </CardContent>
        </Card>
    );
};


export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return null; // Or a loading state, though layout handles redirect
  }
  
  const userProjects = mockProjects.filter(p => p.adminId === user.id);
  const recentActivities = userProjects.flatMap(p => p.allActivities).slice(0, 4);
  const activityStatuses: ('Completed' | 'In Progress' | 'Upcoming' | 'Pending')[] = ['Completed', 'Completed', 'In Progress', 'Upcoming'];


  return (
    <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <h1 className="text-3xl font-bold text-foreground">
                Welcome back, {user.name}!
            </h1>
            <div className="flex items-center gap-2">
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
        </div>
      
      <Card className="shadow-lg bg-accent">
        <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1 space-y-2">
                <h2 className="text-2xl font-bold text-accent-foreground">ESITA - Enhanced Studio Index for Tracking Assessments</h2>
                <p className="text-accent-foreground/80 text-base">
                    "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum."
                </p>
            </div>
            <div className="flex-shrink-0">
                 <Image 
                    src="/placeholder_illustration.svg" 
                    alt="Teacher with a whiteboard"
                    width={250}
                    height={200}
                    className="hidden md:block"
                 />
            </div>
        </CardContent>
      </Card>

       <div>
          <h2 className="text-2xl font-bold text-foreground mb-4">Your recent activities</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                {recentActivities.map((activity, index) => {
                    const status = activityStatuses[index % activityStatuses.length];
                    const StatusIcon = statusMap[status].icon;
                    return (
                        <ActivityCard key={activity.id} icon={StatusIcon} title={activity.name} status={status} />
                    );
                })}
          </div>
       </div>

    </div>
  );
}
