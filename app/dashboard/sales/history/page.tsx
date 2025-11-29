'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { MOCK_ORDERS, MOCK_CHANNELS } from '@/lib/db/mock-data';
import { format } from 'date-fns';

export default function SalesHistoryPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sales History</h1>
          <p className="text-muted-foreground">View all past transactions.</p>
        </div>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Channel</TableHead>
              <TableHead>Product</TableHead>
              <TableHead className="text-right">Sold Price</TableHead>
              <TableHead className="text-right">Profit</TableHead>
              <TableHead className="text-right">Margin</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_ORDERS.map((order) => {
               const channel = MOCK_CHANNELS.find(c => c.id === order.channel_id);
               return (
                <TableRow key={order.id}>
                    <TableCell>{format(new Date(order.created_at), 'MMM dd, yyyy')}</TableCell>
                    <TableCell>{channel?.name || 'Unknown'}</TableCell>
                    <TableCell>
                        {order.product_snapshot?.game_title || 'Manual Sale'}
                        {order.product_snapshot?.account_id ? ` (${order.product_snapshot.account_id})` : ''}
                    </TableCell>
                    <TableCell className="text-right font-medium">${order.sold_price.toFixed(2)}</TableCell>
                    <TableCell className="text-right text-green-600 font-bold">+${order.profit.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                        <Badge variant={order.margin_percent > 20 ? 'success' : 'warning'}>
                            {order.margin_percent.toFixed(0)}%
                        </Badge>
                    </TableCell>
                </TableRow>
               );
            })}
             {MOCK_ORDERS.length === 0 && (
                <TableRow>
                    <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                        No orders found.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
