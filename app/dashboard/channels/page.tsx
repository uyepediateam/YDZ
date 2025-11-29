'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Channel } from '@/types';
import { getChannels, createChannel, deleteChannel } from '@/actions/channels';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function ChannelsPage() {
  const [channels, setChannels] = React.useState<Channel[]>([]);
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const fetchChannels = async () => {
      const data = await getChannels();
      setChannels(data);
  };

  React.useEffect(() => {
      fetchChannels();
  }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);
      const formData = new FormData(e.currentTarget);
      await createChannel(formData);
      setLoading(false);
      setIsAddOpen(false);
      fetchChannels();
  };

  const handleDelete = async (id: string) => {
      if (confirm('Are you sure?')) {
          await deleteChannel(id);
          fetchChannels();
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sales Channels</h1>
          <p className="text-muted-foreground">Manage platforms where you sell (G2G, Eldorado, Direct, etc.)</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Add Channel
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Add New Channel</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Channel Name</Label>
                            <Input name="name" required placeholder="e.g. PlayerAuctions" />
                        </div>
                        <div className="space-y-2">
                            <Label>Platform Type</Label>
                            <Select name="platform_type" defaultValue="MARKETPLACE">
                                <SelectTrigger>
                                    <SelectValue placeholder="Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="MARKETPLACE">Marketplace</SelectItem>
                                    <SelectItem value="SOCIAL">Social Media</SelectItem>
                                    <SelectItem value="DIRECT">Direct / Website</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Marketplace Fee (%)</Label>
                            <Input name="marketplace_fee_percent" type="number" step="0.01" defaultValue="0" />
                        </div>
                         <div className="space-y-2">
                            <Label>Flat Fee ($)</Label>
                            <Input name="flat_fee" type="number" step="0.01" defaultValue="0" />
                        </div>
                         <div className="space-y-2">
                            <Label>Ads Fee (%)</Label>
                            <Input name="ads_fee_percent" type="number" step="0.01" defaultValue="0" />
                        </div>
                         <div className="space-y-2">
                            <Label>Withdrawal Fee ($)</Label>
                            <Input name="withdrawal_fee" type="number" step="0.01" defaultValue="0" />
                        </div>
                        <div className="space-y-2">
                            <Label>Tax (%)</Label>
                            <Input name="tax_percent" type="number" step="0.01" defaultValue="0" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading}>Save Channel</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Channel Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Mkt Fee</TableHead>
              <TableHead className="text-right">Flat Fee</TableHead>
              <TableHead className="text-right">Ads</TableHead>
              <TableHead className="text-right">Withdrawal</TableHead>
              <TableHead className="text-right">Tax</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {channels.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell><Badge variant="outline">{item.platform_type}</Badge></TableCell>
                <TableCell className="text-right">{item.marketplace_fee_percent}%</TableCell>
                <TableCell className="text-right">${item.flat_fee}</TableCell>
                <TableCell className="text-right">{item.ads_fee_percent}%</TableCell>
                <TableCell className="text-right">${item.withdrawal_fee}</TableCell>
                <TableCell className="text-right">{item.tax_percent}%</TableCell>
                <TableCell className="text-right space-x-2">
                   <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
