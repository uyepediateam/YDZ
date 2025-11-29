'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Trash2, Eye, EyeOff, Lock } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Product } from '@/types';
import { getProducts, createProduct, deleteProduct, revealSecret } from '@/actions/inventory';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

export default function AccountsInventoryPage() {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [accounts, setAccounts] = React.useState<Product[]>([]);
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  // State for revealed secrets
  const [revealed, setRevealed] = React.useState<Record<string, string>>({});

  const fetchAccounts = async () => {
      const data = await getProducts('GAME_ACCOUNT');
      setAccounts(data);
  };

  React.useEffect(() => {
      fetchAccounts();
  }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);
      const formData = new FormData(e.currentTarget);
      formData.append('type', 'GAME_ACCOUNT');
      await createProduct(formData);
      setLoading(false);
      setIsAddOpen(false);
      fetchAccounts();
  };

  const handleDelete = async (id: string) => {
      if (confirm('Are you sure?')) {
          await deleteProduct(id);
          fetchAccounts();
      }
  };

  const handleReveal = async (id: string, field: 'account_password' | 'email_password' | 'notes') => {
      const key = `${id}-${field}`;
      if (revealed[key]) {
          // toggle off
          const newRevealed = { ...revealed };
          delete newRevealed[key];
          setRevealed(newRevealed);
          return;
      }

      const res = await revealSecret(id, field);
      if (res.error) {
          alert(res.error);
      } else {
          setRevealed(prev => ({ ...prev, [key]: res.secret || 'Empty' }));
      }
  };

  const filteredAccounts = accounts.filter(p =>
      p.game_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.account_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Game Accounts</h1>
          <p className="text-muted-foreground">Manage accounts (TH14, Ranked Accounts, etc.)</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Add Account
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Add New Account</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Game Title</Label>
                            <Input name="game_title" required placeholder="Clash of Clans" />
                        </div>
                        <div className="space-y-2">
                            <Label>Category</Label>
                            <Input name="category" placeholder="TH14" />
                        </div>
                        <div className="space-y-2">
                            <Label>Account ID (Public)</Label>
                            <Input name="account_id" required placeholder="COC-123" />
                        </div>
                         <div className="space-y-2">
                            <Label>Account Password</Label>
                            <Input name="account_password" type="password" placeholder="Encrypted..." />
                        </div>
                        <div className="space-y-2">
                            <Label>Email Login</Label>
                            <Input name="email" placeholder="user@gmail.com" />
                        </div>
                        <div className="space-y-2">
                            <Label>Email Password</Label>
                            <Input name="email_password" type="password" placeholder="Encrypted..." />
                        </div>
                         <div className="space-y-2">
                            <Label>Modal Price ($)</Label>
                            <Input name="modal_price" type="number" step="0.01" required />
                        </div>
                         <div className="space-y-2">
                            <Label>Sell Rec. ($)</Label>
                            <Input name="sell_price_recommendation" type="number" step="0.01" required />
                        </div>
                        <div className="col-span-2 space-y-2">
                            <Label>Supplier</Label>
                            <Input name="supplier" required />
                        </div>
                        <div className="col-span-2 space-y-2">
                            <Label>Secure Notes</Label>
                            <Input name="notes" placeholder="Secret questions, backup codes..." />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading}>Save Account</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2">
         <div className="relative w-full max-w-sm">
           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
           <Input
              placeholder="Search by Game or ID..."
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
              <TableHead>Game</TableHead>
              <TableHead>Account ID</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Credentials</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAccounts.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.game_title}</TableCell>
                <TableCell>{item.account_id}</TableCell>
                <TableCell>{item.category}</TableCell>
                <TableCell>
                    <div className="flex flex-col space-y-1 text-xs">
                        <div className="flex items-center space-x-1">
                            <span className="text-muted-foreground w-12">Pass:</span>
                            {revealed[`${item.id}-account_password`] ? (
                                <span className="font-mono bg-slate-100 px-1 rounded">{revealed[`${item.id}-account_password`]}</span>
                            ) : (
                                <span className="text-muted-foreground">•••••••</span>
                            )}
                             <button onClick={() => handleReveal(item.id, 'account_password')} className="text-slate-400 hover:text-slate-600">
                                {revealed[`${item.id}-account_password`] ? <EyeOff size={12}/> : <Eye size={12}/>}
                             </button>
                        </div>
                        {item.email && (
                            <div className="flex items-center space-x-1">
                                <span className="text-muted-foreground w-12">Email:</span>
                                <span>{item.email}</span>
                            </div>
                        )}
                    </div>
                </TableCell>
                <TableCell>
                    <Badge variant={item.status === 'READY' ? 'default' : 'secondary'}>{item.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                    <div className="text-sm font-medium">${item.sell_price_recommendation}</div>
                    <div className="text-xs text-muted-foreground">Modal: ${item.modal_price}</div>
                </TableCell>
                <TableCell className="text-right space-x-2">
                   <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
             {filteredAccounts.length === 0 && (
                <TableRow>
                    <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                        No accounts found.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
