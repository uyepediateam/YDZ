'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Customer } from '@/types';
import { getCustomers, createCustomer } from '@/actions/customers';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';

export default function CustomersPage() {
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const fetchCustomers = async () => {
      const data = await getCustomers();
      setCustomers(data);
  };

  React.useEffect(() => {
      fetchCustomers();
  }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);
      const formData = new FormData(e.currentTarget);
      await createCustomer(formData);
      setLoading(false);
      setIsAddOpen(false);
      fetchCustomers();
  };

  const filtered = customers.filter(c =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.marketplace_username?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Customer CRM</h1>
          <p className="text-muted-foreground">Manage customer profiles and history.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Add Customer
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>New Customer Profile</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Full Name</Label>
                            <Input name="name" required placeholder="John Doe" />
                        </div>
                        <div className="space-y-2">
                            <Label>Marketplace Username</Label>
                            <Input name="marketplace_username" placeholder="johndoe123" />
                        </div>
                        <div className="space-y-2">
                            <Label>Platform Source</Label>
                            <Input name="platform_source" placeholder="e.g. Shopee" />
                        </div>
                        <div className="space-y-2">
                            <Label>WhatsApp</Label>
                            <Input name="whatsapp" placeholder="628..." />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label>Notes</Label>
                        <Input name="notes" placeholder="Preferences, etc..." />
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading}>Save Profile</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2">
         <div className="relative w-full max-w-sm">
           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
           <Input
              placeholder="Search customers..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
           />
        </div>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Marketplace ID</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>WhatsApp</TableHead>
              <TableHead>Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell>{c.marketplace_username || '-'}</TableCell>
                <TableCell>{c.platform_source}</TableCell>
                <TableCell>{c.whatsapp || '-'}</TableCell>
                <TableCell className="text-muted-foreground">
                    {format(new Date(c.created_at), 'MMM d, yyyy')}
                </TableCell>
              </TableRow>
            ))}
             {filtered.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                        No customers found.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
