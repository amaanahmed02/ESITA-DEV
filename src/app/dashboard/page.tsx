
"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { Activity as ActivityIcon, Folder, Users, BadgeCheck, CircleUser, ExternalLink } from 'lucide-react';
import { getHistoryItems, type HistoryItem } from '@/lib/history';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { mockStudents } from '@/data/mock';

interface ActivityCardProps {
  title: string;
  type: HistoryItem['type'];
  href: string;
}

const typeMap: Record<HistoryItem['type'], { icon: React.ElementType, color: string, bg: string }> = {
    "Dashboard": { icon: CircleUser, color: "text-blue-500", bg: "bg-blue-500/10" },
    "Student List": { icon: Users, color: "text-green-500", bg: "bg-green-500/10" },
    "Projects": { icon: Folder, color: "text-purple-500", bg: "bg-purple-500/10" },
    "Evaluation": { icon: BadgeCheck, color: "text-yellow-500", bg: "bg-yellow-500/10" },
    "My Reports": { icon: BadgeCheck, color: "text-yellow-500", bg: "bg-yellow-500/10" },
};

const ActivityCard: React.FC<ActivityCardProps> = ({ title, type, href }) => {
    const typeInfo = typeMap[type] || typeMap['Dashboard'];
    const Icon = typeInfo.icon;
    
    const hasColon = title.includes(':');
    const [titlePrefix, titleSuffix] = hasColon ? title.split(/:\s*/, 2) : [null, title];

    return (
        <Card className="hover:shadow-lg transition-shadow duration-200">
             <Link href={href} className="block h-full">
                <CardContent className="p-4 h-full flex flex-col text-center">
                    <div className="p-3 rounded-full inline-block self-center">
                        <Icon className={`h-8 w-8 ${typeInfo.color}`} />
                    </div>
                    <div className="py-4 flex-grow flex flex-col justify-center">
                       {titlePrefix ? (
                         <>
                           <h3 className="text-base font-semibold text-foreground mb-1">{titlePrefix}</h3>
                           <p className="text-sm text-muted-foreground line-clamp-2">
                               {titleSuffix}
                           </p>
                         </>
                       ) : (
                         <p className="text-base font-semibold text-foreground line-clamp-2">
                             {titleSuffix}
                         </p>
                       )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-auto">{type}</p>
                </CardContent>
            </Link>
        </Card>
    );
};


export default function DashboardPage() {
  const { user, role } = useAuth();
  const [recentActivities, setRecentActivities] = React.useState<HistoryItem[]>([]);

  React.useEffect(() => {
    if (user && role !== 'Student') {
        setRecentActivities(getHistoryItems(user.id));
    }
  }, [user, role]);

  if (!user) {
    return null; // Or a loading state, though layout handles redirect
  }
  
  if (role === 'Student') {
    const studentRecord = mockStudents.find(s => s.userId === user.id);
    const myReportsLink = studentRecord ? `/dashboard/students/${studentRecord.id}` : '#';

    return (
        <div className="space-y-6">
            <Card className="shadow-lg bg-accent/50 border-0">
                <CardContent className="p-6 flex flex-col md:flex-row items-center gap-8">
                    <div className="flex-1 space-y-2">
                        <h2 className="text-2xl font-bold text-accent-foreground">Welcome to Your Student Dashboard</h2>
                        <p className="text-accent-foreground/80 text-base">
                            Here you can view your assigned projects, track your progress, and access detailed feedback on your evaluations. Use the links below to get started.
                        </p>
                    </div>
                    <div className="flex-shrink-0">
                        <Image
                            src="/images/Dashboard.png"
                            alt="Student dashboard illustration"
                            width={180}
                            height={180}
                            className="hidden md:block rounded-md"
                        />
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center"><Folder className="mr-3" /> Assigned Projects</CardTitle>
                        <CardDescription>View all the projects and activities assigned to you for the current semester.</CardDescription>
                    </CardHeader>
                    <CardFooter>
                         <Button asChild>
                            <Link href="/dashboard/projects">
                               <ExternalLink className="mr-2 h-4 w-4" /> Go to Projects
                            </Link>
                        </Button>
                    </CardFooter>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center"><BadgeCheck className="mr-3" /> My Evaluations</CardTitle>
                        <CardDescription>Access your detailed performance reports and feedback for all completed activities.</CardDescription>
                    </CardHeader>
                    <CardFooter>
                        <Button asChild disabled={myReportsLink === '#'}>
                            <Link href={myReportsLink}>
                               <ExternalLink className="mr-2 h-4 w-4" /> View My Reports
                            </Link>
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
  }

  // --- Faculty & Admin Dashboard ---
  return (
    <div className="space-y-6">
      <Card className="shadow-lg bg-accent/50 border-0">
        <CardContent className="p-6 flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1 space-y-2">
                <h2 className="text-2xl font-bold text-accent-foreground">ESITA - Enhanced Studio Index for Tracking Assessments</h2>
                <p className="text-accent-foreground/80 text-base">
                    This platform streamlines continuous evaluation in undergraduate architecture design studios by providing a structured, transparent, and rubric-based assessment system. It enables instructors to manage projects, track student progress, and conduct fair, consistent evaluations across all studio activities.
                </p>
            </div>
             <div className="flex-shrink-0">
                <Image
                    src="/images/Dashboard.png"
                    alt="Dashboard illustration"
                    width={180}
                    height={180}
                    className="hidden md:block rounded-md"
                />
            </div>
        </CardContent>
      </Card>

      <div className="mt-6">
          <h2 className="text-2xl font-bold mb-4">Your recent activities</h2>
          {recentActivities.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                    {recentActivities.map((activity, index) => (
                      <ActivityCard key={`${activity.href}-${index}`} title={activity.title} type={activity.type} href={activity.href} />
                    ))}
              </div>
          ) : (
            <div className="text-center py-10 rounded-lg border-2 border-dashed border-border">
              <ActivityIcon className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-lg text-muted-foreground">
                Your recent activities will appear here as you navigate the app.
              </p>
            </div>
          )}
      </div>
    </div>
  );
}
