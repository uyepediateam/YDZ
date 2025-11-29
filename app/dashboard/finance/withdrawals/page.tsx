'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Withdrawal, Channel } from '@/types';
import { getWithdrawals, createWithdrawal } from '@/actions/finance';
import { getChannels } from '@/actions/channels';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';

export default function WithdrawalsPage() {
  const [withdrawals, setWithdrawals] = React.useState<Withdrawal[]>([]);
  const [channels, setChannels] = React.useState<Channel[]>([]);
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const fetchData = async () => {
      const [w, c] = await Promise.all([getWithdrawals(), getChannels()]);
      setWithdrawals(w);
      setChannels(c);
  };

  React.useEffect(() => {
      fetchData();
  }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);
      const formData = new FormData(e.currentTarget);
      await createWithdrawal(formData);
      setLoading(false);
      setIsAddOpen(false);
      fetchData();
  };

  const getChannelName = (id: string) => channels.find(c => c.id === id)?.name || id;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Withdrawals</h1>
          <p className="text-muted-foreground">Log funds moved from Sales Channels to Bank/Cash.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Log Withdrawal
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Log Withdrawal</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                    <div className="space-y-2">
                        <Label>From Channel</Label>
                        <Select name="channel_id" required>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Channel..." />
                            </SelectTrigger>
                            <SelectContent>
                                {channels.map(c => (
                                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-2">
                            <Label>Amount ($)</Label>
                            <Input name="amount" type="number" step="0.01" required />
                        </div>
                        <div className="space-y-2">
                            <Label>Date</Label>
                            <Input name="date" type="date" defaultValue={new Date().toISOString().split('T')[0]} required />
                        </div>
                    </div>
                     <div className="space-y-2">
                        <Label>Notes</Label>
                        <Input name="notes" placeholder="Transaction ID, etc..." />
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading}>Confirm Withdrawal</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Channel</TableHead>
              <TableHead>Notes</TableHead>
              <TableHead className="text-right">Amount Withdrawn</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {withdrawals.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="text-muted-foreground">
                    {format(new Date(item.date), 'MMM d, yyyy')}
                </TableCell>
                <TableCell className="font-medium">{getChannelName(item.channel_id)}</TableCell>
                <TableCell className="text-muted-foreground text-sm">{item.notes}</TableCell>
                <TableCell className="text-right text-green-600 font-medium">+${item.amount.toFixed(2)}</TableCell>
              </TableRow>
            ))}
             {withdrawals.length === 0 && (
                <TableRow>
                    <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                        No withdrawals recorded.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
