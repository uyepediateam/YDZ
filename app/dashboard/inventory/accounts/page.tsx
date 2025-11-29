'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { MOCK_PRODUCTS } from '@/lib/db/mock-data';
import { Product } from '@/types';

export default function AccountsInventoryPage() {
  const [searchTerm, setSearchTerm] = React.useState('');

  // Filter for Accounts only
  const accounts = MOCK_PRODUCTS.filter(p => p.type === 'GAME_ACCOUNT')
    .filter(p => p.game_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                 p.account_id?.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Game Accounts</h1>
          <p className="text-muted-foreground">Manage inventory for accounts (COC, Roblox, etc.)</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Account
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative w-full max-w-sm">
           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
           <Input
              placeholder="Search by Game or Account ID..."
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
              <TableHead>Supplier</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Modal</TableHead>
              <TableHead className="text-right">Rec. Sell</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {accounts.map((account) => (
              <TableRow key={account.id}>
                <TableCell className="font-medium">{account.game_title}</TableCell>
                <TableCell>{account.account_id}</TableCell>
                <TableCell>{account.category}</TableCell>
                <TableCell>{account.supplier}</TableCell>
                <TableCell>
                  <Badge variant={account.status === 'READY' ? 'success' : account.status === 'SOLD' ? 'secondary' : 'warning'}>
                    {account.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">${account.modal_price}</TableCell>
                <TableCell className="text-right">${account.sell_price_recommendation}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm">Edit</Button>
                </TableCell>
              </TableRow>
            ))}
            {accounts.length === 0 && (
                <TableRow>
                    <TableCell colSpan={8} className="text-center h-24 text-muted-foreground">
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
