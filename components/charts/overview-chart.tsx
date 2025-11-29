'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

interface OverviewChartProps {
    data: {
        name: string;
        sales: number;
        profit: number;
    }[];
}

export function OverviewChart({ data }: OverviewChartProps) {
  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Overview</CardTitle>
      </CardHeader>
      <CardContent className="pl-2">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="name"
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `Rp ${value.toLocaleString()}`}
            />
             <Tooltip
                formatter={(value: number) => [`Rp ${value.toLocaleString()}`, '']}
                labelStyle={{ color: 'black' }}
            />
            <Legend />
            <Bar dataKey="sales" fill="#adfa1d" radius={[4, 4, 0, 0]} name="Sales" />
            <Bar dataKey="profit" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Profit" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
