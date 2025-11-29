'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { getChannels } from '@/actions/channels';
import { getProducts } from '@/actions/inventory';
import { recordSale } from '@/actions/sales';
import { Channel, Product } from '@/types';
import { useRouter } from 'next/navigation';

export default function NewSalePage() {
  const router = useRouter();
  const [channels, setChannels] = React.useState<Channel[]>([]);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [saleType, setSaleType] = React.useState('inventory');

  // Form State for Calculation
  const [selectedChannelId, setSelectedChannelId] = React.useState('');
  const [selectedProductId, setSelectedProductId] = React.useState('');
  const [soldPrice, setSoldPrice] = React.useState(0);
  const [quantity, setQuantity] = React.useState(1);
  const [manualCost, setManualCost] = React.useState(0);

  // Derived
  const selectedChannel = channels.find(c => c.id === selectedChannelId);
  const selectedProduct = products.find(p => p.id === selectedProductId);

  React.useEffect(() => {
    const init = async () => {
        const [c, p] = await Promise.all([getChannels(), getProducts()]);
        // Filter out SOLD items if inventory sale
        const available = p.filter(x => x.status !== 'SOLD' || (x.type === 'GAME_ITEM' && x.stock_quantity && x.stock_quantity > 0));
        setChannels(c);
        setProducts(available);
    };
    init();
  }, []);

  // Set default price when product selected
  React.useEffect(() => {
      if (selectedProduct) {
          setSoldPrice(selectedProduct.sell_price_recommendation);
      }
  }, [selectedProduct]);

  // Real-time calculation
  const calculateStats = () => {
      if (!selectedChannel) return null;

      const cost = saleType === 'inventory' && selectedProduct ? selectedProduct.modal_price : manualCost;
      const gross = soldPrice * quantity;

      const mktFee = (gross * selectedChannel.marketplace_fee_percent) / 100;
      const adsFee = (gross * selectedChannel.ads_fee_percent) / 100;
      const tax = (gross * selectedChannel.tax_percent) / 100;
      const fees = mktFee + adsFee + tax + selectedChannel.flat_fee + selectedChannel.withdrawal_fee;

      const net = gross - fees;
      const profit = net - (cost * quantity);

      return { fees, net, profit, costTotal: cost * quantity };
  };

  const stats = calculateStats();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);
      const formData = new FormData(e.currentTarget);
      formData.append('sale_type', saleType);

      const res = await recordSale(formData);
      if (res.error) {
          alert(res.error);
      } else {
          router.push('/dashboard/sales/history');
      }
      setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
          <h1 className="text-3xl font-bold tracking-tight">Record New Sale</h1>
          <p className="text-muted-foreground">Log a transaction manually or from inventory.</p>
      </div>

      <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* LEFT COLUMN: INPUTS */}
              <div className="md:col-span-2 space-y-6">
                  <Card>
                      <CardHeader>
                          <CardTitle>Sale Details</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                          <RadioGroup defaultValue="inventory" onValueChange={setSaleType} className="flex space-x-4 mb-4">
                              <div className="flex items-center space-x-2">
                                  <RadioGroupItem value="inventory" id="r1" />
                                  <Label htmlFor="r1">From Inventory</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                  <RadioGroupItem value="manual" id="r2" />
                                  <Label htmlFor="r2">Custom / Manual</Label>
                              </div>
                          </RadioGroup>

                          <div className="space-y-2">
                              <Label>Sales Channel</Label>
                              <Select name="channel_id" onValueChange={setSelectedChannelId} required>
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

                          {saleType === 'inventory' ? (
                              <div className="space-y-2">
                                  <Label>Product</Label>
                                  <Select name="product_id" onValueChange={setSelectedProductId} required>
                                      <SelectTrigger>
                                          <SelectValue placeholder="Select Product..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                          {products.map(p => (
                                              <SelectItem key={p.id} value={p.id}>
                                                  {p.game_title} - {p.account_id || p.item_name || p.service_name} (${p.sell_price_recommendation})
                                              </SelectItem>
                                          ))}
                                      </SelectContent>
                                  </Select>
                              </div>
                          ) : (
                              <>
                                <div className="space-y-2">
                                    <Label>Item Name</Label>
                                    <Input name="manual_product_name" required placeholder="Description of what was sold" />
                                </div>
                                <div className="space-y-2">
                                    <Label>Cost per Unit ($)</Label>
                                    <Input name="manual_cost" type="number" step="0.01" onChange={e => setManualCost(parseFloat(e.target.value) || 0)} required />
                                </div>
                                <div className="space-y-2">
                                    <Label>Customer Name</Label>
                                    <Input name="customer_name" placeholder="Optional" />
                                </div>
                              </>
                          )}

                          <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                  <Label>Sold Price (Unit) $</Label>
                                  <Input name="sold_price" type="number" step="0.01" value={soldPrice} onChange={e => setSoldPrice(parseFloat(e.target.value) || 0)} required />
                              </div>
                              <div className="space-y-2">
                                  <Label>Quantity</Label>
                                  <Input name="quantity" type="number" value={quantity} onChange={e => setQuantity(parseInt(e.target.value) || 1)} required />
                              </div>
                          </div>
                      </CardContent>
                  </Card>
              </div>

              {/* RIGHT COLUMN: PREVIEW */}
              <div className="space-y-6">
                  <Card className="bg-slate-50 border-slate-200">
                      <CardHeader>
                          <CardTitle className="text-lg">Profit Preview</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                          {!stats ? (
                              <div className="text-sm text-muted-foreground">Select a channel to see breakdown.</div>
                          ) : (
                              <>
                                  <div className="flex justify-between text-sm">
                                      <span>Gross Sales:</span>
                                      <span className="font-medium">${(soldPrice * quantity).toFixed(2)}</span>
                                  </div>
                                  <div className="flex justify-between text-sm text-red-600">
                                      <span>Total Fees:</span>
                                      <span>-${stats.fees.toFixed(2)}</span>
                                  </div>
                                   <div className="flex justify-between text-sm text-slate-500">
                                      <span>COGS (Cost):</span>
                                      <span>-${stats.costTotal.toFixed(2)}</span>
                                  </div>
                                  <div className="pt-4 border-t flex justify-between items-center">
                                      <span className="font-bold">Net Profit:</span>
                                      <span className={`text-xl font-bold ${stats.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                          ${stats.profit.toFixed(2)}
                                      </span>
                                  </div>
                              </>
                          )}
                           <Button className="w-full mt-6" type="submit" disabled={loading || !selectedChannelId}>
                                {loading ? 'Processing...' : 'Confirm Sale'}
                           </Button>
                      </CardContent>
                  </Card>
              </div>
          </div>
      </form>
    </div>
  );
}
