'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Product, CurrencyCode } from '@/types';
import { getProducts, createProduct, deleteProduct } from '@/actions/inventory';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function ItemsInventoryPage() {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [items, setItems] = React.useState<Product[]>([]);
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const fetchItems = async () => {
      const data = await getProducts('GAME_ITEM');
      setItems(data);
  };

  React.useEffect(() => {
      fetchItems();
  }, []);

  const filteredItems = items.filter(p => p.game_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  p.item_name?.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);
      const formData = new FormData(e.currentTarget);
      formData.append('type', 'GAME_ITEM');
      await createProduct(formData);
      setLoading(false);
      setIsAddOpen(false);
      fetchItems();
  };

  const handleDelete = async (id: string) => {
      if (confirm('Are you sure?')) {
          await deleteProduct(id);
          fetchItems();
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Game Items</h1>
          <p className="text-muted-foreground">Manage stock for items (Currency, Skins, etc.)</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Add Item
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add New Item</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Game Title</Label>
                            <Input name="game_title" required placeholder="e.g. Roblox" />
                        </div>
                        <div className="space-y-2">
                            <Label>Item Name</Label>
                            <Input name="item_name" required placeholder="e.g. 1000 Robux" />
                        </div>
                        <div className="space-y-2">
                            <Label>Category</Label>
                            <Input name="category" placeholder="Currency" />
                        </div>
                        <div className="space-y-2">
                            <Label>SKU</Label>
                            <Input name="sku" required />
                        </div>
                        <div className="space-y-2">
                            <Label>Supplier</Label>
                            <Input name="supplier" required />
                        </div>
                        <div className="space-y-2">
                            <Label>Stock Qty</Label>
                            <Input name="stock_quantity" type="number" required />
                        </div>
                         <div className="space-y-2">
                            <Label>Buy Price (IDR)</Label>
                            <Input name="buy_price_idr" type="number" required placeholder="in Rupiah" />
                        </div>
                         <div className="space-y-2">
                            <Label>Sell Price (Original)</Label>
                            <div className="flex space-x-2">
                                <Input name="sale_price_original" type="number" step="0.01" required placeholder="Amount" />
                                <Select name="currency" defaultValue="USD">
                                    <SelectTrigger className="w-[80px]">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="IDR">IDR</SelectItem>
                                        <SelectItem value="USD">USD</SelectItem>
                                        <SelectItem value="SGD">SGD</SelectItem>
                                        <SelectItem value="MYR">MYR</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading}>Save Item</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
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
              <TableHead>Stock</TableHead>
              <TableHead className="text-right">Buy (IDR)</TableHead>
              <TableHead className="text-right">Sell (Orig)</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredItems.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.game_title}</TableCell>
                <TableCell>{item.item_name}</TableCell>
                <TableCell>
                    <Badge variant={item.stock_quantity && item.stock_quantity > 0 ? "outline" : "destructive"}>
                        {item.stock_quantity}
                    </Badge>
                </TableCell>
                <TableCell className="text-right">Rp {item.buy_price_idr?.toLocaleString()}</TableCell>
                <TableCell className="text-right">{item.sale_price_original} {item.currency}</TableCell>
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
