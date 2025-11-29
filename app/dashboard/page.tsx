'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getOrders } from '@/actions/sales';
import { Order } from '@/types';
import { Badge } from '@/components/ui/badge';
import { DollarSign, CreditCard, ShoppingCart, TrendingUp } from 'lucide-react';

export default function DashboardPage() {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [stats, setStats] = React.useState({
      revenue: 0,
      profit: 0,
      salesCount: 0,
      margin: 0
  });

  React.useEffect(() => {
      getOrders().then(data => {
          setOrders(data);
          const revenue = data.reduce((acc, curr) => acc + (curr.sold_price * curr.quantity), 0);
          const profit = data.reduce((acc, curr) => acc + curr.profit, 0);
          const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
          setStats({
              revenue,
              profit,
              salesCount: data.length,
              margin
          });
      });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your business performance.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.revenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Gross sales volume</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${stats.profit.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">After fees & costs</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sales Count</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.salesCount}</div>
            <p className="text-xs text-muted-foreground">Total orders processed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Margin</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.margin.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Profitability ratio</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
          </CardHeader>
          <CardContent>
              {orders.length > 0 ? (
                  <div className="space-y-4">
                      {orders.slice(0, 5).map(order => {
                          const snapshot = order.product_snapshot as Record<string, unknown> | undefined;
                          return (
                            <div key={order.id} className="flex items-center">
                                <div className="ml-4 space-y-1">
                                    <p className="text-sm font-medium leading-none">
                                        {(snapshot?.game_title as string) || (snapshot?.name as string) || 'Manual Sale'}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {order.channel_id}
                                    </p>
                                </div>
                                <div className="ml-auto font-medium">+${order.net_revenue}</div>
                            </div>
                          );
                      })}
                  </div>
              ) : (
                  <p className="text-sm text-muted-foreground">No recent sales.</p>
              )}
          </CardContent>
        </Card>
         <Card className="col-span-3">
            <CardHeader>
                <CardTitle>System Health</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                        <span>Database Status</span>
                        <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">Local JSON (Mock)</Badge>
                    </div>
                     <div className="flex justify-between text-sm">
                        <span>Encryption</span>
                        <Badge variant="outline">AES-256-GCM</Badge>
                    </div>
                     <div className="flex justify-between text-sm">
                        <span>Environment</span>
                        <span className="text-muted-foreground">Development</span>
                    </div>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
