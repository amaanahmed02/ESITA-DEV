

"use client"

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ChartData {
    name: string;
    performance: number;
}

interface CriteriaPerformanceChartProps {
    data: ChartData[];
    forPdf?: boolean;
}

const getHeatmapColor = (performance: number): string => {
    if (performance < 40) return 'bg-red-500';
    if (performance < 70) return 'bg-yellow-500';
    return 'bg-green-500';
};

const CriteriaPerformanceChart: React.FC<CriteriaPerformanceChartProps> = ({ data }) => {

    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-muted-foreground">
                No performance data available for this activity.
            </div>
        );
    }
    
    const midPoint = Math.ceil(data.length / 2);
    const firstHalf = data.slice(0, midPoint);
    const secondHalf = data.slice(midPoint);

    const renderColumn = (columnData: ChartData[]) => (
         <div className="flex-1 space-y-2">
            {columnData.map(({ name, performance }) => (
                <TooltipProvider key={name} delayDuration={100}>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Card className="flex items-center p-3 transition-shadow hover:shadow-md">
                                <div className={`w-8 h-8 rounded-md mr-4 ${getHeatmapColor(performance)}`}/>
                                <div className="flex-1">
                                    <p className="text-sm font-medium leading-tight">{name}</p>
                                </div>
                                <div className="ml-4 text-lg font-bold">
                                    {performance.toFixed(1)}%
                                </div>
                            </Card>
                        </TooltipTrigger>
                        <TooltipContent side="top" align="center">
                            <p>Class Average: {performance.toFixed(1)}%</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            ))}
        </div>
    );

    return (
        <div className="w-full">
            <div className="flex flex-col md:flex-row gap-4">
               {renderColumn(firstHalf)}
               {renderColumn(secondHalf)}
            </div>
        </div>
    );
};

export default CriteriaPerformanceChart;
