
"use client";
import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LabelList,
  ReferenceArea,
} from 'recharts';
import { useTheme } from 'next-themes';

// --- TYPE DEFINITIONS ---
export interface CriterionData {
  name: string;
  weightage: number; // Max possible score for this criterion
  achieved: number; // Actual score for this criterion
  isHighest: boolean;
  isLowest: boolean;
  // Calculated internally
  yOffset?: number; 
}

export interface ActivityChartData {
  name: string; // e.g., "Activity 1"
  totalAchieved: number;
  criteria: CriterionData[];
  maxPossible: number; // Should always be 100
}

interface StackedCriteriaChartProps {
  data: ActivityChartData[];
}

// --- COLOR DEFINITIONS ---
const COLORS = {
  highest: '#22c55e', // green-500
  lowest: '#ef4444',  // red-500
  mid: '#3b82f6',     // blue-500
  possible: '#e5e7eb', // gray-200
  dark: {
    possible: '#374151', // gray-700
  }
};


// --- CUSTOM COMPONENTS ---

// Custom Legend
const renderLegend = () => {
  const { theme } = useTheme();
  const legendItems = [
    { value: 'Possible (max %)', color: theme === 'dark' ? COLORS.dark.possible : COLORS.possible },
    { value: 'Highest achieved', color: COLORS.highest },
    { value: 'Lowest achieved', color: COLORS.lowest },
    { value: 'Mid-level achieved', color: COLORS.mid },
  ];
  return (
    <div className="flex justify-center items-center gap-4 text-xs mt-2">
      {legendItems.map((item) => (
        <div key={item.value} className="flex items-center gap-1.5">
          <div className="w-3 h-3" style={{ backgroundColor: item.color }} />
          <span>{item.value}</span>
        </div>
      ))}
    </div>
  );
};


// Custom Tooltip (simplified as direct labels are primary)
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-2 bg-card border rounded-md shadow-lg text-sm">
        <p className="font-bold mb-1">{label}</p>
        <p>{`Total Achieved: ${payload[0].payload.totalAchieved.toFixed(1)}%`}</p>
      </div>
    );
  }
  return null;
};

// Main renderer for the colored "achieved" bars
const CustomBarShape = (props: any) => {
  const { payload, x, y, width, height, background } = props;
  const { criteria } = payload as ActivityChartData;

  return (
    <g>
      {/* This invisible bar is what recharts uses for positioning, tooltips etc. */}
      <rect x={background.x} y={background.y} width={background.width} height={background.height} fill="rgba(0,0,0,0)" />

      {/* Render each criterion's "achieved" bar */}
      {criteria.map((crit, index) => {
        // Calculate the position and height of this criterion's bar
        const barHeight = (crit.achieved / 100) * background.height;
        const barY = background.y + ((100 - (crit.yOffset || 0) - crit.weightage) / 100) * background.height + ((crit.weightage - crit.achieved)/100) * background.height;
        
        let color = COLORS.mid;
        if (crit.isHighest) color = COLORS.highest;
        if (crit.isLowest) color = COLORS.lowest;

        return (
          <rect
            key={`crit-bar-${index}`}
            x={x}
            y={barY}
            width={width}
            height={barHeight}
            fill={color}
          />
        );
      })}
    </g>
  );
};

// --- MAIN CHART COMPONENT ---
const StackedCriteriaChart: React.FC<StackedCriteriaChartProps> = ({ data }) => {
  const { theme } = useTheme();

  // Pre-process data to add y-offsets for stacking
  const processedData = useMemo(() => {
    return data.map(activity => {
      let cumulativeOffset = 0;
      const processedCriteria = activity.criteria.map(crit => {
        const currentOffset = cumulativeOffset;
        cumulativeOffset += crit.weightage;
        return { ...crit, yOffset: currentOffset };
      });
      return { ...activity, criteria: processedCriteria };
    });
  }, [data]);

  return (
    <div style={{ width: '100%', height: 450 }}>
      <ResponsiveContainer>
        <BarChart 
            data={processedData} 
            margin={{ top: 30, right: 20, left: 0, bottom: 5 }}
            barGap={20}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis 
            domain={[0, 100]} 
            axisLine={false} 
            tickLine={false}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted)/0.5)' }} />
          <Legend content={renderLegend} verticalAlign="top" wrapperStyle={{ top: -5 }}/>
          
          {/* Render horizontal dividers for each criterion's weightage */}
          {processedData.map((activity, activityIndex) => (
            activity.criteria.map((criterion, criterionIndex) => (
              criterion.yOffset !== undefined && criterion.yOffset > 0 ? (
                <ReferenceArea
                  key={`ref-area-${activityIndex}-${criterionIndex}`}
                  x1={activity.name}
                  x2={activity.name}
                  y1={criterion.yOffset}
                  y2={criterion.yOffset}
                  stroke="hsl(var(--muted-foreground))"
                  strokeOpacity={0.5}
                  strokeWidth={1}
                />
              ) : null
            ))
          ))}
          
          {/* Background Bar (Represents 100% possible) */}
          <Bar
            dataKey="maxPossible"
            stackId="a"
            fill={theme === 'dark' ? COLORS.dark.possible : COLORS.possible}
            isAnimationActive={false}
          >
            {/* Labels for Max Weightage inside the grey bars */}
            <LabelList
              dataKey="criteria"
              position="inside"
              content={(props: any) => {
                const { value, x, y, width, height } = props;
                if (!value) return null;
                
                return value.map((crit: CriterionData, index: number) => {
                    const labelY = y + height * (1 - ((crit.yOffset || 0) + crit.weightage / 2) / 100);
                     return (
                        <text key={`max-label-${index}`} x={x + width / 2} y={labelY} fill="hsl(var(--muted-foreground))" textAnchor="middle" dominantBaseline="middle" fontSize="10">
                            {`${crit.weightage}%`}
                        </text>
                    );
                });
              }}
            />
          </Bar>
          
          {/* Foreground Bars (Colored Achieved Scores) */}
          <Bar
            dataKey="totalAchieved" // this key is just a placeholder for the bar
            stackId="b"
            shape={<CustomBarShape />}
          >
            {/* Labels for Achieved Score inside colored bars */}
             <LabelList
              dataKey="criteria"
              content={(props: any) => {
                const { index, x, y, width, height } = props;
                if (index === undefined || !processedData[index]) return null;

                const { criteria } = processedData[index];
                
                return criteria.map((crit, critIndex) => {
                     const barHeight = (crit.achieved / 100) * height;
                     if (barHeight < 10) return null; // Don't render label if bar is too small

                     const labelY = y + height * (1 - ((crit.yOffset || 0) + crit.achieved / 2) / 100);
                     
                     return (
                        <text key={`ach-label-${critIndex}`} x={x + width / 2} y={labelY} fill="#fff" textAnchor="middle" dominantBaseline="middle" fontSize="10" fontWeight="bold">
                            {`${crit.achieved}%`}
                        </text>
                    );
                });
              }}
            />
            {/* Label for Total Achieved Score above the bar */}
            <LabelList 
                dataKey="totalAchieved"
                position="top"
                formatter={(value: number) => `${value.toFixed(1)}%`}
                style={{ fontWeight: 'bold', fill: 'hsl(var(--foreground))' }}
            />
          </Bar>
          
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StackedCriteriaChart;
