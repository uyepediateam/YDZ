'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getOrders } from '@/actions/sales';
import { Order } from '@/types';
import { format } from 'date-fns';
import Link from 'next/link';
import { FileText } from 'lucide-react';

export default function SalesHistoryPage() {
  const [orders, setOrders] = React.useState<Order[]>([]);

  React.useEffect(() => {
      getOrders().then(setOrders);
  }, []);

  return (
    <div className="space-y-6">
      <div>
          <h1 className="text-3xl font-bold tracking-tight">Sales History</h1>
          <p className="text-muted-foreground">Recent transactions and financial breakdown.</p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Channel</TableHead>
                        <TableHead className="text-right">Original</TableHead>
                        <TableHead className="text-right">Sale IDR</TableHead>
                        <TableHead className="text-right">Profit IDR</TableHead>
                        <TableHead className="text-right">Margin</TableHead>
                        <TableHead></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {orders.map((order) => {
                        const snapshot = order.product_snapshot as Record<string, unknown> | undefined;
                        return (
                        <TableRow key={order.id}>
                            <TableCell className="text-sm text-muted-foreground">
                                {format(new Date(order.created_at), 'MMM d, yyyy HH:mm')}
                            </TableCell>
                            <TableCell>
                                <div className="font-medium">
                                    {(snapshot?.game_title as string) || (snapshot?.name as string) || 'Manual Sale'}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    {(snapshot?.account_id as string) || (snapshot?.item_name as string) || 'Custom'}
                                </div>
                            </TableCell>
                            <TableCell>{order.channel_id}</TableCell>
                            <TableCell className="text-right text-xs">
                                {order.original_amount} {order.currency} <br/>
                                <span className="text-muted-foreground">@{order.exchange_rate_used}</span>
                            </TableCell>
                            <TableCell className="text-right">Rp {order.final_sale_idr.toLocaleString()}</TableCell>
                            <TableCell className={`text-right font-bold ${order.net_profit_idr >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                Rp {order.net_profit_idr.toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right">
                                <Badge variant={order.margin_percent > 20 ? 'outline' : 'destructive'}>
                                    {order.margin_percent.toFixed(0)}%
                                </Badge>
                            </TableCell>
                             <TableCell className="text-right">
                                <Link href={`/dashboard/sales/invoice/${order.id}`} target="_blank">
                                    <Button variant="ghost" size="icon" title="View Invoice">
                                        <FileText className="h-4 w-4" />
                                    </Button>
                                </Link>
                            </TableCell>
                        </TableRow>
                    )})}
                    {orders.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={8} className="text-center h-24 text-muted-foreground">
                                No sales recorded yet.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
