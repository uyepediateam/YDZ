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
import { getCurrencyRates } from '@/actions/settings';
import { getCustomers } from '@/actions/customers';
import { Channel, Product, CurrencyRate, Customer } from '@/types';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export default function NewSalePage() {
  const router = useRouter();
  const [channels, setChannels] = React.useState<Channel[]>([]);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [rates, setRates] = React.useState<CurrencyRate[]>([]);
  const [customers, setCustomers] = React.useState<Customer[]>([]);

  const [loading, setLoading] = React.useState(false);
  const [saleType, setSaleType] = React.useState('inventory');

  // Form State
  const [selectedChannelId, setSelectedChannelId] = React.useState('');
  const [selectedProductId, setSelectedProductId] = React.useState('');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [selectedCustomerId, setSelectedCustomerId] = React.useState('');

  const [currency, setCurrency] = React.useState('IDR');
  const [exchangeRate, setExchangeRate] = React.useState(1);
  const [originalAmount, setOriginalAmount] = React.useState(0);
  const [quantity, setQuantity] = React.useState(1);
  const [manualCostIDR, setManualCostIDR] = React.useState(0);

  React.useEffect(() => {
    const init = async () => {
        const [c, p, r, cust] = await Promise.all([
            getChannels(),
            getProducts(),
            getCurrencyRates(),
            getCustomers()
        ]);
        setChannels(c);
        // Available products
        setProducts(p.filter(x => x.status !== 'SOLD' || (x.type === 'GAME_ITEM' && x.stock_quantity && x.stock_quantity > 0)));
        setRates(r);
        setCustomers(cust);
    };
    init();
  }, []);

  // Auto-set Currency based on Channel
  React.useEffect(() => {
      const channel = channels.find(c => c.id === selectedChannelId);
      if (channel) {
          setCurrency(channel.default_currency);
      }
  }, [selectedChannelId, channels]);

  // Auto-set Rate based on Currency
  React.useEffect(() => {
      const rateObj = rates.find(r => r.code === currency);
      if (rateObj) {
          setExchangeRate(rateObj.rate_to_idr);
      } else {
          setExchangeRate(1); // Default for IDR or unknown
      }
  }, [currency, rates]);

  // Auto-set Price from Product
  React.useEffect(() => {
      const product = products.find(p => p.id === selectedProductId);
      if (product) {
          // If currency matches product currency, use sale_price_original
          if (product.currency === currency) {
              setOriginalAmount(product.sale_price_original);
          } else {
              // Reset if mismatch, or could implement cross-conversion if needed
              setOriginalAmount(0);
          }
      }
  }, [selectedProductId, products, currency]);

  // Calculations
  const selectedChannel = channels.find(c => c.id === selectedChannelId);
  const selectedProduct = products.find(p => p.id === selectedProductId);

  const calculateStats = () => {
      if (!selectedChannel) return null;

      const grossIDR = originalAmount * exchangeRate * quantity;

      // Fees (IDR)
      const mktFee = (grossIDR * selectedChannel.marketplace_fee_percent) / 100;
      const adsFee = (grossIDR * selectedChannel.ads_fee_percent) / 100;
      const tax = (grossIDR * selectedChannel.tax_percent) / 100;
      // Flat fee assumption: if channel default currency is not IDR, maybe convert?
      // For now assume flat fee is small or handled.
      // Let's treat flat fee as IDR for simplicity in visualization or convert if we had currency metadata on channel fees.
      // Based on service logic: flat fee is converted using transaction rate.
      const flatFee = (selectedChannel.flat_fee * exchangeRate) * quantity;
      const withdrawalFee = (grossIDR * (selectedChannel.withdrawal_fee_percent || 0)) / 100 + (selectedChannel.withdrawal_fee || 0);

      const totalFees = mktFee + adsFee + tax + flatFee + withdrawalFee;

      const netRevenue = grossIDR - totalFees;

      const costIDR = saleType === 'inventory' && selectedProduct ? selectedProduct.buy_price_idr : manualCostIDR;
      const totalCOGS = costIDR * quantity;

      const profit = netRevenue - totalCOGS;

      return { grossIDR, totalFees, netRevenue, totalCOGS, profit };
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
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
          <h1 className="text-3xl font-bold tracking-tight">Record New Sale</h1>
          <p className="text-muted-foreground">Log a transaction manually or from inventory.</p>
      </div>

      <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* LEFT COLUMN: INPUTS */}
              <div className="lg:col-span-2 space-y-6">
                  <Card>
                      <CardHeader>
                          <CardTitle>Sale Details</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                          {/* Sale Type */}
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

                          <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                  <Label>Sales Channel</Label>
                                  <Select name="channel_id" onValueChange={setSelectedChannelId} required>
                                      <SelectTrigger>
                                          <SelectValue placeholder="Select Channel..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                          {channels.map(c => (
                                              <SelectItem key={c.id} value={c.id}>{c.name} ({c.default_currency})</SelectItem>
                                          ))}
                                      </SelectContent>
                                  </Select>
                              </div>

                              <div className="space-y-2">
                                  <Label>Customer</Label>
                                  <div className="flex space-x-2">
                                      <Select name="customer_id" onValueChange={setSelectedCustomerId}>
                                          <SelectTrigger className="w-full">
                                              <SelectValue placeholder="Select Customer..." />
                                          </SelectTrigger>
                                          <SelectContent>
                                              {customers.map(c => (
                                                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                              ))}
                                          </SelectContent>
                                      </Select>
                                      <Link href="/dashboard/customers">
                                          <Button type="button" variant="outline" size="icon"><Plus className="h-4 w-4" /></Button>
                                      </Link>
                                  </div>
                              </div>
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
                                                  {p.game_title} - {p.item_name || p.account_id} (Buy: {p.buy_price_idr.toLocaleString()} IDR)
                                              </SelectItem>
                                          ))}
                                      </SelectContent>
                                  </Select>
                              </div>
                          ) : (
                              <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                      <Label>Product Name</Label>
                                      <Input name="manual_product_name" required placeholder="e.g. Custom Service" />
                                  </div>
                                  <div className="space-y-2">
                                      <Label>Cost (IDR)</Label>
                                      <Input
                                        name="manual_cost_idr"
                                        type="number"
                                        value={manualCostIDR}
                                        onChange={e => setManualCostIDR(parseFloat(e.target.value))}
                                        required
                                      />
                                  </div>
                              </div>
                          )}

                          <div className="grid grid-cols-2 gap-4 border-t pt-4">
                              <div className="space-y-2">
                                  <Label>Currency</Label>
                                  <Select name="currency" value={currency} onValueChange={setCurrency}>
                                      <SelectTrigger>
                                          <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                          {rates.map(r => (
                                              <SelectItem key={r.code} value={r.code}>{r.code}</SelectItem>
                                          ))}
                                      </SelectContent>
                                  </Select>
                              </div>
                              <div className="space-y-2">
                                  <Label>Exchange Rate (to IDR)</Label>
                                  <Input
                                    name="exchange_rate_used"
                                    type="number"
                                    value={exchangeRate}
                                    onChange={e => setExchangeRate(parseFloat(e.target.value))}
                                  />
                                  <p className="text-xs text-muted-foreground">
                                      Editable. System Rate: {rates.find(r => r.code === currency)?.rate_to_idr}
                                  </p>
                              </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                  <Label>Sale Price (Original Currency)</Label>
                                  <Input
                                    name="original_amount"
                                    type="number"
                                    step="0.01"
                                    value={originalAmount}
                                    onChange={e => setOriginalAmount(parseFloat(e.target.value))}
                                    required
                                  />
                              </div>
                              <div className="space-y-2">
                                  <Label>Quantity</Label>
                                  <Input
                                    name="quantity"
                                    type="number"
                                    value={quantity}
                                    onChange={e => setQuantity(parseInt(e.target.value))}
                                    required
                                  />
                              </div>
                          </div>
                      </CardContent>
                  </Card>
              </div>

              {/* RIGHT COLUMN: PREVIEW */}
              <div className="space-y-6">
                  <Card className="bg-slate-50 border-slate-200">
                      <CardHeader>
                          <CardTitle className="text-lg">Financial Breakdown (IDR)</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                          {!stats ? (
                              <div className="text-sm text-muted-foreground">Select a channel to see breakdown.</div>
                          ) : (
                              <>
                                  <div className="space-y-2 text-sm border-b pb-4">
                                      <div className="flex justify-between">
                                          <span className="text-muted-foreground">Gross Sale:</span>
                                          <span className="font-medium">Rp {stats.grossIDR.toLocaleString()}</span>
                                      </div>
                                      <div className="flex justify-between text-red-600">
                                          <span>Total Fees:</span>
                                          <span>-Rp {stats.totalFees.toLocaleString()}</span>
                                      </div>
                                       <div className="flex justify-between text-slate-500">
                                          <span>COGS (Cost):</span>
                                          <span>-Rp {stats.totalCOGS.toLocaleString()}</span>
                                      </div>
                                  </div>

                                  <div className="pt-2 flex justify-between items-center">
                                      <span className="font-bold text-lg">Net Profit:</span>
                                      <span className={`text-xl font-bold ${stats.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                          Rp {stats.profit.toLocaleString()}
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
