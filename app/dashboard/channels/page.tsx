'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import { MOCK_CHANNELS } from '@/lib/db/mock-data';

export default function ChannelsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sales Channels</h1>
          <p className="text-muted-foreground">Manage fees and settings for marketplaces and sources.</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Channel
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Channel Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Mkt Fee %</TableHead>
              <TableHead className="text-right">Flat Fee</TableHead>
              <TableHead className="text-right">Ads %</TableHead>
              <TableHead className="text-right">Withdrawal</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_CHANNELS.map((channel) => (
              <TableRow key={channel.id}>
                <TableCell className="font-medium">{channel.name}</TableCell>
                <TableCell>{channel.platform_type}</TableCell>
                <TableCell className="text-right">{channel.marketplace_fee_percent}%</TableCell>
                <TableCell className="text-right">${channel.flat_fee}</TableCell>
                <TableCell className="text-right">{channel.ads_fee_percent}%</TableCell>
                <TableCell className="text-right">${channel.withdrawal_fee}</TableCell>
                <TableCell className="text-center">
                    <Badge variant={channel.is_active ? 'success' : 'secondary'}>
                        {channel.is_active ? 'Active' : 'Disabled'}
                    </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm">Edit</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
