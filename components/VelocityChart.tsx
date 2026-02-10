'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

interface VelocityDataPoint {
    time: string;
    viewCount: number;
    velocity: number;
}

interface VelocityChartProps {
    data: VelocityDataPoint[];
}

export default function VelocityChart({ data }: VelocityChartProps) {
    const formatNumber = (num: number): string => {
        if (num >= 1000000) {
            return `${(num / 1000000).toFixed(1)}M`;
        }
        if (num >= 1000) {
            return `${(num / 1000).toFixed(0)}K`;
        }
        return num.toString();
    };

    return (
        <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={data}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                    <defs>
                        <linearGradient id="velocityGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#00f5ff" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#00f5ff" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="viewsGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8338ec" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#8338ec" stopOpacity={0} />
                        </linearGradient>
                    </defs>

                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />

                    <XAxis
                        dataKey="time"
                        stroke="#666"
                        style={{ fontSize: '12px' }}
                    />

                    <YAxis
                        yAxisId="left"
                        stroke="#666"
                        style={{ fontSize: '12px' }}
                        tickFormatter={formatNumber}
                    />

                    <YAxis
                        yAxisId="right"
                        orientation="right"
                        stroke="#666"
                        style={{ fontSize: '12px' }}
                        tickFormatter={(value) => `${formatNumber(value)}/hr`}
                    />

                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(255, 255, 255, 0.95)',
                            border: '1px solid rgba(0, 0, 0, 0.1)',
                            borderRadius: '12px',
                            padding: '12px',
                            backdropFilter: 'blur(10px)',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                        }}
                        labelStyle={{ color: '#111', fontWeight: 'bold', marginBottom: '8px' }}
                        itemStyle={{ color: '#333' }}
                        formatter={(value: any, name: any) => {
                            if (name === 'viewCount') {
                                return [formatNumber(Number(value)), 'Total Views'];
                            }
                            return [`${formatNumber(Number(value))}/hr`, 'Velocity'];
                        }}
                    />

                    <Area
                        yAxisId="left"
                        type="monotone"
                        dataKey="viewCount"
                        stroke="#8338ec"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#viewsGradient)"
                    />

                    <Area
                        yAxisId="right"
                        type="monotone"
                        dataKey="velocity"
                        stroke="#00f5ff"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#velocityGradient)"
                    />
                </AreaChart>
            </ResponsiveContainer>

            {/* Legend */}
            <div className="flex items-center justify-center gap-8 mt-4">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full" style={{ background: '#8338ec' }} />
                    <span className="text-gray-600 text-sm">Total Views</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full" style={{ background: '#00f5ff' }} />
                    <span className="text-gray-600 text-sm">Velocity (views/hr)</span>
                </div>
            </div>
        </div>
    );
}
