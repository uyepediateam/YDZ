'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Expense } from '@/types';
import { getExpenses, createExpense, deleteExpense } from '@/actions/finance';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';

export default function ExpensesPage() {
  const [expenses, setExpenses] = React.useState<Expense[]>([]);
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const fetchExpenses = async () => {
      const data = await getExpenses();
      setExpenses(data);
  };

  React.useEffect(() => {
      fetchExpenses();
  }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);
      const formData = new FormData(e.currentTarget);
      await createExpense(formData);
      setLoading(false);
      setIsAddOpen(false);
      fetchExpenses();
  };

  const handleDelete = async (id: string) => {
      if (confirm('Delete this expense?')) {
          await deleteExpense(id);
          fetchExpenses();
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Operating Expenses</h1>
          <p className="text-muted-foreground">Track subscriptions, salaries, marketing, etc.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Add Expense
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Log New Expense</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Title</Label>
                        <Input name="title" required placeholder="e.g. AWS Bill" />
                    </div>
                    <div className="space-y-2">
                        <Label>Category</Label>
                        <Select name="category" defaultValue="SOFTWARE">
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="SOFTWARE">Software / SaaS</SelectItem>
                                <SelectItem value="MARKETING">Marketing / Ads</SelectItem>
                                <SelectItem value="SALARIES">Salaries / Labor</SelectItem>
                                <SelectItem value="OFFICE">Office / Hardware</SelectItem>
                                <SelectItem value="MISC">Miscellaneous</SelectItem>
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
                        <Input name="notes" placeholder="Optional details..." />
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading}>Save Expense</Button>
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
              <TableHead>Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Notes</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="text-muted-foreground">
                    {format(new Date(item.date), 'MMM d, yyyy')}
                </TableCell>
                <TableCell className="font-medium">{item.title}</TableCell>
                <TableCell><span className="text-xs border px-2 py-1 rounded-full">{item.category}</span></TableCell>
                <TableCell className="text-muted-foreground text-sm">{item.notes}</TableCell>
                <TableCell className="text-right text-red-600 font-medium">-${item.amount.toFixed(2)}</TableCell>
                <TableCell className="text-right space-x-2">
                   <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
             {expenses.length === 0 && (
                <TableRow>
                    <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                        No expenses logged.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
