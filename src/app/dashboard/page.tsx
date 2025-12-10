
"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Image from 'next/image';
import { Activity as ActivityIcon, Folder, Users, BadgeCheck, CircleUser } from 'lucide-react';
import { getHistoryItems, type HistoryItem } from '@/lib/history';
import Link from 'next/link';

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
};

const ActivityCard: React.FC<ActivityCardProps> = ({ title, type, href }) => {
    const typeInfo = typeMap[type] || typeMap['Dashboard'];
    const Icon = typeInfo.icon;
    return (
        <Card className="hover:shadow-lg transition-shadow duration-200 h-full">
             <Link href={href} className="block h-full">
                <CardContent className="p-6 h-full">
                    <div className="flex flex-col items-center text-center gap-4 h-full justify-center">
                        <div className={`p-3 rounded-full ${typeInfo.bg}`}>
                            <Icon className={`h-8 w-8 ${typeInfo.color}`} />
                        </div>
                        <h3 className="text-base font-semibold line-clamp-2 flex-grow-0">{title}</h3>
                        <p className="text-sm text-muted-foreground">{type}</p>
                    </div>
                </CardContent>
            </Link>
        </Card>
    );
};


export default function DashboardPage() {
  const { user } = useAuth();
  const [recentActivities, setRecentActivities] = useState<HistoryItem[]>([]);

  useEffect(() => {
    setRecentActivities(getHistoryItems());
  }, []);

  if (!user) {
    return null; // Or a loading state, though layout handles redirect
  }

  return (
    <div className="bg-destructive text-destructive-foreground rounded-lg p-6 md:p-8">
      <div className="space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h1 className="text-3xl font-bold">
                  Welcome back, {user.name}!
              </h1>
              <div className="flex items-center gap-4">
                  <Select defaultValue={user.academicYear}>
                      <SelectTrigger className="w-auto min-w-[120px] bg-destructive border-destructive-foreground/50 text-destructive-foreground"><SelectValue /></SelectTrigger>
                      <SelectContent>
                          <SelectItem value="2024-2025">2024-2025</SelectItem>
                          <SelectItem value="2025-2026">2025-2026</SelectItem>
                      </SelectContent>
                  </Select>
                  <Select defaultValue={user.semesterType}>
                      <SelectTrigger className="w-auto min-w-[120px] bg-destructive border-destructive-foreground/50 text-destructive-foreground"><SelectValue /></SelectTrigger>
                      <SelectContent>
                          <SelectItem value="Odd">Odd Sem</SelectItem>
                          <SelectItem value="Even">Even Sem</SelectItem>
                      </SelectContent>
                  </Select>
                  <Select defaultValue={user.semester}>
                      <SelectTrigger className="w-auto min-w-[120px] bg-destructive border-destructive-foreground/50 text-destructive-foreground"><SelectValue /></SelectTrigger>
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
                      This platform streamlines continuous evaluation in undergraduate architecture design studios by providing a structured, transparent, and rubric-based assessment system. It enables instructors to manage projects, track student progress, and conduct fair, consistent evaluations across all studio activities.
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
            <h2 className="text-2xl font-bold mb-4">Your recent activities</h2>
            {recentActivities.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                      {recentActivities.map((activity, index) => (
                        <ActivityCard key={`${activity.href}-${index}`} title={activity.title} type={activity.type} href={activity.href} />
                      ))}
                </div>
            ) : (
              <div className="text-center py-10 rounded-lg border-2 border-dashed border-destructive-foreground/30">
                <ActivityIcon className="mx-auto h-12 w-12 text-destructive-foreground/70" />
                <p className="mt-4 text-lg text-destructive-foreground/90">
                  Your recent activities will appear here as you navigate the app.
                </p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
