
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
} from 'recharts';
import { useTheme } from 'next-themes';

// --- TYPE DEFINITIONS ---
export interface CriterionData {
  name: string;
  weightage: number; // Max possible score for this criterion
  achieved: number; // Actual score for this criterion
  isHighest: boolean;
  isLowest: boolean;
  yOffset: number; // The starting y-position of this criterion's grey block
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

const renderLegend = () => {
  const legendItems = [
    { value: 'Possible (max %)', color: 'hsl(var(--muted))' },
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


const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as ActivityChartData;
    return (
      <div className="p-3 bg-card border rounded-md shadow-lg text-sm">
        <p className="font-bold mb-2 text-base">{label}</p>
        <p className="font-semibold text-primary">{`Total Achieved: ${data.totalAchieved.toFixed(1)}%`}</p>
        <div className="mt-2 space-y-1">
            {data.criteria.map(crit => (
                 <p key={crit.name} className="text-xs">{`${crit.name}: ${crit.achieved}% of ${crit.weightage}%`}</p>
            ))}
        </div>
      </div>
    );
  }
  return null;
};


const CustomBarShape = (props: any) => {
  const { x, y, width, height, payload } = props;
  const { criteria, totalAchieved } = payload as ActivityChartData;

  const { theme } = useTheme();
  const possibleColor = theme === 'dark' ? COLORS.dark.possible : COLORS.possible;
  const labelColor = theme === 'dark' ? 'hsl(var(--card-foreground))' : 'hsl(var(--card-foreground))';
  
  return (
    <g>
      {/* 1. Main grey background bar */}
      <rect x={x} y={y} width={width} height={height} fill={possibleColor} />
      
      {criteria.map((crit, index) => {
        // --- Calculate positions and sizes ---
        // Position of the grey segment for this criterion
        const greySegmentY = y + height * (1 - (crit.yOffset + crit.weightage) / 100);
        const greySegmentHeight = height * (crit.weightage / 100);

        // Position of the colored "achieved" bar inside the grey segment
        const achievedBarY = y + height * (1 - (crit.yOffset + crit.achieved) / 100);
        const achievedBarHeight = height * (crit.achieved / 100);
        
        // Determine color
        let color = COLORS.mid;
        if (crit.isHighest) color = COLORS.highest;
        if (crit.isLowest) color = COLORS.lowest;

        return (
          <g key={`crit-${index}`}>
            {/* 2. Thin divider line between grey segments */}
            {crit.yOffset > 0 && (
                 <line x1={x} y1={y + height * (1 - crit.yOffset / 100)} x2={x+width} y2={y + height * (1 - crit.yOffset / 100)} stroke={'hsl(var(--foreground))'} strokeWidth={0.5} />
            )}

            {/* 3. The colored "achieved" bar */}
            <rect
              x={x + width * 0.1} // Indent the colored bar
              y={achievedBarY}
              width={width * 0.8} // Make it narrower than the grey bar
              height={achievedBarHeight}
              fill={color}
            />

            {/* 4. Label for Max Weightage (%) */}
            <text x={x + width / 2} y={greySegmentY + 12} fill={labelColor} textAnchor="middle" dominantBaseline="middle" fontSize="10">
              {`${crit.weightage}%`}
            </text>

             {/* 5. Label for Achieved Score (%) */}
             {achievedBarHeight > 12 && ( // Only show if the bar is tall enough
                <text x={x + width / 2} y={achievedBarY + achievedBarHeight / 2} fill="#fff" textAnchor="middle" dominantBaseline="middle" fontSize="10" fontWeight="bold">
                    {`${crit.achieved.toFixed(0)}%`}
                </text>
             )}
          </g>
        );
      })}
      
      {/* 6. Label for Total Achieved Score above the bar */}
      <text x={x + width / 2} y={y - 8} fill="hsl(var(--foreground))" textAnchor="middle" fontWeight="bold" fontSize="12">
          {`${totalAchieved.toFixed(1)}%`}
      </text>
    </g>
  );
};


// --- MAIN CHART COMPONENT ---
const StackedCriteriaChart: React.FC<StackedCriteriaChartProps> = ({ data }) => {

  const processedData = useMemo(() => {
    return data.map(activity => {
      let cumulativeOffset = 0;
      // Sort criteria to ensure consistent stacking order, e.g., by weightage or name
      const sortedCriteria = [...activity.criteria].sort((a,b) => b.weightage - a.weightage);
      const processedCriteria = sortedCriteria.map(crit => {
        const yOffset = cumulativeOffset;
        cumulativeOffset += crit.weightage;
        return { ...crit, yOffset };
      });
      return { ...activity, criteria: processedCriteria };
    });
  }, [data]);

  return (
    <div style={{ width: '100%', height: 450 }}>
      <ResponsiveContainer>
        <BarChart 
            data={processedData} 
            margin={{ top: 40, right: 20, left: 0, bottom: 5 }}
            barCategoryGap="20%"
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="transparent" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} dy={5}/>
          <YAxis 
            domain={[0, 100]} 
            axisLine={false} 
            tickLine={false}
            tickFormatter={(value) => `${value}%`}
            label={{ value: 'Contribution (%)', angle: -90, position: 'insideLeft', offset: 10 }}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted)/0.5)' }} />
          <Legend content={renderLegend} verticalAlign="top" wrapperStyle={{ top: -5 }}/>
          
          <Bar
            dataKey="maxPossible" // this key represents the 100% grey bar
            isAnimationActive={false}
            shape={<CustomBarShape />}
          />
          
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StackedCriteriaChart;
