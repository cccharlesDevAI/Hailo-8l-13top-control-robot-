
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { SensorDataPoint } from '../types';

interface SensorChartProps {
  data: SensorDataPoint[];
}

export const SensorChart: React.FC<SensorChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
        <XAxis dataKey="time" stroke="#4b5563" hide />
        <YAxis stroke="#4b5563" fontSize={10} />
        <Tooltip
          contentStyle={{
            backgroundColor: '#111827',
            borderColor: '#374151',
            color: '#E2E8F0',
            fontSize: '10px'
          }}
          itemStyle={{ color: '#E2E8F0' }}
        />
        <Legend wrapperStyle={{ fontSize: '10px' }} />
        <Line type="monotone" dataKey="leftWheel" name="Rear-L" stroke="#38B2AC" strokeWidth={2} dot={false} isAnimationActive={false} />
        <Line type="monotone" dataKey="rightWheel" name="Rear-R" stroke="#805AD5" strokeWidth={2} dot={false} isAnimationActive={false} />
        <Line type="monotone" dataKey="frontWheel" name="Front-A" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
};
