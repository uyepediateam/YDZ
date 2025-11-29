'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { MOCK_PRODUCTS } from '@/lib/db/mock-data';

export default function ServicesInventoryPage() {
  const [searchTerm, setSearchTerm] = React.useState('');

  const services = MOCK_PRODUCTS.filter(p => p.type === 'DIGITAL_SERVICE')
    .filter(p => p.service_name?.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Digital Services</h1>
          <p className="text-muted-foreground">Manage services (Gmail, VPS, SEO, etc.)</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Service
        </Button>
      </div>

       <div className="flex items-center space-x-2">
         <div className="relative w-full max-w-sm">
           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
           <Input
              placeholder="Search services..."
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
              <TableHead className="text-right">Modal</TableHead>
              <TableHead className="text-right">Rec. Sell</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.map((service) => (
              <TableRow key={service.id}>
                <TableCell className="font-medium">{service.service_name}</TableCell>
                <TableCell>{service.category}</TableCell>
                <TableCell>
                    <Badge variant={service.delivery_method === 'INSTANT' ? 'success' : 'default'}>
                        {service.delivery_method}
                    </Badge>
                </TableCell>
                <TableCell>{service.supplier}</TableCell>
                <TableCell className="text-right">${service.modal_price}</TableCell>
                <TableCell className="text-right">${service.sell_price_recommendation}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm">Edit</Button>
                </TableCell>
              </TableRow>
            ))}
             {services.length === 0 && (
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
