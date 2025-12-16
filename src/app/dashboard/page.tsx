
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
    
    const hasColon = title.includes(':');
    const [titlePrefix, titleSuffix] = hasColon ? title.split(/:\s*/, 2) : [null, title];

    return (
        <Card className="hover:shadow-lg transition-shadow duration-200 h-full">
             <Link href={href} className="block h-full">
                <CardContent className="p-4 h-full">
                    <div className="flex flex-col text-center h-full">
                        <div className="flex-shrink-0 pt-2">
                          <div className={`p-3 rounded-full inline-block ${typeInfo.bg}`}>
                              <Icon className={`h-8 w-8 ${typeInfo.color}`} />
                          </div>
                        </div>
                        <div className="flex flex-col justify-center items-center flex-grow py-4">
                           <div className="h-6 mb-1">
                                {titlePrefix && <h3 className="text-sm font-semibold text-primary">{titlePrefix}</h3>}
                           </div>
                           <p className="text-base font-semibold text-foreground line-clamp-2 h-12 flex items-center justify-center">
                               {titleSuffix}
                           </p>
                        </div>
                        <p className="text-sm text-muted-foreground mt-auto flex-shrink-0 pb-2">{type}</p>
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

      <div>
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
