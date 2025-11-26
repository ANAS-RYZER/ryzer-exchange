'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CityIndexHistoryPoint } from '@/lib/cityIndices';

interface CityHistoryChartProps {
  data: CityIndexHistoryPoint[];
}

const formatDateLabel = (isoDate: string) => {
  const date = new Date(isoDate);
  return date.toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
  });
};

export const CityHistoryChart = ({ data }: CityHistoryChartProps) => {
  const chartData = data.map((point) => ({
    date: formatDateLabel(point.date),
    value: point.value,
    sentiment: point.sentiment,
  }));

  return (
    <ResponsiveContainer width="100%" height={320}>
      <AreaChart data={chartData} margin={{ top: 20, right: 20, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#9ca3af" />
        <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
        <Tooltip
          contentStyle={{ borderRadius: '0.75rem', borderColor: '#e5e7eb', fontSize: '0.875rem' }}
          labelStyle={{ fontWeight: 600 }}
          formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, 'Index Value']}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke="#059669"
          fill="url(#colorValue)"
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};
