

"use client"

import React, { useMemo } from 'react';
import { ComposedChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { useTheme } from 'next-themes';

interface ChartData {
    name: string;
    weightage: number;
    achieved: number;
}

interface CriteriaPerformanceChartProps {
    data: ChartData[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-2 bg-card border rounded-md shadow-lg text-sm">
        <p className="font-bold mb-1">{label}</p>
        <p style={{ color: 'hsl(var(--secondary-foreground))' }}>{`Max Weightage: ${payload[0].value}%`}</p>
        <p style={{ color: 'hsl(var(--primary))' }}>{`Achieved Score: ${payload[1].value}%`}</p>
      </div>
    );
  }
  return null;
};

const CriteriaPerformanceChart: React.FC<CriteriaPerformanceChartProps> = ({ data }) => {
    const { theme } = useTheme();

    const { bestIndex, worstIndex } = useMemo(() => {
        if (!data || data.length === 0) {
            return { bestIndex: -1, worstIndex: -1 };
        }
        
        const scores = data.map(d => d.weightage > 0 ? (d.achieved / d.weightage) * 100 : 0);

        let bestIndex = -1;
        let worstIndex = -1;
        let maxScore = -1;
        let minScore = 101;
        
        scores.forEach((score, index) => {
            if (score > maxScore) {
                maxScore = score;
                bestIndex = index;
            }
            if (score < minScore) {
                minScore = score;
                worstIndex = index;
            }
        });
        
        // If all scores are the same, don't highlight any
        if (maxScore === minScore) {
            return { bestIndex: -1, worstIndex: -1 };
        }

        return { bestIndex, worstIndex };

    }, [data]);
    
    const primaryColor = 'hsl(var(--primary))';
    const secondaryColor = 'hsl(var(--secondary))';
    const destructiveColor = 'hsl(var(--destructive))';
    const bestColor = theme === 'dark' ? '#4ade80' : '#22c55e'; // Lighter green for dark mode

    return (
        <div style={{ width: '100%', height: 350 }}>
            <ResponsiveContainer>
                <ComposedChart
                    data={data}
                    margin={{ top: 5, right: 20, left: -10, bottom: 80 }}
                >
                    <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                    <XAxis 
                      dataKey="name" 
                      angle={-40} 
                      textAnchor="end" 
                      height={100} 
                      interval={0} 
                      tick={{ fontSize: 11 }} 
                    />
                    <YAxis
                      domain={[0, 'dataMax']}
                      tickFormatter={(value) => `${value}%`}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
                    <Legend verticalAlign="top" wrapperStyle={{paddingBottom: '20px'}}/>
                    <Bar dataKey="weightage" name="Max Weightage" fill={secondaryColor} barSize={20} />
                    <Bar dataKey="achieved" name="Achieved Score" barSize={20}>
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={
                                index === bestIndex ? bestColor :
                                index === worstIndex ? destructiveColor :
                                primaryColor
                            }/>
                        ))}
                    </Bar>
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
};

export default CriteriaPerformanceChart;

