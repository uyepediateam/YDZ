'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Product } from '@/types';
import { getProducts, createProduct, deleteProduct } from '@/actions/inventory';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function ServicesInventoryPage() {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [services, setServices] = React.useState<Product[]>([]);
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const fetchServices = async () => {
      const data = await getProducts('DIGITAL_SERVICE');
      setServices(data);
  };

  React.useEffect(() => {
      fetchServices();
  }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);
      const formData = new FormData(e.currentTarget);
      formData.append('type', 'DIGITAL_SERVICE');
      await createProduct(formData);
      setLoading(false);
      setIsAddOpen(false);
      fetchServices();
  };

  const handleDelete = async (id: string) => {
      if (confirm('Are you sure?')) {
          await deleteProduct(id);
          fetchServices();
      }
  };

  const filteredServices = services.filter(p => p.service_name?.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Digital Services</h1>
          <p className="text-muted-foreground">Manage services (Boosting, Top-up, Aged Emails, etc.)</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Add Service
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add New Service</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Service Name</Label>
                            <Input name="service_name" required placeholder="e.g. Gmail 2018" />
                        </div>
                        <div className="space-y-2">
                            <Label>Category</Label>
                            <Input name="category" placeholder="Email" />
                        </div>
                        <div className="space-y-2">
                            <Label>Delivery Method</Label>
                            <Input name="delivery_method" placeholder="INSTANT or MANUAL" />
                        </div>
                        <div className="space-y-2">
                            <Label>Supplier</Label>
                            <Input name="supplier" required />
                        </div>
                         <div className="space-y-2">
                            <Label>Buy Price (IDR)</Label>
                            <Input name="buy_price_idr" type="number" step="0.01" required />
                        </div>
                         <div className="space-y-2">
                            <Label>Sell Price</Label>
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
                        <Button type="submit" disabled={loading}>Save Service</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2">
         <div className="relative w-full max-w-sm">
           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
           <Input
              placeholder="Search by Service name..."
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
              <TableHead>Service Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Delivery</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead className="text-right">Buy (IDR)</TableHead>
              <TableHead className="text-right">Sell (Orig)</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredServices.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.service_name}</TableCell>
                <TableCell>{item.category}</TableCell>
                <TableCell>{item.delivery_method}</TableCell>
                <TableCell>{item.supplier}</TableCell>
                <TableCell className="text-right">Rp {item.buy_price_idr?.toLocaleString()}</TableCell>
                <TableCell className="text-right">{item.sale_price_original} {item.currency}</TableCell>
                <TableCell className="text-right space-x-2">
                   <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
             {filteredServices.length === 0 && (
                <TableRow>
                    <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                        No services found.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
