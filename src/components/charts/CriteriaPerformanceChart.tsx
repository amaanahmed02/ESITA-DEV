

"use client"

import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { useTheme } from 'next-themes';

interface ChartData {
    name: string;
    performance: number;
}

interface CriteriaPerformanceChartProps {
    data: ChartData[];
    forPdf?: boolean;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-2 bg-card border rounded-md shadow-lg text-sm">
        <p className="font-bold mb-1">{label}</p>
        <p style={{ color: 'hsl(var(--primary))' }}>{`Class Average: ${payload[0].value.toFixed(2)}%`}</p>
      </div>
    );
  }
  return null;
};

const CriteriaPerformanceChart: React.FC<CriteriaPerformanceChartProps> = ({ data, forPdf = false }) => {
    const { theme } = useTheme();

    const { bestIndex, worstIndex } = useMemo(() => {
        if (!data || data.length === 0) {
            return { bestIndex: -1, worstIndex: -1 };
        }
        
        const scores = data.map(d => d.performance);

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
    const destructiveColor = theme === 'dark' ? '#ef4444' : '#f87171'; // red-500, red-400
    const bestColor = theme === 'dark' ? '#4ade80' : '#22c55e'; // green-400, green-600

    const chartMargin = forPdf ? { top: 5, right: 20, left: -10, bottom: 150 } : { top: 5, right: 20, left: -10, bottom: 80 };
    const xAxisHeight = forPdf ? 160 : 100;

    return (
        <div style={{ width: '100%', height: forPdf ? 450 : 350 }}>
            <ResponsiveContainer>
                <BarChart
                    data={data}
                    margin={chartMargin}
                >
                    <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                    <XAxis 
                      dataKey="name" 
                      angle={-40} 
                      textAnchor="end" 
                      height={xAxisHeight} 
                      interval={0} 
                      tick={{ fontSize: 11 }} 
                    />
                    <YAxis
                      domain={[0, 100]}
                      tickFormatter={(value) => `${value}%`}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
                    <Legend 
                        verticalAlign="top" 
                        wrapperStyle={{paddingBottom: '20px'}}
                        payload={[
                            { value: 'Best Performing', type: 'square', color: bestColor },
                            { value: 'Worst Performing', type: 'square', color: destructiveColor },
                            { value: 'Other', type: 'square', color: primaryColor }
                        ]}
                    />
                    <Bar dataKey="performance" name="Performance" barSize={30}>
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={
                                index === bestIndex ? bestColor :
                                index === worstIndex ? destructiveColor :
                                primaryColor
                            }/>
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default CriteriaPerformanceChart;

    