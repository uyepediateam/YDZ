'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { MOCK_CHANNELS, MOCK_PRODUCTS } from '@/lib/db/mock-data';
import { calculateProfit } from '@/lib/logic/finance';
import { Channel, Product } from '@/types';
import { useRouter } from 'next/navigation';

export default function NewSalePage() {
  const router = useRouter();
  const [mode, setMode] = useState<'AUTO' | 'MANUAL'>('AUTO');
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [selectedChannelId, setSelectedChannelId] = useState<string>('');
  const [soldPrice, setSoldPrice] = useState<number>(0);
  const [manualModal, setManualModal] = useState<number>(0);

  // Computed values
  const selectedProduct = MOCK_PRODUCTS.find(p => p.id === selectedProductId);
  const selectedChannel = MOCK_CHANNELS.find(c => c.id === selectedChannelId);

  const modal = mode === 'AUTO' && selectedProduct ? selectedProduct.modal_price : manualModal;

  const profitData = selectedChannel && soldPrice > 0
    ? calculateProfit(soldPrice, modal, selectedChannel)
    : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // In a real app, this would call a Server Action to save the order
    // For now we just alert and redirect
    alert(`Order Created! Profit: $${profitData?.profit.toFixed(2)}`);
    router.push('/dashboard/sales/history');
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">New Sale</h1>
        <div className="flex space-x-2">
            <Button
                variant={mode === 'AUTO' ? 'default' : 'outline'}
                onClick={() => setMode('AUTO')}
            >
                Auto (From Inventory)
            </Button>
            <Button
                variant={mode === 'MANUAL' ? 'default' : 'outline'}
                onClick={() => setMode('MANUAL')}
            >
                Manual Entry
            </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle>Order Details</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === 'AUTO' ? (
                        <div className="space-y-2">
                            <Label>Select Product</Label>
                            <Select
                                options={[{label: 'Select Product...', value: ''}, ...MOCK_PRODUCTS.filter(p => p.status === 'READY').map(p => ({
                                    label: `${p.game_title} - ${p.account_id || p.item_name || p.service_name} ($${p.modal_price})`,
                                    value: p.id
                                }))]}
                                value={selectedProductId}
                                onChange={(e) => setSelectedProductId(e.target.value)}
                            />
                        </div>
                    ) : (
                         <div className="space-y-4">
                            <div className="space-y-2">
                                <Label>Product Description</Label>
                                <Input placeholder="e.g. Custom Service" required />
                            </div>
                            <div className="space-y-2">
                                <Label>Modal Price (Cost)</Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={manualModal}
                                    onChange={(e) => setManualModal(parseFloat(e.target.value))}
                                    required
                                />
                            </div>
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label>Sales Channel</Label>
                        <Select
                            options={[{label: 'Select Channel...', value: ''}, ...MOCK_CHANNELS.map(c => ({
                                label: c.name,
                                value: c.id
                            }))]}
                            value={selectedChannelId}
                            onChange={(e) => setSelectedChannelId(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Sold Price</Label>
                        <Input
                            type="number"
                            step="0.01"
                            value={soldPrice}
                            onChange={(e) => setSoldPrice(parseFloat(e.target.value))}
                            required
                        />
                    </div>

                    <Button type="submit" className="w-full" disabled={!profitData}>
                        Complete Sale
                    </Button>
                </form>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Financial Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
                {profitData ? (
                    <div className="space-y-4">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground">Gross Revenue</span>
                            <span className="font-semibold">${soldPrice.toFixed(2)}</span>
                        </div>
                         <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground">Base Cost (Modal)</span>
                            <span className="font-semibold text-red-500">-${modal.toFixed(2)}</span>
                        </div>
                         <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground">Marketplace Fee</span>
                            <span className="text-red-500">-${profitData.fees.marketplaceFee.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground">Flat Fee</span>
                            <span className="text-red-500">-${profitData.fees.flatFee.toFixed(2)}</span>
                        </div>
                         <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground">Ads Fee</span>
                            <span className="text-red-500">-${profitData.fees.adsFee.toFixed(2)}</span>
                        </div>
                         <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground">Withdrawal Fee</span>
                            <span className="text-red-500">-${profitData.fees.withdrawalFee.toFixed(2)}</span>
                        </div>
                        <div className="border-t pt-4 mt-4">
                            <div className="flex justify-between items-center mb-2">
                                <span className="font-bold">Net Profit</span>
                                <span className="font-bold text-xl text-green-600">${profitData.profit.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-muted-foreground">Margin</span>
                                <Badge variant={profitData.marginPercent > 20 ? 'success' : 'warning'}>
                                    {profitData.marginPercent.toFixed(1)}%
                                </Badge>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                        <p>Enter sale details to calculate profit.</p>
                    </div>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
