'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { MOCK_PRODUCTS } from '@/lib/db/mock-data';

export default function ItemsInventoryPage() {
  const [searchTerm, setSearchTerm] = React.useState('');

  const items = MOCK_PRODUCTS.filter(p => p.type === 'GAME_ITEM')
     .filter(p => p.game_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  p.item_name?.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Game Items</h1>
          <p className="text-muted-foreground">Manage stock for items (Currency, Skins, etc.)</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Item
        </Button>
      </div>

      <div className="flex items-center space-x-2">
         <div className="relative w-full max-w-sm">
           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
           <Input
              placeholder="Search by Item name..."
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
              <TableHead>Item Name</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead className="text-right">Modal (Unit)</TableHead>
              <TableHead className="text-right">Rec. Sell (Unit)</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.game_title}</TableCell>
                <TableCell>{item.item_name}</TableCell>
                <TableCell>{item.sku}</TableCell>
                <TableCell>{item.supplier}</TableCell>
                <TableCell>
                    <Badge variant="outline">{item.stock_quantity}</Badge>
                </TableCell>
                <TableCell className="text-right">${item.modal_price}</TableCell>
                <TableCell className="text-right">${item.sell_price_recommendation}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm">Edit</Button>
                </TableCell>
              </TableRow>
            ))}
             {items.length === 0 && (
                <TableRow>
                    <TableCell colSpan={8} className="text-center h-24 text-muted-foreground">
                        No items found.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
